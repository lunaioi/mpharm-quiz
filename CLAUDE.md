# MPharm Quiz

A free revision quiz site for MPharm pharmacy students. Static site on GitHub Pages (lunaioi.github.io/mpharm-quiz), no custom domain, no build step. Supabase (free tier) for accounts (email + password only), saved results, the live counter and reminder emails.

## Content only
The site is for any MPharm student. Never add anything about a particular university: its name, module codes, staff or lecturer names, room or contact details, timetables, exam or assessment dates, portfolio or placement rules, past papers or exam station papers. This applies to questions, sources, docs and commit messages.

## Site structure
Home → choose year (Year 1 open; Years 2–4 locked) → module → pick topics, number, mode, which questions → quiz → results. Plus Workbook, Friends, Progress and Account. Guests can use everything; their results stay on the device and move into their account when they sign up or log in.

## Files
- `index.html`: the page shell. `css/style.css`: all styling (navy, baby blue, cream; light theme only).
- `js/app.js`: pages, hash routes, account forms, live counter. `js/quiz.js`: module page, quiz, timer, results. `js/store.js`: questions, saved results, Supabase sync. `js/ui.js`: icons, progress bars, celebration.
- `js/calc.js`: the scientific calculator (quiz only). `js/sums.js`: its maths, with no eval; 2π multiplies before ÷, as on UK school calculators.
- `js/paper.js`: the working-out paper beside a question. `js/book.js`: the workbook. `js/ink.js`: handwriting format, drawing, and pages kept in IndexedDB.
- `js/test.js`: make a test. Questions are ticked in the workbook or added at random (up to 200, kept in `st.test`), then saved as a PDF or printed, with no working out. jsPDF loads only when needed. `fonts/print-*.ttf` is Figtree and `fonts/signs-*.ttf` is DejaVu Sans for Greek, small numbers, arrows and maths signs: a new sign outside those must be added to the font and to `SIGNS`.
- `js/friends.js`: the Friends tab. One private group per person, joined with a code: league table (questions done, time, streak; this week or all time) and challenges between two people (target, days, topics, chemistry level). All of it goes through the `friends*` and `challenge_*` functions in `setup.sql`. Shows "Not switched on yet" until that SQL has been run.
- `config.js`: Supabase URL and anon key.
- `mods.js`: `MODS`, the 5 modules and 190 topics (`m` module id, `c` topic code, `n` number, `t` title, `s` section). Module ids: `skills`, `physiology`, `wellbeing`, `law`, `chemistry`.
- `questions.json`: one question per line, `[module, topicCode, stem, [5 options], correctIndex, explanation, source]`. 3,979 questions. `**bold**` and `^sup` are the only markup; everything else is escaped. Source may be empty. Chemistry rows have an eighth item, an object: `no` (why each option is wrong, in option order, `""` for the right one), `tip`, `hard: 1` for Exam level, `pic` (`[file in pics/, width, height, alt text]`) and `after: 1` when the picture would give the answer away, so it shows only once they've answered.
- `js/explain.js`: the explanation shown in the quiz, results and workbook. `js/words.js`: chemistry key words and short meanings, found in the text automatically. `pics/`: chemistry structures as SVG, named `topicCode-questionNumber.svg`.
- `setup.sql`: tables, row level security and functions. Safe to run again. `reminders.sql`: daily emails through Brevo, run from pg_cron.
- `vendor/`, `fonts/`: local copies of supabase-js, jsPDF and the fonts.

## Rules
- A question's id is `module:topicCode:position within that topic`, counting from 1. Only ever append questions to the end of a topic. Never delete, reorder or move them, or rename a module id or topic code: saved results would point at the wrong question. To fix a question, edit it in place.
- Options are already in order (A to Z, or smallest number first): never shuffle them. In chemistry, keep `no` in the same order.
- Only modules with `hard` questions show the Level choice (Both, Warm-up, Exam level).
- Only the Supabase URL and anon key go in the code. Never a service_role key, and never the Brevo key.
- Row level security on every table, so people only see their own rows. The live counter returns totals only. The Friends functions return nicknames and totals for the caller's own group only: never emails, answers or account ids.
- Challenges count right answers only, each question once, from the moment they're accepted. Which questions count is stored as number ranges per topic, so in a topic Exam level questions must stay after the Warm-up ones.
- Study time (`st.t`, table `study_time`) counts only while a quiz is on screen and being used.
- Answers are saved in localStorage first, then sent to Supabase (`st.out` in `store.js`), so nothing is lost offline.
- Working out: one page per attempt, and the page's id is the attempt's id. Every attempt is kept, shown oldest first with its date. Pages go to IndexedDB first, then the `workings` table.
- The workbook shows unanswered questions with the answer blank, and hides answers to questions in an unfinished exam.
- UK English. Times and "days studied" are Europe/London.
- When a count changes (questions, topics), update it here, in README.md and in the home page fallback text.
- The home page tester questions are the `DEMO` list in `js/app.js`. After every answer, right or wrong, guests are asked to create an account.
- Look: compact, navy, baby blue and cream, glass-style buttons. The pill logo and the streak flame (red once you've studied today, grey until then) are the only decorative icons. Hover effects sit inside `@media(hover:hover)`.
