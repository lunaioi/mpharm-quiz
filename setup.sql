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

-- ---------------------------------------------------------------- who may call what

revoke execute on function public.handle_new_user(), public.attempt_clock(), public.record_attempt(),
  public.reset_progress(), public.site_stats(), public.study_ping(uuid), public.unsubscribe(uuid)
  from public, anon, authenticated;
grant execute on function public.reset_progress() to authenticated;
grant execute on function public.site_stats(), public.study_ping(uuid), public.unsubscribe(uuid) to anon, authenticated;
