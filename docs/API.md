# FlowAI API

REST API for the FlowAI web app.

- **Local base URL:** `http://localhost:5000/api`
- **Production base URL:** `https://flowai-gj2w.onrender.com/api`
- **Auth:** every protected endpoint requires `Authorization: Bearer <Firebase ID token>`.
  Tokens are verified with Firebase Admin; all records are scoped to the token's UID.
- **Content type:** JSON, except the CSV preview upload (`multipart/form-data`).
- **Rate limit:** 600 requests per 15 minutes per IP on `/api/*`.
- **Caching:** `GET /api/insights/overview` is cached in-process for 30 seconds per user and
  invalidated on every transaction, budget, goal, or smart-signal write.

## Conventions

### Dates and timezones

Transaction dates are stored as UTC midnight of the calendar date the user picked. Windows such
as "this month", "last 7 days", and "today" are computed from the caller's local calendar date:

| Parameter | Where | Format | Default |
| --- | --- | --- | --- |
| `today` | query or body | `YYYY-MM-DD` | server UTC date |
| `month` | query | `YYYY-MM` | current month from `today` |

Passing the browser's local date keeps totals correct in every timezone. Invalid or missing
values fall back to the server date.

### Errors

Error responses use:

```json
{ "message": "Human readable explanation", "code": "OPTIONAL_MACHINE_CODE" }
```

| Status | Meaning |
| --- | --- |
| `400` | Validation failed |
| `401` | Missing, invalid, or expired Firebase ID token |
| `402` | `code: "PRO_REQUIRED"` — endpoint needs the Pro plan |
| `404` | Resource not found (or not owned by the caller) |
| `429` | Rate limit exceeded |
| `503` | Authentication or billing temporarily unavailable / not configured |

Stack traces are logged server-side and never returned.

---

## Public

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness check → `{ status: "OK", message: "FlowAI API Running" }` |
| `GET` | `/api/quotes` | Rotating landing-page quotes |
| `POST` | `/api/billing/webhook` | Stripe webhook (raw body, signature verified). `503` when Stripe is not configured |

Backward-compatible aliases without the `/api` prefix exist for `/insights`, `/auth`, and
`/settings`.

## Identity and settings

All require a valid token.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/auth/me` | Current token identity |
| `GET` | `/api/settings` | Profile and preferences (creates the profile on first call) |
| `PUT` | `/api/settings` | Update `displayName`, `currency`, `locale`, `theme`, `accent`, `dashboardPrefs` |
| `POST` | `/api/settings/categories` | Add a category `{ name }` |
| `DELETE` | `/api/settings/categories/:name` | Remove a category |
| `GET` | `/api/settings/export?format=json\|csv` | Download all transactions and budgets |
| `DELETE` | `/api/settings/data` | Delete transactions and budgets only |
| `DELETE` | `/api/settings/account` | Permanently delete the Firebase sign-in and all user records |

## Activation (onboarding)

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/onboarding` | Body: `{ goal, monthlyIncome, firstExpense?, today? }`. Goal is one of `control`, `save`, `subscriptions`, `spending`. Creates the month's income entry and optional first expense, marks onboarding complete, returns profile + summary |
| `POST` | `/api/onboarding/skip` | Marks onboarding complete without creating entries |

## Core product

### Transactions

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/transactions` | Query: `type`, `category`, `startDate`, `endDate`, `limit` (default 10), `page` (default 1) → `{ transactions, total, page, pages }` |
| `POST` | `/api/transactions` | Body validated by Zod: `{ amount > 0, type: "income"\|"expense", category, date?, note?, accountId? }` |
| `PUT` | `/api/transactions/:id` | Same validated shape; updates an owned entry |
| `DELETE` | `/api/transactions/:id` | Deletes an owned entry |
| `POST` | `/api/transactions/quick-add` | Body `{ text }`; parses amounts, categories, and "yesterday" |
| `POST` | `/api/transactions/csv/preview` | `multipart/form-data` with `file` (CSV, max 5,000 rows) → preview rows + detected columns |
| `POST` | `/api/transactions/csv/import` | Body `{ mappedData: [...] }` validated by the transaction schema array |

### Budgets

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/budgets` | List budgets |
| `POST` | `/api/budgets` | Body `{ amount > 0, type: "overall"\|"category", category? }` (category required for category budgets) |
| `DELETE` | `/api/budgets/:id` | Delete a budget |

