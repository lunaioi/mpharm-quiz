-- MPharm Quiz: database setup.
-- Supabase > SQL Editor > New query > paste ALL of this > Run.
-- It is safe to run again: it never deletes anyone's results.

-- ---------------------------------------------------------------- tables

-- One row per person: their reminder choice.
create table if not exists public.profiles (
  user_id           uuid primary key references auth.users (id) on delete cascade,
  reminder_on       boolean not null default false,
  reminder_slot     text not null default 'evening' check (reminder_slot in ('morning', 'afternoon', 'evening')),
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  last_reminded     date,
  created_at        timestamptz not null default now()
);

-- Every answer ever given.
create table if not exists public.attempts (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null check (question_id ~ '^[a-z0-9-]{2,20}:[a-z][0-9]{2}:[0-9]{1,4}$'),
  choice      smallint not null check (choice between 0 and 4),
  correct     boolean not null,
  mode        text not null check (mode in ('practice', 'exam')),
  answered_at timestamptz not null default now()
);
create index if not exists attempts_user on public.attempts (user_id, answered_at);

-- The latest answer to each question. Filled in automatically from attempts.
create table if not exists public.answers (
  user_id     uuid not null references auth.users (id) on delete cascade,
  question_id text not null,
  choice      smallint not null,
  correct     boolean not null,
  answered_at timestamptz not null,
  primary key (user_id, question_id)
);

-- Days studied (UK dates), for the streak. Filled in automatically too.
create table if not exists public.study_days (
  user_id  uuid not null references auth.users (id) on delete cascade,
  day      date not null,
  answered integer not null default 0,
  primary key (user_id, day)
);

create table if not exists public.flags (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null check (question_id ~ '^[a-z0-9-]{2,20}:[a-z][0-9]{2}:[0-9]{1,4}$'),
  created_at  timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- Handwritten working out. Its id is the id of the attempt it belongs to.
create table if not exists public.workings (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null check (question_id ~ '^[a-z0-9-]{2,20}:[a-z][0-9]{2}:[0-9]{1,4}$'),
  ink         text not null check (length(ink) between 1 and 200000),
  made_at     timestamptz not null default now()
);
create index if not exists workings_user on public.workings (user_id, question_id text_pattern_ops);
create index if not exists attempts_question on public.attempts (user_id, question_id text_pattern_ops);

-- Time spent doing questions. One row per person, day and device, so two devices add up.
create table if not exists public.study_time (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day     date not null,
  source  uuid not null,
  secs    integer not null check (secs between 0 and 86400),
  primary key (user_id, day, source)
);

-- Who studied on which day, for the live counter. Random ids only, kept for two weeks.
create table if not exists public.visits (
  visitor   uuid not null,
  day       date not null,
  last_seen timestamptz not null default now(),
  primary key (visitor, day)
);
create index if not exists visits_seen on public.visits (last_seen);

-- ---------------------------------------------------------------- row level security

alter table public.profiles   enable row level security;
alter table public.attempts   enable row level security;
alter table public.answers    enable row level security;
alter table public.study_days enable row level security;
alter table public.flags      enable row level security;
alter table public.workings   enable row level security;
alter table public.visits     enable row level security;  -- no policies: nobody can read it directly

revoke all on public.profiles, public.attempts, public.answers, public.study_days, public.flags, public.workings, public.visits
  from anon, authenticated;
grant select on public.profiles, public.answers, public.study_days to authenticated;
grant update (reminder_on, reminder_slot) on public.profiles to authenticated;
grant select, insert, update on public.attempts to authenticated;
grant select, insert, update, delete on public.flags, public.workings to authenticated;

drop policy if exists "own profile: read" on public.profiles;
create policy "own profile: read" on public.profiles for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "own profile: update" on public.profiles;
create policy "own profile: update" on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own attempts: read" on public.attempts;
create policy "own attempts: read" on public.attempts for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "own attempts: add" on public.attempts;
create policy "own attempts: add" on public.attempts for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "own attempts: change" on public.attempts;
create policy "own attempts: change" on public.attempts for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own answers: read" on public.answers;
create policy "own answers: read" on public.answers for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "own days: read" on public.study_days;
create policy "own days: read" on public.study_days for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "own flags" on public.flags;
create policy "own flags" on public.flags for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own workings" on public.workings;
create policy "own workings" on public.workings for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------- automatic bookkeeping

-- New account: create the profile, with the reminder choice made on the sign-up form.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id, reminder_on, reminder_slot)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'reminder_on', '') = 'true',
    case when new.raw_user_meta_data ->> 'reminder_slot' in ('morning', 'afternoon', 'evening')
      then new.raw_user_meta_data ->> 'reminder_slot' else 'evening' end
  )
  on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles (user_id) select id from auth.users on conflict do nothing;

