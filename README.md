# Round-Up Savings Expense Tracker

COP 5818 Final Project, Final Project Team 1.

## Purpose
A personal expense tracker that rounds every purchase up to the next whole dollar and keeps the spare cents as a visible savings balance. The dashboard compares actual spending against a monthly budget and shows round-up savings separately. All data is fictional and in USD.

## Essential features
1. Add an expense (amount, category, date, note) with a live round-up preview
2. Server-side round-up calculation (exact dollar amounts round up by $0.00)
3. Expense list for the selected month, with delete
4. Monthly dashboard: spent, round-up savings, total cash out, budget remaining
5. Set the overall monthly budget and edit an expense; totals always computed from stored records

## Optional features (only after the essentials pass testing)
- **Round-Up Boost to Future Fund** (owner: Hegel): a fixed extra amount (e.g., $3) added to each purchase and sent to a simulated Future Fund tracking an S&P 500 index fund, with 3-year and 10-year projections at a stated hypothetical return. No real brokerage, no live market data.
- Budget per category, savings goal with % progress, CSV export, date range filter.

## Stack
HTML, CSS, JavaScript · Node.js + Express · SQLite (file-backed). Money is stored as integer cents.

## Team responsibilities
| Member | Owns | Reviews |
|---|---|---|
| Hegel Gonzalez (tech lead) | Repo, Express skeleton, schema and DB module, JSON contract, GET /api/summary, PUT /api/budget | Dennis |
| Dennis Bryant | POST /api/expenses with validation, dashboard cards and month selector | Hegel, Gena |
| Gena Albertelli | Seed data, Add Expense form with live round-up preview and UI states | Hegel, Cristian |
| Cristian Valencia | Expense list, PUT/DELETE endpoints, 404 handling, edit flow | Hegel |

## API contract (draft)
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | /api/expenses?month=YYYY-MM | 200 `[{id, amount_cents, roundup_cents, category, expense_date, note}]` | 400 bad month |
| POST | /api/expenses | 201 `{id, amount_cents, roundup_cents, ...}` | 400 `{errors: {field: message}}` |
| PUT | /api/expenses/:id | 200 updated row | 400, 404 |
| DELETE | /api/expenses/:id | 204 | 404 |
| GET | /api/summary?month=YYYY-MM | 200 `{spent_cents, savings_cents, cash_out_cents, budget_cents, remaining_cents}` | 400 |
| PUT | /api/budget | 200 `{monthly_budget_cents}` | 400 |

## Workflow
Pull main, create a short feature branch per issue, open a PR, get it approved by the assigned reviewer, then merge. `node_modules` and `.env` are never committed.

## Setup, run and testing
Coming soon (will include `npm install`, schema/seed scripts, `npm start`, manual test checklist and known limitations).
