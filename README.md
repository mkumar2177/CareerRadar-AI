# CareerRadar AI - Stage 1 (discovery, eligibility, alerts)

## Test on Windows (no accounts needed)
1. Install Node.js 22 LTS (nodejs.org), Git and VS Code.
2. Unzip, open the `careerradar` folder in VS Code, open Terminal (Ctrl+`).
3. `npm install`
4. `npm run scan`  -> dry run: shows source health and matching jobs.
If PowerShell blocks npm, use a Command Prompt terminal.

## Supabase
1. Create a free project at supabase.com.
2. SQL Editor > paste supabase/schema.sql > Run.
3. Copy the Project URL (SUPABASE_URL) and, from Settings > API Keys, a secret key
   (SUPABASE_SECRET_KEY). The legacy service_role key also works.
The secret key bypasses row level security: never put it in frontend code or GitHub files.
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
Done: Greenhouse/Lever adapters, dedupe, rule-based eligibility and score, Supabase, Telegram, cloud schedule.
Pending: Express API + Supabase Auth + profile settings; dashboard + tracker (React/TS); more sources
(government, research, job portals); deadline reminders, daily/weekly reports, email, web push, PWA;
AI analysis; BullMQ/Redis worker if still needed; tests.

## Acceptance tests (PART 15)
Nothing has been run against live services yet. NOT TESTED: 2-8, 13, 14 (code written).
NOT BUILT: 1, 9-12. 15: partial.