-- A phone with the wrong clock can't record answers in the future.
create or replace function public.attempt_clock() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.answered_at := least(new.answered_at, now());
  return new;
end $$;
drop trigger if exists attempts_clock on public.attempts;
create trigger attempts_clock before insert or update on public.attempts
  for each row execute function public.attempt_clock();

-- Each saved answer updates "latest answer" and "days studied".
create or replace function public.record_attempt() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.answers as a (user_id, question_id, choice, correct, answered_at)
  values (new.user_id, new.question_id, new.choice, new.correct, new.answered_at)
  on conflict (user_id, question_id) do update
    set choice = excluded.choice, correct = excluded.correct, answered_at = excluded.answered_at
    where excluded.answered_at >= a.answered_at;
  if tg_op = 'INSERT' then
    insert into public.study_days as d (user_id, day, answered)
    values (new.user_id, (new.answered_at at time zone 'Europe/London')::date, 1)
    on conflict (user_id, day) do update set answered = d.answered + 1;
  end if;
  return null;
end $$;
drop trigger if exists attempts_record on public.attempts;
create trigger attempts_record after insert or update on public.attempts
  for each row execute function public.record_attempt();

-- "Reset progress" button: clears only the caller's own results.
create or replace function public.reset_progress() returns void
language sql security definer set search_path = '' as $$
  delete from public.attempts   where user_id = (select auth.uid());
  delete from public.answers    where user_id = (select auth.uid());
  delete from public.study_days where user_id = (select auth.uid());
  delete from public.workings   where user_id = (select auth.uid());
  delete from public.flags      where user_id = (select auth.uid());
  delete from public.study_time where user_id = (select auth.uid());
$$;

-- ---------------------------------------------------------------- live counter

-- Totals only. Live = answering in the last 2 minutes. The week starts on Monday, UK time.
create or replace function public.site_stats() returns json
language sql stable security definer set search_path = '' as $$
  with t as (select (now() at time zone 'Europe/London')::date as today)
  select json_build_object(
    'live',  (select count(distinct visitor) from public.visits where last_seen > now() - interval '2 minutes'),
    'week',  (select count(distinct visitor) from public.visits, t where day >= date_trunc('week', t.today)::date),
    'today', (select count(*) from public.visits, t where day = t.today)
  );
$$;

-- Called while someone is doing a quiz. Logged-in people count once across all their devices.
create or replace function public.study_ping(device uuid) returns json
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/London')::date;
  me    uuid := coalesce((select auth.uid()), device);
begin
  if me is null then return public.site_stats(); end if;
  if me <> device then
    delete from public.visits where visitor = device;  -- they were a guest a moment ago
  end if;
  -- The cap stops anyone filling the table with made-up visitors.
  if exists (select 1 from public.visits where visitor = me and day = today)
     or (select count(*) from public.visits where day = today) < 5000 then
    insert into public.visits (visitor, day) values (me, today)
    on conflict (visitor, day) do update set last_seen = now();
  end if;
  delete from public.visits where day < today - 14;
  return public.site_stats();
end $$;

-- ---------------------------------------------------------------- reminder emails: unsubscribe link

