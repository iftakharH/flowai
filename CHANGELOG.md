# Changelog

All notable changes to FlowAI are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); releases are dated because the app
deploys continuously from `main`. For the full product review see
[docs/MONETIZATION-ASSESSMENT.md](docs/MONETIZATION-ASSESSMENT.md) and
[docs/SCALE-PLAN.md](docs/SCALE-PLAN.md).

## [2026-12-22] — Charts, polish and correctness

### Added

- Interactive dashboard charts: 7-day income/spending area flow, 6-month bars with a net
  line, hover tooltips showing Income / Spent / Net to the cent, range stat pills, and a
  "This month's spending mix" donut.
- Reports overhaul: month-over-month deltas, interactive category donut, cumulative
  spending-pace chart, previous/next month navigation, "This month" shortcut, skeleton
  loading, and retry — print layout preserved.
- Goal saved-amount editing with "put aside about $X/month" pace, completed/overdue states,
  loading and error handling.
- Account linking in the transaction form so balances reflect linked spending; account
  removal and loading/error states.
- Inline delete confirmation in the transaction list.
- Dashboard refresh button with toast, "Updated at" timestamp, animated count-up numbers.
- Motion and feedback: fade-up page transitions, card hover lifts, button press feedback,
  animated loading screen, themed toasts, focus rings, `prefers-reduced-motion` support.
- Redesigned 404 page with animated compass orbit and Privacy/Terms links.
- Backend `utils/dates.js` with unit tests for UTC calendar windows.

### Fixed

- Month summaries and top-category queries had no upper date bound (future entries leaked
  into the current month).
- Day/week/month insight windows used server time; the browser now sends its local `today`
  and all windows are computed on UTC calendar dates.
- Date-only values (transactions, goal deadlines, subscriptions) could display one day
  early for users west of UTC; now formatted in UTC.
- Onboarding income and first-expense dates anchor to the user's local month.

### Changed

- `frontend/README.md`, `README.md`, `docs/API.md`, and the planning docs rewritten to
  match the shipped product.

## [2026-12-16] — Trust and usability

### Added

- Password reset flow on the login page (Firebase reset email, enumeration-safe
  confirmation, friendly error handling).
- `/privacy` and `/terms` pages, linked from landing, login, and registration.
- Self-serve account deletion (Settings → Danger zone → type `DELETE`): removes the
  Firebase sign-in plus transactions, budgets, goals, accounts, and profile.
- `GET /api/billing/status` and graceful "Pro upgrades are coming soon" states in
  `ProGate` and Settings instead of a checkout that fails.
- Real 404 page for unknown routes.
- Settings loading gate so new accounts route directly to onboarding with no dashboard
  flash or stray overview request.
- `.github/workflows/keepalive.yml` — pings `/api/health` every 10 minutes to keep the
  free Render instance warm.
- `npm run seed:admin` and documented API for `/api/settings/account`.

### Fixed

- Removed stack traces from API error responses and set `NODE_ENV=production` on Render.
- Correct 401 vs 503 mapping for Firebase token errors, with error-code logging.
- Removed unused `jsonwebtoken` dependency; corrected Free/Pro feature copy.

## [2026-11-04] — Auth outage fix

### Fixed

- Migrated Firebase Admin usage to the `firebase-admin` v14 modular API (`firebase-admin/app`
  and `firebase-admin/auth`); the old API crashed every token check on the deployed version.
- Token verification now works with the public project ID alone (verify-only fallback);
  missing or malformed service-account credentials no longer break sign-in.
- Stopped forcing `getIdToken(true)` on every API request; cached tokens are reused and
  force-refreshed only after a `401`.

### Added

- Temporary end-to-end verification with real Firebase tokens and cleanup of test data.

## [2026-10] — Initial MVP and feature build-out

### Added

- Firebase Authentication (email/password + Google) with Mongo-backed user profiles.
- Transactions ledger with search, filters, inline editing, CSV preview/import, quick-add.
- Budgets with overall and category limits, purchase affordability check.
- Cached `/api/insights/overview` dashboard with weekly recap and 7-day/6-month flow charts.
- Pro modules: subscription watchdog with dismiss/undo, anomaly detection, 30-day forecast,
  savings goals, accounts, monthly printable reports.
- Stripe-ready billing endpoints and webhook handler (not yet configured).
- Admin workspace (stats, users, landing quotes) and `ADMIN_EMAILS` promotion.
- Onboarding flow, settings (theme, accent, currency, categories), JSON/CSV export,
  PWA manifest + service worker + icons, dark mode, responsive navigation.
- Express 5 API hardening: helmet, CORS allowlist, 600 req/15-min rate limit, Zod validation,
  ownership-scoped queries, Firebase Admin init.
- Docker images, `docker-compose.yml`, GitHub Actions CI, and deployment to Vercel
  (`frontend/`) and Render (`backend/`).
- Security cleanup: `.gitignore`/`.dockerignore` hardening, history scrub of the leaked
  `.env`, credential rotation, and removal of editor files from git.