### Insights

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/insights/overview?today=` | Single dashboard payload: `{ summary, weekly, flow: { daily, monthly }, recentTransactions, smart }` |
| `GET` | `/api/insights/summary?today=` | All-time totals, this month, last month, top category, `monthCategories` |
| `GET` | `/api/insights/flow?today=` | 7-day daily series and 6-month monthly series |
| `GET` | `/api/insights/budget-status?today=` | Budgets with `spent`, `remaining`, `percentUsed`, `overBudget` |
| `POST` | `/api/insights/affordability` | Body `{ cost > 0, today? }` → `{ canAfford, message, currentBalance, spentSoFar, dailyAverageSpent, daysLeft }` |

Dashboard payload notes:

- `summary` — `totalIncome`, `totalExpense`, `remainingBalance`, `monthIncome`, `monthExpense`,
  `lastMonthIncome`, `lastMonthExpense`, `totalTransactions`, `topCategory`, `monthCategories[]`.
- `weekly` — last 7 days including today vs the previous 7 days:
  `currentSpend`, `previousSpend`, `change`, `changePercent`, `currentIncome`, `transactionCount`,
  `topCategory`.
- `flow.daily[]` — 7 buckets `{ date, label, income, expense }`; `flow.monthly[]` — 6 buckets
  `{ month, label, income, expense }`.
- `smart` — only populated on the Pro plan (otherwise empty arrays and `null`).

## Smart signals and Pro tools

All require the Pro plan (`402 PRO_REQUIRED` otherwise), except `/api/smart/quick-add`.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/smart/quick-add` | Free. Body `{ text }` → `{ transaction, parsed }` |
| `GET` | `/api/smart/recurring` | Detected repeating charges with monthly/yearly cost, next expected date, confidence, occurrences |
| `POST` | `/api/smart/recurring/:key/dismiss` | Hide a detected charge |
| `DELETE` | `/api/smart/recurring/:key/dismiss` | Restore a dismissed charge |
| `GET` | `/api/smart/anomalies` | Unusually large expenses per category in the last 90 days |
| `GET` | `/api/smart/forecast` | 90-day average daily spend, next 30-day spend, projected balance |
| `GET` | `/api/goals` | List goals |
| `POST` | `/api/goals` | Body `{ name, targetAmount > 0, savedAmount?, deadline }` |
| `PUT` | `/api/goals/:id` | Update a goal (for example `{ savedAmount }`) |
| `DELETE` | `/api/goals/:id` | Delete a goal |
| `GET` | `/api/accounts` | List accounts with computed `balance` (opening balance + linked income − linked expenses) |
| `POST` | `/api/accounts` | Body `{ name, type: "cash"\|"card", openingBalance?, last4? }` |
| `PUT` | `/api/accounts/:id` | Update an account |
| `DELETE` | `/api/accounts/:id` | Delete an account |
| `GET` | `/api/reports/monthly?month=YYYY-MM&today=` | Totals by type, categories sorted by spend, daily series, previous-month totals, `daysInMonth` |

## Billing

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/billing/status` | `{ configured: boolean }` — whether Stripe secret key and both Pro price IDs are set |
| `GET` | `/api/billing/subscription` | `{ plan, status, stripeCustomerId }` |
| `POST` | `/api/billing/checkout` | Body `{ interval: "month"\|"year" }` → `{ url }`. `503 BILLING_NOT_CONFIGURED` when Stripe is not configured |
| `POST` | `/api/billing/portal` | Stripe customer portal session → `{ url }` |

## Admin

Require a profile with `isAdmin` (set automatically for `ADMIN_EMAILS` or created by
`npm run seed:admin`).

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/admin/stats` | User and product counters |
| `GET` | `/api/admin/users?search=` | List user profiles |
| `PATCH` | `/api/admin/users/:id` | Update plan/admin flags on a profile |
| `DELETE` | `/api/admin/users/:id` | Delete a profile record (does not delete the Firebase sign-in) |
| `POST` | `/api/quotes` | Create a landing quote `{ text, author? }` |
| `PUT` | `/api/quotes/:id` | Update a quote |
| `DELETE` | `/api/quotes/:id` | Delete a quote |
