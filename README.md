# MPharm Quiz

Free multiple-choice revision for MPharm pharmacy students: <https://lunaioi.github.io/mpharm-quiz/>

- 3,979 single-best-answer questions across five Year 1 modules, each with an explanation
- Compete with friends: a private group, a league table, streaks and challenges you set yourself
- Make your own test from any questions and save it as a PDF or print it
- Chemistry has two levels (Warm-up and Exam level), drawn structures, a reason for every wrong option, tips, and key words to tap
- Practice mode (answer after each question) or Exam mode (answers at the end), with a timer
- Filter by topic, not tried, wrong last time or flagged
- Working-out paper beside every question, for Apple Pencil, finger or mouse
- A scientific calculator in every quiz, which works alongside the paper
- A workbook with every question in order that fills in with your answers and working out
- Progress by module, weakest topics and a study streak
- Works without an account. Accounts keep your results across devices and can send a daily reminder email

## How it's built

Plain HTML, CSS and JavaScript on GitHub Pages, with no build step. Accounts and results are in Supabase, protected by row level security so each person only sees their own.

To run it on your computer: `python3 -m http.server`, then open <http://localhost:8000>.

## Setting up

1. **Database:** create a Supabase project, then paste all of `setup.sql` into its SQL Editor and run it.
2. **Keys:** put the Project URL and the anon (publishable) key in `config.js`. Never put a service_role or secret key in this repo.
3. **Sign in:** in Supabase's Authentication settings, set the Site URL and Redirect URL to the site's address.
4. **Emails:** connect an email sender under Authentication > Emails > SMTP Settings, so password resets reach everyone.
5. **Reminders (optional):** fill in `reminders.sql` inside Supabase's SQL Editor, not in this repo, and run it.

Until `config.js` is filled in, the site works in guest mode with results saved on the device.

Fonts are Bricolage Grotesque and Figtree (SIL Open Font Licence). `vendor/supabase.js` is supabase-js (MIT).
