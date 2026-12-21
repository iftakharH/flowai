# FlowAI

**What can I safely do next?** FlowAI is a privacy-first personal finance app that turns the
entries you add into one calm answer: a daily Safe-to-Spend number, a weekly read, and a clear
view of where the month is going. No bank logins. No spreadsheets. Your data stays yours.

[![CI](https://github.com/iftakharH/flowai/actions/workflows/ci.yml/badge.svg)](https://github.com/iftakharH/flowai/actions/workflows/ci.yml)
[![Live app](https://img.shields.io/badge/live-flowai--purple.vercel.app-657b67)](https://flowai-purple.vercel.app)
[![API health](https://img.shields.io/badge/API-healthy-657b67)](https://flowai-gj2w.onrender.com/api/health)
[![React 19](https://img.shields.io/badge/React-19-17201d)](https://react.dev)
[![Express 5](https://img.shields.io/badge/Express-5-17201d)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-17201d)](https://www.mongodb.com/atlas)

- **Web app:** https://flowai-purple.vercel.app
- **API:** https://flowai-gj2w.onrender.com/api/health
- **Docs:** [API reference](docs/API.md) · [Monetization assessment](docs/MONETIZATION-ASSESSMENT.md) · [Scale plan](docs/SCALE-PLAN.md) · [Changelog](CHANGELOG.md)

---

## Features

### Free — the calm essentials

| Feature | What it does |
| --- | --- |
| 60-second onboarding | Pick a goal, add this month's income and one purchase, and see your first read immediately |
| Safe-to-Spend | A daily number from available balance, days left in the month, and current pace |
| Transactions ledger | Add, edit, search, filter, and delete (with inline confirmation); every change refreshes the overview |
| CSV import | Preview and import bank/card CSV exports |
| Monthly budgets | One overall limit and per-category limits with live spent / remaining meters |
| Purchase check | Test a potential purchase against your balance and current spending pace |
| Weekly recap | Last 7 days vs the previous 7 days, top category, entry count, and a plain-language read |
| Interactive dashboard charts | 7-day area flow and 6-month bar + net line, hover tooltips with Income / Spent / Net, spending mix donut |
| Financial health | Savings rate, daily spending, top category, and projected keep/shortfall |
| Data export | Download JSON or CSV from Settings |
| Appearance | Light and dark themes, four accent colours, five currencies, custom categories |
| PWA | Installable with offline shell and icons |

### Pro — pattern signals and forward planning

Pro features are enforced on the API (`402 PRO_REQUIRED`) and in the UI with a graceful
"not open yet" state until billing is configured.

| Feature | What it does |
| --- | --- |
| Subscription watch | Detects repeating charges (weekly to yearly), monthly/yearly cost, next expected date, confidence, review checklist, dismiss with undo |
| Anomaly signals | Flags unusually large charges per category over the last 90 days |
| 30-day forecast | Projects next-30-day spend and balance from the last 90 days of behaviour |
| Savings goals | Targets with deadlines, progress, "put aside about $X/month", completed/overdue states, and saved-amount updates |
| Accounts | Track cards and cash with opening balances; link transactions to accounts for live balances |
| Monthly reports | Interactive category donut and cumulative spending-pace chart, month-over-month deltas, previous/next month navigation, and a clean print/PDF layout |

### Account, trust & platform

- **Firebase Authentication** — email/password, Google sign-in, and password reset email flow
- **Self-serve account deletion** — removes the Firebase sign-in and every transaction, budget, goal, account, and profile record
- **Legal pages** — `/privacy` and `/terms` with clear contact and deletion paths
- **Admin workspace** — user stats, plan/access updates, and rotating landing quotes (admin emails are promoted automatically)
- **Error handling** — typed API error codes, friendly empty/loading/error states, animated 404 page, toasts, and `prefers-reduced-motion` support

---

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|HTTPS| V["Vercel<br/>React 19 SPA + PWA"]
    V -->|"ID token (Bearer)"| R["Render<br/>Express 5 API"]
    R -->|Mongoose| M[(MongoDB Atlas)]
    V -.->|sign-in / token refresh| F[Firebase Auth]
    R -.->|verify ID token| FA[Firebase Admin SDK]
    R -.->|checkout / portal / webhook| S[Stripe - when configured]
    G[GitHub Actions] -->|CI checks + keep-alive ping| R
```

- The browser signs in with Firebase and attaches a short-lived ID token to every API call
  (`getIdToken()` reuses the cached token; a forced refresh happens only after a `401`).
- The API verifies the token with `firebase-admin` and scopes every record to the Firebase UID.
  Token verification only needs the public project ID; service-account credentials are optional
  and used for privileged operations such as account deletion.
- Date windows are computed on UTC calendar dates from the user's local `today` (sent as
  `YYYY-MM-DD`), so totals are correct in every timezone.
- The overview endpoint is cached in-process for 30 seconds and invalidated on every write.

### Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Recharts, react-router 7, react-hot-toast, Firebase JS SDK |
| Backend | Node.js 22, Express 5, Mongoose 9, firebase-admin 14, Zod validation, helmet, express-rate-limit, multer, Stripe SDK |
| Data | MongoDB Atlas |
| Auth | Google Firebase (client SDK + Admin SDK) |
| Hosting | Vercel (web) · Render (API) |
| CI | GitHub Actions (`npm ci`, tests, lint, build) + scheduled API warm-up |

---

## Project structure

```text
flowai/
├── backend/
│   ├── config/            # database + Firebase Admin initialisation
│   ├── controllers/       # request handlers (auth, transactions, insights, billing, admin…)
│   ├── middlewares/       # token verification, plan/admin guards, validation, errors
│   ├── models/            # mongoose schemas (Transaction, Budget, Goal, Account, UserProfile, Quote)
│   ├── routes/            # /api/* routers
│   ├── services/          # insights, smart signals, reports, billing, profile, transactions, CSV
│   ├── scripts/seedAdmin.js
│   ├── test/              # node:test suites (validators, smart service, date windows)
│   ├── utils/             # dates, validators, in-process TTL cache
│   └── server.js
├── frontend/
│   ├── public/            # icons, manifest, service worker
│   ├── src/
│   │   ├── components/    # AppLayout, ProGate, CSVModal, charts helpers, UI primitives
│   │   ├── config/plans.js
│   │   ├── context/       # AuthContext, SettingsContext
│   │   ├── pages/         # Landing, Login, Register, Onboarding, Dashboard, Transactions,
│   │   │                  # Budget, Goals, Accounts, Subscriptions, Reports, Settings, Admin, Privacy, Terms, NotFound
│   │   ├── services/api.js
│   │   └── utils/         # currency + UTC-safe date formatting
│   ├── vercel.json        # SPA rewrite for deep links
│   └── vite.config.js
├── docs/                  # API.md, MONETIZATION-ASSESSMENT.md, SCALE-PLAN.md
├── .github/workflows/     # ci.yml, keepalive.yml
├── docker-compose.yml     # local API + web + Mongo
└── README.md
```

---

## Getting started

**Prerequisites:** Node.js 22+, a MongoDB database (local or Atlas), and a Firebase project
with Email/Password and Google providers enabled.

### 1. Backend

```bash
cd backend
npm ci
cp .env.example .env        # fill in the values below
npm run dev                 # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm ci
cp .env.example .env.local  # fill in the Firebase web config
npm run dev                 # http://localhost:5174
```

### 3. Optional: first admin

`ADMIN_EMAILS` (comma-separated) auto-promotes matching sign-ins to admin + Pro. To create an
admin account from the command line:

```bash
cd backend
npm run seed:admin          # requires ADMIN_EMAILS and ADMIN_PASSWORD (8+ chars)
```

### Or run with Docker

```bash
docker compose up --build   # web :8080, api :5000, mongo :27017
```

The compose file expects `backend/.env` for the API and never bakes env files into images.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | no | API port (default `5000`) |
| `MONGO_URI` | yes | MongoDB connection string |
| `NODE_ENV` | prod: yes | `production` on hosted environments (hides internals) |
| `FIREBASE_PROJECT_ID` | yes* | Firebase project ID (public identifier, e.g. `flowai-purple`) |
| `FIREBASE_CLIENT_EMAIL` | optional | Service-account email for privileged admin actions |
| `FIREBASE_PRIVATE_KEY` | optional | Service-account private key (`\n` escapes preserved) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | optional | Full service-account JSON (alternative to the three above) |
| `ADMIN_EMAILS` | optional | Comma-separated emails auto-promoted to admin |
| `ADMIN_PASSWORD` | seed only | Password used by `npm run seed:admin` |
| `APP_URL` | optional | Public web URL used for Stripe redirect URLs |
| `STRIPE_SECRET_KEY` | billing | Enables checkout, portal, and webhook |
| `STRIPE_WEBHOOK_SECRET` | billing | Verifies Stripe webhook signatures |
| `STRIPE_PRICE_PRO_MONTHLY` / `_YEARLY` | billing | Stripe price IDs for the Pro plan |

\* Token verification works with the project ID alone. Missing or malformed service-account
credentials never break sign-in; the API falls back to verify-only mode.

### Frontend (`frontend/.env.local`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL (`https://host/api` or `https://host`; both normalise) |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |

Environment files are git-ignored; only `.env.example` templates are committed. Docker images
exclude env files via `.dockerignore`.

---

## API

All protected endpoints require `Authorization: Bearer <Firebase ID token>`. Pro endpoints
return `402` with `code: "PRO_REQUIRED"` on the Free plan. A full endpoint list lives in
[docs/API.md](docs/API.md).

Highlights:

| Method | Endpoint | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Public liveness check |
| `GET` | `/api/insights/overview?today=YYYY-MM-DD` | Single cached dashboard payload (summary, weekly, flow, recent, smart) |
| `GET\|POST` | `/api/transactions` | Filter by type, category, date range; paginated |
| `POST` | `/api/transactions/csv/preview`, `/import` | CSV preview then import |
| `GET\|POST` | `/api/budgets` | Budget CRUD (`DELETE /api/budgets/:id`) |
| `POST` | `/api/insights/affordability` | Purchase check (`cost`, optional `today`) |
| `GET` | `/api/smart/recurring` | Pro: detected repeating charges (also dismiss/restore) |
| `GET\|POST` | `/api/goals` · `/api/accounts` | Pro: goals and accounts CRUD |
| `GET` | `/api/reports/monthly?month=YYYY-MM` | Pro: totals, categories, daily series, previous month |
| `GET` | `/api/billing/status` | Whether Stripe checkout is configured |
| `DELETE` | `/api/settings/account` | Permanently deletes the sign-in and all user data |

Error responses use `{ "message": "...", "code?: "..." }`. Stack traces are logged server-side
and never returned.

---

## Quality gates

```bash
cd backend  && npm test && npm run check
cd frontend && npm run lint && npm test && npm run build
```

- **Backend:** 17 `node:test` tests covering validators, onboarding, smart detection, and
  timezone/month-boundary date math; `node --check server.js`.
- **Frontend:** ESLint, 5 `node:test` tests for currency and UTC-safe date utilities, and the
  production Vite build.
- GitHub Actions runs all of the above on every push and pull request to `main`.

---

## Deployment

| Service | Root | Settings |
| --- | --- | --- |
| Vercel | `frontend` | Framework preset Vite; SPA rewrite in `frontend/vercel.json`; set `VITE_*` env vars |
| Render | `backend` | `npm ci` (or `npm install`), start `npm start`; set backend env vars; health check `/api/health` |

Notes:

- Render's free plan sleeps after inactivity, so the first request can be slow.
  `.github/workflows/keepalive.yml` pings `/api/health` every 10 minutes (free on public repos).
  Upgrading the instance removes the cold start entirely.
- Use `npm ci` in the build command so deployed dependencies match `package-lock.json`.
- `backend/.dockerignore` and `frontend/.dockerignore` keep env files, tests, and build output
  out of images.

---

## Security & privacy

- Firebase ID tokens verified on every protected request; ownership checks scope every query by user.
- Helmet security headers, CORS allowlist, and a 600-requests / 15-minute API rate limit.
- Zod validation on mutation payloads; profile creation is race-safe (atomic upsert).
- No stack traces in API responses; production errors logged server-side.
- Secrets live only in git-ignored `.env` files or host environment variables; history was
  scrubbed of the initial leaked env file and all exposed credentials were rotated.
- Self-serve data export (JSON/CSV) and account deletion (Firebase user + all Mongo records).
- See [Privacy Policy](frontend/src/pages/Privacy.jsx) and [Terms](frontend/src/pages/Terms.jsx)
  routes at `/privacy` and `/terms`.

---

## Current status & known gaps

Honest snapshot — see [docs/MONETIZATION-ASSESSMENT.md](docs/MONETIZATION-ASSESSMENT.md) and
[docs/SCALE-PLAN.md](docs/SCALE-PLAN.md) for the full review.

- **Billing is code-complete but not configured.** Without Stripe keys and price IDs, Pro is
  unavailable and the UI shows a calm "Pro upgrades are coming soon" state instead of a broken checkout.
- **Manual/CSV entry only.** No bank sync, receipt scanning, or email forwarding yet.
- **No reminders or analytics yet.** Weekly recap is in-app; no push/email nudges or funnel events.
- **Admin setup is manual** (`ADMIN_EMAILS` or `npm run seed:admin`).
- **Render free tier cold starts** are mitigated by the keep-alive workflow but not eliminated.

---

## Disclaimer

FlowAI is a personal record-keeping tool, not financial advice. Safe-to-Spend, forecasts,
signals, and affordability checks are estimates based on the entries you provide. See the
in-app [Terms of Service](frontend/src/pages/Terms.jsx) at `/terms`.

## Contributing

Conventional commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`), one concern per
commit, and keep the quality gates green before pushing.
