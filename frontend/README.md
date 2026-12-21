# FlowAI — Frontend

React 19 + Vite 8 + Tailwind CSS 4 single-page app for FlowAI. The root
[README](../README.md) covers the whole product; this file covers the web client only.

## Run locally

```bash
npm ci
cp .env.example .env.local   # fill in the Firebase web config
npm run dev                  # http://localhost:5174
```

The API base URL is read from `VITE_API_URL`. Both `https://host` and `https://host/api`
are accepted and normalised in `src/services/api.js`.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL (`http://localhost:5000/api` locally) |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint (flat config, react-hooks rules) |
| `npm test` | Node test runner for currency and date utilities |

## How auth works

1. `src/context/AuthContext.jsx` signs users in with Firebase (email/password or Google),
   exposes `resetPassword`, and keeps a session token cache while auth state settles.
2. `src/components/ApiProvider.jsx` attaches `Authorization: Bearer <token>` from
   `user.getIdToken()` — cached, refreshed automatically near expiry, and force-refreshed
   once after a `401`.
3. `src/components/ProtectedRoute.jsx` guards authenticated pages. `App.jsx` waits for auth
   and the user's settings before routing, so new accounts go straight to `/onboarding`.
4. `src/context/SettingsContext.jsx` loads `/settings` per signed-in user and applies theme,
   accent, currency, and locale to `<html data-*>` attributes used by the CSS tokens.

## Structure

```text
src/
├── components/     AppLayout, ProGate, CSVModal, AffordabilityWidget, LegalPage, UI primitives
├── config/         plans.js (Free/Pro copy)
├── context/        AuthContext, SettingsContext, hooks
├── lib/            firebase.js (client SDK init)
├── pages/          Landing, Login, Register, Onboarding, Dashboard, Transactions, Budget,
│                   Goals, Accounts, Subscriptions, Reports, Settings, Admin, Privacy,
│                   Terms, NotFound
├── services/       api.js (axios instance)
└── utils/          format.js (currency, compact), date.js (UTC-safe date-only helpers)
```

Authenticated pages and charts are lazy-loaded so the landing and login pages stay light.
`vercel.json` rewrites unknown paths to `/index.html` for client-side routing.

## UI notes

- Design tokens live in `src/index.css` (`--ink`, `--paper`, `--surface*`, `--sage-*`,
  `--muted`); dark mode is driven by `data-theme="dark"`.
- Interactive charts use Recharts: dashboard 7-day area flow, 6-month bars + net line,
  spending-mix and report category donuts, and a report spending-pace chart.
- Motion utilities (fade-up page transitions, card lifts, count-up numbers, loading orbit,
  toast styling, 404 animation) are grouped at the end of `src/index.css` and respect
  `prefers-reduced-motion`.
- Toasts use `react-hot-toast`; every write action reports success or a friendly error.
- Currency and date formatting live in `src/utils/`; dates are displayed in UTC because
  transaction dates are stored as UTC midnight for the chosen calendar day.

## Quality gates

```bash
npm run lint && npm test && npm run build
```

CI runs the same commands on every push and pull request.
