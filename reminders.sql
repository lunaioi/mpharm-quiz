-- MPharm Quiz: daily study reminder emails (optional, run after setup.sql).
-- 1. In Supabase, NOT in this file on GitHub, fill in the three values below.
-- 2. SQL Editor > New query > paste > Run. Run it again any time to change a value.
-- The Brevo key is stored encrypted in Supabase Vault. Never commit it to the repo.

do $$
declare
  brevo_key    text := 'PASTE_BREVO_API_KEY';      -- starts with xkeysib-
  sender_email text := 'PASTE_SENDER_EMAIL';       -- the sender address you verified in Brevo
  site_url     text := 'https://lunaioi.github.io/mpharm-quiz/';
  item record;
begin
  if brevo_key like 'PASTE%' or sender_email like 'PASTE%' then
    raise exception 'Replace PASTE_BREVO_API_KEY and PASTE_SENDER_EMAIL first, then run this again.';
  end if;
  for item in select * from (values
    ('mpq_brevo_key', brevo_key), ('mpq_sender', sender_email), ('mpq_site', site_url)) v(name, value)
  loop
    if exists (select 1 from vault.secrets s where s.name = item.name) then
      perform vault.update_secret((select s.id from vault.secrets s where s.name = item.name), item.value);
    else
      perform vault.create_secret(item.value, item.name);
    end if;
  end loop;
end $$;

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Emails people who ticked the box, chose this time of day, and haven't studied yet today.
-- Stops at 280 a day so Brevo's free 300 leaves room for password resets.
create or replace function public.send_reminders(slot text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  today  date := (now() at time zone 'Europe/London')::date;
  key    text := (select decrypted_secret from vault.decrypted_secrets where name = 'mpq_brevo_key');
  sender text := (select decrypted_secret from vault.decrypted_secrets where name = 'mpq_sender');
  site   text := (select decrypted_secret from vault.decrypted_secrets where name = 'mpq_site');
  room   integer := 280 - (select count(*) from public.profiles where last_reminded = today);
  p      record;
  stop   text;
  sent   integer := 0;
begin
  for p in
    select pr.user_id, pr.unsubscribe_token, u.email
    from public.profiles pr join auth.users u on u.id = pr.user_id
    where pr.reminder_on and pr.reminder_slot = slot
      and u.email is not null and u.email_confirmed_at is not null
      and (pr.last_reminded is null or pr.last_reminded < today)
      and not exists (select 1 from public.study_days d where d.user_id = pr.user_id and d.day = today)
    order by pr.last_reminded nulls first
    limit greatest(room, 0)
  loop
    stop := site || '?unsubscribe=' || p.unsubscribe_token;
    perform net.http_post(
      url     := 'https://api.brevo.com/v3/smtp/email',
      headers := jsonb_build_object('api-key', key, 'content-type', 'application/json', 'accept', 'application/json'),
      body    := jsonb_build_object(
        'sender',  jsonb_build_object('name', 'MPharm Quiz', 'email', sender),
        'to',      jsonb_build_array(jsonb_build_object('email', p.email)),
        'subject', 'Time for a few questions?',
        'headers', jsonb_build_object('List-Unsubscribe', '<' || stop || '>'),
        'textContent', E'Hi,\n\nYou haven''t done any questions yet today. Ten will take a few minutes:\n'
          || site || E'\n\nYou asked for this daily reminder on MPharm Quiz. Turn it off:\n' || stop,
        'htmlContent', '<div style="background:#fbf5e6;padding:28px 16px;font-family:Arial,sans-serif;color:#14264d">'
          || '<div style="max-width:460px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px">'
          || '<h1 style="font-size:22px;margin:0 0 10px">Time for a few questions?</h1>'
          || '<p style="font-size:16px;line-height:1.5;margin:0 0 20px">You haven''t done any questions yet today. Ten will take a few minutes.</p>'
          || '<a href="' || site || '" style="display:inline-block;background:#14264d;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:999px">Start revising</a>'
          || '<p style="font-size:13px;line-height:1.5;color:#56627f;margin:26px 0 0">You asked for this daily reminder on MPharm Quiz. '
          || '<a href="' || stop || '" style="color:#56627f">Turn reminders off</a></p></div></div>'
      )
    );
    update public.profiles set last_reminded = today where user_id = p.user_id;
    sent := sent + 1;
  end loop;
  return sent;
end $$;
revoke execute on function public.send_reminders(text) from public, anon, authenticated;

-- Runs every hour; only does something at 8am, 1pm and 6pm UK time, so it follows the clock changes.
create or replace function public.reminder_tick() returns integer
language plpgsql security definer set search_path = '' as $$
declare h integer := extract(hour from now() at time zone 'Europe/London');
begin
  return case h when 8 then public.send_reminders('morning')
                when 13 then public.send_reminders('afternoon')
                when 18 then public.send_reminders('evening') else 0 end;
end $$;
revoke execute on function public.reminder_tick() from public, anon, authenticated;

select cron.schedule('mpharm-quiz-reminders', '2 * * * *', 'select public.reminder_tick()');
