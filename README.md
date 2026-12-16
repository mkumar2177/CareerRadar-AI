# CareerRadar AI - Stage 1 (discovery, eligibility, alerts)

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
4. In Supabase Auth, enable email/password. The first signup creates the owner profile;
   subsequent signups are rejected by the database trigger.
5. Copy the Project URL (SUPABASE_URL) and, from Settings > API Keys, a secret key
   (SUPABASE_SECRET_KEY). The legacy service_role key also works.
The secret key bypasses row level security: use it only in trusted server-side environments,
never frontend code or GitHub files.
Free projects can be paused after a period of inactivity; check the dashboard if scans fail.

## Telegram
1. Message @BotFather, send /newbot, copy the token.
2. Send your bot any message, then open https://api.telegram.org/bot<TOKEN>/getUpdates and copy chat.id.
3. `copy .env.example .env`, fill all four values, run `npm run scan`.
Each run sends at most 10 alerts; the rest go in later runs.

## Run it in the cloud (laptop off)
1. Create a private GitHub repo, then:
   git init
   git add .
   git commit -m "stage 1"
   git branch -M main
   git remote add origin https://github.com/<you>/careerradar.git
   git push -u origin main
2. Repo > Settings > Secrets and variables > Actions: add the four .env values.
3. Actions > CareerRadar scan > Run workflow. Monitoring counts as active only after a
   scheduled (not manual) run succeeds.
GitHub schedules can start late. Private repos have a monthly free-minutes limit; check your usage.

## Troubleshooting
- HTTP 404 for a source: wrong board name in src/config.js.
- "Supabase: ... table" error: run schema.sql. "permission denied": rerun its grant line.
- No Telegram message: check chat.id; jobs already alerted are not resent.
- `.env` must never be committed (already in .gitignore).

## Status
Implemented: Greenhouse/Lever adapters, basic deduplication, rule-based eligibility and scoring,
Supabase scan storage, Telegram alerts, scheduled GitHub Actions scans, an authenticated React/Vite
dashboard, profile/preferences, saved opportunities, and an application tracker. Unit tests cover
eligibility and adapter normalization. CRED's Lever endpoint returned jobs in a credential-free scan;
the previous PhonePe and Postman IDs returned 404 and are no longer active sources.

Not implemented or verified: live Supabase Auth/RLS, source registry database writes, deadline
reminders and reports, more verified sources, email/web push, installable PWA/offline shell, AI provider
integration, and account-based acceptance tests. The AI Assistant page explicitly reports that its
provider is not configured.

## Acceptance tests (PART 15)
Local unit tests: run `npm test`. Live services, signup/login, RLS isolation, application tracking,
notifications, scheduler execution, PWA installation, and mobile layouts are not tested or implemented.
