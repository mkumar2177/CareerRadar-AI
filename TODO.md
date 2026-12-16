# CareerRadar AI implementation checklist

## Existing features
- [x] Greenhouse and Lever source adapters (CRED's Lever endpoint verified; stale PhonePe/Postman IDs removed after 404 responses).
- [x] Rule-based role/location filtering and eligibility evaluation.
- [x] Match score components.
- [x] Supabase opportunities and scan-history writes.
- [x] Telegram alerts and scheduled GitHub Actions scans.
- [x] Dry-run mode when Supabase credentials are absent.

## Bugs and gaps found
- [x] Missing graduation batch was not consistently reported as uncertain.
- [x] Branch eligibility could not distinguish a real exclusion from an unmentioned branch.
- [x] Score components lacked individual explanations.
- [x] Remote-only roles could be filtered out.
- [x] Source response shapes and apply URLs were not validated.
- [x] Source retries treated permanent HTTP errors as retryable.
- [x] Telegram API-level failures in HTTP 200 responses could be marked delivered.
- [x] Existing alerts could be resent on every successful scan instead of only on first discovery.
- [x] Configured PhonePe and Postman board IDs returned HTTP 404 and were removed from the active source list.
- [ ] Persistent notification retry logs and deadline reminders.
- [x] Additive Supabase migration for profile, preferences, applications, saved opportunities, events, notification logs, source registry, and RLS.
- [ ] Run the migration against a disposable/live Supabase project and verify RLS isolation.
- [ ] Auth UI and editable profile/preferences pages.
- [ ] Authenticated React/Vite/TypeScript frontend and application tracker.
- [ ] More verified source adapters and source-management UI.
- [ ] AI assistant, email/web-push notifications, and PWA.

## Files changed in this pass
- [x] `src/config.js`
- [x] `src/engine.js`
- [x] `src/sources.js`
- [x] `src/scan.js`
- [x] `package.json`
- [x] `package-lock.json`
- [x] `test/engine.test.js`
- [x] `test/sources.test.js`
- [x] `TODO.md`
- [x] `supabase/schema.sql`
- [x] `supabase/migrations/20261216_career_profiles.sql`

## Testing status
- [x] Unit tests (9 passing with `npm test`).
- [x] Credential-free scan runtime (CRED endpoint returned 9 jobs; no matching jobs were found).
- [ ] Production build (not applicable; no frontend/build script exists yet).
- [ ] Live source, Supabase, Telegram, authentication, RLS, and scheduler tests require configured services and credentials.
- [ ] SQL migration is not yet executed against PostgreSQL/Supabase.

## Deployment status
- [x] Existing GitHub Actions scan workflow is present.
- [ ] Live scheduled scan and secret configuration not verified.
- [ ] Vercel frontend, Supabase migrations, Edge Functions, and production deployment are not implemented.
