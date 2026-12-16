# CareerRadar AI

## Test on Windows (no accounts needed)
1. Install Node.js 22 LTS (nodejs.org), Git and VS Code.
2. Unzip, open the `careerradar` folder in VS Code, open Terminal (Ctrl+`).
3. `npm install`
4. Copy `.env.example` to `.env`. Add Supabase URL and publishable key for the website;
   the scanner's secret key is optional for dry runs and must stay server-side.
5. `npm run dev` -> open the local Vite URL shown in the terminal.
6. `npm test` -> runs local unit tests (no credentials or live services required).
7. `npm run scan` -> dry run when scanner credentials are not configured.
If PowerShell blocks npm, use a Command Prompt terminal.

## Eligibility and scoring
Eligibility is evaluated separately from the match score. A high score cannot override a mandatory
eligibility failure. Missing graduation-batch or branch evidence remains potentially eligible or
requires verification; it is not treated as proof of eligibility or a disqualifier. Score components
are skills (40), role relevance (25), location (20), and eligibility confidence (15), with component
explanations included in the scan result.

## Supabase
1. Create a free project at supabase.com.
2. SQL Editor > paste and run `supabase/schema.sql`.
3. Then paste and run `supabase/migrations/20261216_career_profiles.sql`.
   Apply these before signup. The migration adds the single-owner profile, application
   tables, and RLS policies without dropping the original opportunities or scans.
4. In Supabase Auth, enable email/password and keep public access restricted while creating
   the owner account. The first signup creates the owner profile; the database rejects further
   signups. Do not expose a public deployment before the owner has claimed the first signup.
5. In Project Settings > API Keys, copy the Project URL and publishable key into
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in local `.env` and Vercel.
6. Copy the Project URL to `SUPABASE_URL` and create `SUPABASE_SECRET_KEY` for the scanner.
   The secret key bypasses RLS: configure it only as a GitHub Actions secret or trusted
   server-side environment value. Never put it in frontend variables.
Free projects can be paused after a period of inactivity; check the dashboard if scans fail.

## Telegram
1. Message @BotFather, send `/newbot`, and copy the token.
2. Send your bot any message, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `chat.id`.
3. Configure `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in the local `.env` or GitHub Actions secrets.
4. Enable Telegram in Notification Settings. Each scan sends at most 10 eligible alerts; failed deliveries
   remain unmarked and can be retried on a later scan.

## Run it in the cloud (laptop off)
1. Create a private GitHub repo, then:
   git init
   git add .
   git commit -m "stage 1"
   git branch -M main
   git remote add origin https://github.com/<you>/careerradar.git
   git push -u origin main
2. Repo > Settings > Secrets and variables > Actions: add `SUPABASE_URL`, `SUPABASE_SECRET_KEY`,
   `TELEGRAM_BOT_TOKEN`, and `TELEGRAM_CHAT_ID`.
3. Actions > CareerRadar scan > Run workflow. Monitoring counts as active only after a
   scheduled (not manual) run succeeds.
GitHub schedules can start late. Private repos have a monthly free-minutes limit; check your usage.

## Vercel frontend
Import the private repository into Vercel, set the project root to `careerradar` if needed,
and configure only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as frontend build
variables. The repository includes a SPA rewrite and Vite production build configuration.
Never add `SUPABASE_SECRET_KEY` to Vercel frontend variables. Build locally with `npm run build`.

## Troubleshooting
- HTTP 404 for a source: wrong board name in src/config.js.
- "Supabase: ... table" error: run `schema.sql` and the additive migration in order.
- No Telegram message: check chat.id; jobs already alerted are not resent.
- `.env` must never be committed (already in .gitignore).

## Status
Implemented: Greenhouse/Lever adapters, basic deduplication, rule-based eligibility and scoring,
Supabase scan storage, Telegram alerts, scheduled GitHub Actions scans, an authenticated React/Vite
dashboard, profile/preferences, saved opportunities, and an application tracker. Unit tests cover
eligibility and adapter normalization. CRED's Lever endpoint returned jobs in a credential-free scan;
the previous PhonePe and Postman IDs returned 404 and are no longer active sources.

Implemented but not live-verified: Supabase Auth client flows, owner-profile initialization, and
per-user RLS migration. Source registry writes are included in scanning but require the migration and
secret key. The PWA manifest, service worker, and offline shell are implemented but not install-tested;
only app assets are cached, not opportunity/API data. Not implemented: deadline reminders and reports,
more verified sources, email/web push, AI provider integration, and account-based acceptance tests.
The AI Assistant page explicitly reports that its provider is not configured.

## Acceptance tests
Local validation: `npm test`, `npm run build`, `npm audit`, and a credential-free scan. The web app
has not been connected to a live Supabase project, so signup/login, profile persistence, RLS isolation,
saved-job writes, application tracking, and Telegram delivery remain unverified. Deadline reminders,
email/push delivery, and AI analysis are not implemented. PWA installation and responsive mobile
behavior have not been browser-tested.