create or replace function public.unsubscribe(token uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set reminder_on = false where unsubscribe_token = token;
  return found;
end $$;

-- ---------------------------------------------------------------- friends: groups, league table and challenges
-- Nobody can read these tables directly. The functions below only ever answer about the caller's own group,
-- and only with nicknames and totals: never emails or which questions someone got wrong.

create table if not exists public.friend_groups (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,
  created_at timestamptz not null default now()
);
-- One group each. Whoever has been in it longest looks after it.
create table if not exists public.friend_members (
  id        uuid primary key default gen_random_uuid(),
  group_id  uuid not null references public.friend_groups (id) on delete cascade,
  user_id   uuid not null unique references auth.users (id) on delete cascade,
  name      text not null check (length(name) between 1 and 20),
  joined_at timestamptz not null default clock_timestamp()
);
create unique index if not exists friend_names on public.friend_members (group_id, lower(name));
-- scope: which questions count, as [{"t": "chemistry:a01", "a": first number, "b": last number}, ...]
create table if not exists public.challenges (
  id         uuid primary key default gen_random_uuid(),
  group_id   uuid not null references public.friend_groups (id) on delete cascade,
  from_id    uuid not null references public.friend_members (id) on delete cascade,
  to_id      uuid not null references public.friend_members (id) on delete cascade,
  turn       uuid not null,                        -- who has to reply
  target     integer not null check (target between 1 and 1200),
  days       integer not null check (days between 1 and 30),
  scope      jsonb not null,
  level      text not null check (level in ('all', 'warm', 'hard')),
  status     text not null default 'asked' check (status in ('asked', 'live', 'no', 'done')),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ends_at    timestamptz,
  ended_at   timestamptz,
  from_score integer,
  to_score   integer,
  winner     uuid
);
create index if not exists challenges_group on public.challenges (group_id, status);
create index if not exists challenges_from on public.challenges (from_id);
create index if not exists challenges_to on public.challenges (to_id);

alter table public.study_time     enable row level security;
alter table public.friend_groups  enable row level security;  -- no policies: functions only
alter table public.friend_members enable row level security;
alter table public.challenges     enable row level security;
revoke all on public.study_time, public.friend_groups, public.friend_members, public.challenges from anon, authenticated;
grant select, insert, update on public.study_time to authenticated;
drop policy if exists "own time" on public.study_time;
create policy "own time" on public.study_time for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create or replace function public.friend_code() returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', get_byte(b, i) % 31 + 1, 1), '')
  from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') as b) x, unnest(array[0, 1, 2, 3, 4, 5, 10, 11]) i;
$$;

create or replace function public.friend_me() returns public.friend_members
language sql stable security definer set search_path = '' as $$
  select m from public.friend_members m where m.user_id = (select auth.uid());
$$;

-- Right answers that count towards a challenge, each question once, and when the target was reached.
create or replace function public.challenge_score(who uuid, c public.challenges, until timestamptz, out n integer, out hit timestamptz)
language sql stable security definer set search_path = '' as $$
  with s as (select x ->> 't' as t, (x ->> 'a')::int as a, (x ->> 'b')::int as b from jsonb_array_elements(c.scope) x),
  got as (
    select a.question_id, min(a.answered_at) as at
    from public.attempts a join public.friend_members m on m.user_id = a.user_id
    join s on s.t = split_part(a.question_id, ':', 1) || ':' || split_part(a.question_id, ':', 2)
      and split_part(a.question_id, ':', 3)::int between s.a and s.b
    where m.id = who and a.correct and a.answered_at >= c.started_at and a.answered_at <= least(until, c.ends_at)
    group by a.question_id)
  select least(count(*), c.target)::int, (array_agg(at order by at))[c.target] from got;
$$;

-- Finish any challenge that has been won or has run out of time.
create or replace function public.challenge_settle(g uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  c public.challenges; f record; t record; stop timestamptz;
begin
  for c in select * from public.challenges where group_id = g and status = 'live' for update loop
    select * into f from public.challenge_score(c.from_id, c, c.ends_at);
    select * into t from public.challenge_score(c.to_id, c, c.ends_at);
    stop := least(f.hit, t.hit);
    if stop is null and now() < c.ends_at then continue; end if;
    if stop is not null then
      select * into f from public.challenge_score(c.from_id, c, stop);
      select * into t from public.challenge_score(c.to_id, c, stop);
    end if;
    update public.challenges set status = 'done', ended_at = coalesce(stop, c.ends_at), from_score = f.n, to_score = t.n,
      winner = case when f.n > t.n then c.from_id when t.n > f.n then c.to_id end
    where id = c.id;
  end loop;
end $$;

-- Everything the Friends page shows. Null when the caller isn't in a group.
create or replace function public.friends() returns json
language plpgsql security definer set search_path = '' as $$
declare
  me    public.friend_members := public.friend_me();
  today date := (now() at time zone 'Europe/London')::date;
  mon   date := date_trunc('week', today)::date;
begin
  if me.id is null then return null; end if;
  perform public.challenge_settle(me.group_id);
  return json_build_object(
    'me', me.id,
    'code', (select code from public.friend_groups where id = me.group_id),
    'owner', (select id from public.friend_members where group_id = me.group_id order by joined_at, id limit 1),
    'members', (select json_agg(json_build_object(
        'id', m.id, 'name', m.name,
        'week', (select count(distinct a.question_id) from public.attempts a where a.user_id = m.user_id and a.answered_at >= mon::timestamp at time zone 'Europe/London'),
        'all', (select count(*) from public.answers a where a.user_id = m.user_id),
        'week_secs', (select coalesce(sum(s.secs), 0) from public.study_time s where s.user_id = m.user_id and s.day >= mon),
        'all_secs', (select coalesce(sum(s.secs), 0) from public.study_time s where s.user_id = m.user_id),
        'today', exists (select 1 from public.study_days d where d.user_id = m.user_id and d.day = today),
        'streak', (select count(*) from (
            select d.day + row_number() over (order by d.day desc)::int as k, max(d.day) over () as latest
            from public.study_days d where d.user_id = m.user_id and d.day <= today) x
          where x.k = x.latest + 1 and x.latest >= today - 1)
      ) order by m.joined_at, m.id) from public.friend_members m where m.group_id = me.group_id),
    'challenges', (select coalesce(json_agg(json_build_object(
        'id', c.id, 'from', c.from_id, 'to', c.to_id, 'turn', c.turn, 'target', c.target, 'days', c.days, 'scope', c.scope, 'level', c.level,
        'status', c.status, 'started', c.started_at, 'left', extract(epoch from c.ends_at - now())::int, 'winner', c.winner,
        'from_score', case when c.status = 'live' then (public.challenge_score(c.from_id, c, c.ends_at)).n else c.from_score end,
        'to_score', case when c.status = 'live' then (public.challenge_score(c.to_id, c, c.ends_at)).n else c.to_score end
      ) order by coalesce(c.ended_at, c.created_at) desc), '[]'::json)
      from (select * from public.challenges x where me.id in (x.from_id, x.to_id)
        order by x.status in ('asked', 'live') desc, coalesce(x.ended_at, x.created_at) desc limit 40) c));
end $$;

-- Start a group (no code) or join one. Errors: 'name', 'taken', 'code', 'full', 'already'.
create or replace function public.friends_join(nickname text, join_code text default null) returns json
language plpgsql security definer set search_path = '' as $$
declare
  nick text := btrim(regexp_replace(coalesce(nickname, ''), '\s+', ' ', 'g')); g uuid;
begin
  if (select auth.uid()) is null then raise exception 'login'; end if;
  if (public.friend_me()).id is not null then raise exception 'already'; end if;
  if length(nick) not between 1 and 20 then raise exception 'name'; end if;
  if join_code is null then
    insert into public.friend_groups (code) values (public.friend_code()) returning id into g;
  else
    select id into g from public.friend_groups where code = upper(regexp_replace(join_code, '[^A-Za-z0-9]', '', 'g')) for update;
    if g is null then raise exception 'code'; end if;
    if (select count(*) from public.friend_members where group_id = g) >= 30 then raise exception 'full'; end if;
  end if;
  insert into public.friend_members (group_id, user_id, name) values (g, (select auth.uid()), nick);
  return public.friends();
exception when unique_violation then raise exception 'taken';
end $$;

create or replace function public.friends_rename(nickname text) returns json
language plpgsql security definer set search_path = '' as $$
declare nick text := btrim(regexp_replace(coalesce(nickname, ''), '\s+', ' ', 'g'));
begin
  if length(nick) not between 1 and 20 then raise exception 'name'; end if;
  update public.friend_members set name = nick where user_id = (select auth.uid());
  return public.friends();
exception when unique_violation then raise exception 'taken';
end $$;

-- Leave, or (for whoever looks after the group) remove someone. Their challenges go too.
create or replace function public.friends_leave(member uuid default null) returns json
language plpgsql security definer set search_path = '' as $$
declare me public.friend_members := public.friend_me();
begin
  if me.id is null then return null; end if;
  if member is null or member = me.id then
    delete from public.friend_members where id = me.id;
    delete from public.friend_groups g where g.id = me.group_id and not exists (select 1 from public.friend_members m where m.group_id = g.id);
    return null;
  end if;
  if me.id <> (select id from public.friend_members where group_id = me.group_id order by joined_at, id limit 1) then raise exception 'owner'; end if;
  delete from public.friend_members where id = member and group_id = me.group_id;
  update public.friend_groups set code = public.friend_code() where id = me.group_id;   -- so they can't walk back in
  return public.friends();
end $$;

-- Send a challenge, or send one back with changes (change = its id). Errors: 'friend', 'terms', 'open', 'gone'.
create or replace function public.challenge_send(friend uuid, target integer, days integer, scope jsonb, level text, change uuid default null) returns json
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  me public.friend_members := public.friend_me(); pool bigint;
begin
  if me.id is null or friend is null or friend = me.id
     or not exists (select 1 from public.friend_members m where m.id = friend and m.group_id = me.group_id) then raise exception 'friend'; end if;
  if jsonb_typeof(scope) is distinct from 'array' or jsonb_array_length(scope) not between 1 and 300 or length(scope::text) > 20000 then raise exception 'terms'; end if;
  if exists (select 1 from jsonb_array_elements(scope) x where
       coalesce(x ->> 't', '') !~ '^[a-z0-9-]{2,20}:[a-z][0-9]{2}$' or coalesce(x ->> 'a', '') !~ '^[0-9]{1,4}$' or coalesce(x ->> 'b', '') !~ '^[0-9]{1,4}$')
     or (select count(distinct x ->> 't') from jsonb_array_elements(scope) x) <> jsonb_array_length(scope) then raise exception 'terms'; end if;
  select sum(greatest(0, (x ->> 'b')::int - (x ->> 'a')::int + 1)) into pool from jsonb_array_elements(scope) x;
  if target is null or days is null or level is null or target not between 1 and least(1200, pool) or days not between 1 and 30 or level not in ('all', 'warm', 'hard') then raise exception 'terms'; end if;
  perform 1 from public.friend_groups g where g.id = me.group_id for update;   -- one at a time, so two people can't open two at once
  if change is not null then
    update public.challenges c set target = target, days = days, scope = scope, level = level, turn = friend
    where c.id = change and c.status = 'asked' and c.turn = me.id and friend in (c.from_id, c.to_id);
    if not found then raise exception 'gone'; end if;
  else
    perform public.challenge_settle(me.group_id);
    if exists (select 1 from public.challenges c where c.status in ('asked', 'live') and me.id in (c.from_id, c.to_id) and friend in (c.from_id, c.to_id)) then raise exception 'open'; end if;
    insert into public.challenges (group_id, from_id, to_id, turn, target, days, scope, level) values (me.group_id, me.id, friend, friend, target, days, scope, level);
  end if;
  return public.friends();
end $$;

-- answer: 'yes' or 'no' (when it's your turn), 'cancel' (you're waiting for them), 'stop' (give up a live one).
create or replace function public.challenge_reply(challenge uuid, answer text) returns json
language plpgsql security definer set search_path = '' as $$
declare
  me public.friend_members := public.friend_me(); c public.challenges;
begin
  if me.id is not null then perform public.challenge_settle(me.group_id); end if;
  select * into c from public.challenges x where x.id = challenge and me.id in (x.from_id, x.to_id) for update;
  if c.status = 'asked' and c.turn = me.id and answer = 'yes' then
    update public.challenges set status = 'live', started_at = now(), ends_at = now() + make_interval(days => c.days) where id = c.id;
  elsif c.status = 'asked' and c.turn = me.id and answer = 'no' then
    update public.challenges set status = 'no', ended_at = now(), turn = me.id where id = c.id;
  elsif c.status = 'asked' and c.turn <> me.id and answer = 'cancel' then
    delete from public.challenges where id = c.id;
  elsif c.status = 'live' and answer = 'stop' then
    update public.challenges set status = 'done', ended_at = now(), winner = case when me.id = c.from_id then c.to_id else c.from_id end,
      from_score = (public.challenge_score(c.from_id, c, now())).n, to_score = (public.challenge_score(c.to_id, c, now())).n where id = c.id;
  else raise exception 'gone'; end if;
  return public.friends();
end $$;

-- ---------------------------------------------------------------- who may call what

revoke execute on function public.handle_new_user(), public.attempt_clock(), public.record_attempt(),
  public.reset_progress(), public.site_stats(), public.study_ping(uuid), public.unsubscribe(uuid)
  from public, anon, authenticated;
grant execute on function public.reset_progress() to authenticated;
grant execute on function public.site_stats(), public.study_ping(uuid), public.unsubscribe(uuid) to anon, authenticated;
revoke execute on function public.friend_code(), public.friend_me(), public.challenge_score(uuid, public.challenges, timestamptz), public.challenge_settle(uuid),
  public.friends(), public.friends_join(text, text), public.friends_rename(text), public.friends_leave(uuid),
  public.challenge_send(uuid, integer, integer, jsonb, text, uuid), public.challenge_reply(uuid, text)
  from public, anon, authenticated;
grant execute on function public.friends(), public.friends_join(text, text), public.friends_rename(text), public.friends_leave(uuid),
  public.challenge_send(uuid, integer, integer, jsonb, text, uuid), public.challenge_reply(uuid, text) to authenticated;
notify pgrst, 'reload schema';
