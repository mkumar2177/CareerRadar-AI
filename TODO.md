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
- [x] Supabase Auth UI, password recovery, owner-profile initialization, and editable profile/preferences pages (live flow not tested).
- [x] React/Vite/TypeScript dashboard, discover/search/filter, saved jobs, application tracker, analytics, and deadline list.
- [x] Scan now reads the saved profile and preferences and updates source-registry health when configured.
- [ ] More verified source adapters and source-registry management actions.
- [x] PWA manifest, service worker, static asset caching, and offline fallback (install flow not tested).
- [ ] AI provider, email/web-push delivery, and push subscriptions.
- [ ] Update GitHub Actions for daily digests and deadline reminders.
- [x] React Router advisories fixed by upgrading to 7.18.7; npm audit reports zero vulnerabilities.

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
- [x] `index.html`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`
- [x] `src/main.tsx`, `src/App.tsx`, `src/AuthContext.tsx`, `src/lib/supabase.ts`, `src/styles.css`
- [x] `src/components/Shell.tsx`
- [x] `src/pages/AuthPage.tsx`, `DashboardPage.tsx`, `OpportunitiesPage.tsx`, `ApplicationsPage.tsx`
- [x] `src/pages/ProfilePage.tsx`, `SettingsPage.tsx`, `CalendarPage.tsx`, `AnalyticsPage.tsx`
- [x] `src/pages/SourcesPage.tsx`, `AssistantPage.tsx`, `src/vite-env.d.ts`
- [x] `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `public/icons/careerradar.svg`
- [x] `.env.example`, `.gitignore`, `README.md`

## Testing status
- [x] Unit tests (11 passing with `npm test`).
- [x] Credential-free scan runtime (CRED endpoint returned 9 jobs; no matching jobs were found).
- [x] TypeScript check and Vite production build.
- [x] Local dev server responds with HTTP 200; browser confirms the Supabase configuration screen.
- [ ] PWA install flow and offline fallback not browser-tested.
- [x] `npm audit` clean after React Router upgrade.
- [x] `npm ci` succeeds from the committed lockfile.
- [ ] Live source, Supabase, Telegram, authentication, RLS, and scheduler tests require configured services and credentials.
- [ ] SQL migration is not yet executed against PostgreSQL/Supabase.

## Deployment status
- [x] Existing GitHub Actions scan workflow is present.
- [ ] Live scheduled scan and secret configuration not verified.
- [x] Vercel SPA rewrite configuration added.
- [ ] Supabase migrations, environment variables, and Vercel deployment are not live-configured or verified.
- [ ] Edge Functions and production deployment are not implemented.
