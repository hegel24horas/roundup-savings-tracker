# Round-Up Savings Expense Tracker

COP 5818 Final Project, Final Project Team 1: Hegel Gonzalez, Dennis Bryant, Gena Albertelli, Cristian Valencia.

## Purpose
A personal expense tracker that rounds every purchase up to the next whole dollar and keeps the spare cents as a visible savings amount. The dashboard compares real spending against a monthly budget and shows round-up savings separately. All data is fictional and in one currency (USD).

## Essential features
1. **Add an expense** (amount, category, date, optional note) with a live round-up preview and per-field error messages.
2. **Server-side round-up calculation.** Exact dollar amounts round up by $0.00.
3. **Expense list** for the selected month, with inline **edit** and **delete**.
4. **Monthly dashboard:** total spent, round-up savings, total cash out and budget remaining, with a red warning when spending is over budget.
5. **Monthly budget** that the user can set on the dashboard.

Totals are always calculated from the stored expenses, so they stay correct after any add, edit or delete.

## Money and rounding rule
- Money is stored as **integer cents** (`$4.75` is `475`). Amounts typed by the user are parsed as text (dollars and cents separately), never with floating-point math.
- `roundup_cents = (100 - amount_cents % 100) % 100`. Examples: $4.75 → $0.25, $12.47 → $0.53, $28.00 → $0.00.
- **Cash out** = spent + round-up savings. **Budget remaining** = budget − spent. The round-up is savings, not spending, so it is not subtracted from the budget.
- Allowed values: an expense from $0.01 to $10,000.00; a budget from $0.00 to $1,000,000.00; at most two decimal places.

## Prerequisites
- **Node.js 20 or newer** (includes npm). Check with `node -v`.
- No database server is needed: SQLite runs inside the app and stores everything in one file.
- `better-sqlite3` installs a prebuilt binary for common systems. If `npm install` tries to compile it and fails, install the build tools for your system (Xcode Command Line Tools on macOS, "Desktop development with C++" on Windows) and run `npm install` again.

## Install
```bash
git clone https://github.com/hegel24horas/roundup-savings-tracker.git
cd roundup-savings-tracker
npm install
```
If you received the project as a ZIP, unzip it, open a terminal in the folder and run `npm install`.

## Database initialization
Nothing to run by hand. On the first `npm start` the app creates `data/app.db`, builds the tables from `db/schema.sql` and loads the fictional sample data from `db/seed.sql`. The seed only runs when the database file does not exist yet, so your data is kept between restarts.

To start again from clean sample data (do this before each test in the test plan):
```bash
npm run db:reset   # deletes data/app.db; stop the server first
npm start          # recreates it with the sample data
```

## Start the application
```bash
npm start
```
Open **http://localhost:3000**. The terminal shows `Round-Up Savings Tracker running at http://localhost:3000`. Stop the server with **Ctrl+C**. To use another port: `PORT=4000 npm start` (macOS/Linux).

| Page | URL |
|---|---|
| Dashboard and expense list | http://localhost:3000/ |
| Add expense | http://localhost:3000/add-expense.html |
| API health check | http://localhost:3000/api/health |

No login is needed, and the app has no configuration variables, API keys or secrets.

## Fictional sample data
`db/seed.sql` loads 20 fictional expenses across all five categories (Food, Groceries, Transport, Bills, Other) and a monthly budget of $500.00. December 2026 is intentionally empty, so it can be used for the financial-result test and the empty state.

| Month | Expenses | Spent | Round-up savings | Cash out | Budget remaining |
|---|---|---|---|---|---|
| October 2026 | 12 | $431.21 | $3.79 | $435.00 | $68.79 |
| November 2026 | 8 | $419.45 | $4.55 | $424.00 | $80.55 |
| December 2026 | 0 | $0.00 | $0.00 | $0.00 | $500.00 |

## Testing
**Manual tests:** [`docs/test-plan.md`](docs/test-plan.md) has eight tests (T1–T8) with exact steps and the expected results, calculated by hand before running. Each test starts from clean sample data (`npm run db:reset`). They cover:
- a full browser → API → database workflow;
- the financial calculation;
- an empty required field and invalid values;
- a boundary value;
- editing, an empty month and a missing record;
- persistence after a restart.

Example (T2): with a $500.00 budget, adding $12.47, $4.75 and $28.00 in December must show spent **$45.22**, savings **$0.78**, cash out **$46.00** and remaining **$454.78**.

**Automated API check:**
```bash
npm test
```
This starts the server on port 3456 with a separate database (`data/test-app.db`) and checks listing by month, partial and full edits, the $5.20 → $520.00 regression, a missing amount, delete, and 404 responses. It prints `All expense API tests passed`.

## API
Request bodies send money as a string in dollars (`"4.75"`). Responses return integer cents (`475`). Validation errors return `400 {"errors": {"field": "message"}}`, and broken JSON also returns 400.

| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/api/expenses?month=YYYY-MM` | List the expenses of a month (all if no month) | 200 `[{id, amount_cents, roundup_cents, category, expense_date, note}]` | 400 bad month |
| POST | `/api/expenses` | Add an expense | 201 the new expense | 400 |
| PUT | `/api/expenses/:id` | Edit an expense (missing fields keep their value) | 200 the updated expense | 400, 404 |
| DELETE | `/api/expenses/:id` | Delete an expense | 204 | 404 |
| GET | `/api/summary?month=YYYY-MM` | Monthly totals for the dashboard | 200 `{month, expense_count, spent_cents, savings_cents, cash_out_cents, budget_cents, remaining_cents, over_budget}` | 400 bad month |
| GET | `/api/budget` | Read the monthly budget | 200 `{monthly_budget_cents}` | |
| PUT | `/api/budget` | Set the monthly budget, body `{"amount": "500.00"}` | 200 `{monthly_budget_cents}` | 400 |
| GET | `/api/health` | Check that the server and database respond | 200 `{status, expenses}` | |

## Database
| Table | Key | Columns and rules |
|---|---|---|
| `expenses` | `id` INTEGER PRIMARY KEY AUTOINCREMENT | `amount_cents` INTEGER, 1 to 1,000,000; `category` one of the five categories; `expense_date` `YYYY-MM-DD`; `note` optional; `boost_cents` (unused, see Changes); `created_at` |
| `settings` | `id` always 1 (single row) | `monthly_budget_cents` ≥ 0; `boost_cents` (unused) |

There is no foreign key between the tables: the budget is one global setting that applies to every month. Round-up savings are not stored. They are calculated in SQL from `amount_cents`, so they can never get out of sync.

## Project structure
| Path | What it is |
|---|---|
| `src/server.js` | Express app: static files, API routes, JSON 404 and error handler |
| `src/db.js` | SQLite connection; creates the tables and loads the seed on first run |
| `src/money.js` | `parseAmountToCents()` and `roundupCents()` |
| `src/routes/expenses.js` | GET, POST, PUT and DELETE for expenses, with validation |
| `src/routes/summary.js` | Monthly totals |
| `src/routes/budget.js` | Read and set the budget |
| `src/reset-db.js` | `npm run db:reset` |
| `db/schema.sql`, `db/seed.sql` | Tables and rules; fictional sample data |
| `public/index.html` | Dashboard, budget form and expense list (one shared month selector) |
| `public/dashboard.js`, `public/budget.js`, `public/expenses.js` | Dashboard cards, budget form, list with edit and delete |
| `public/add-expense.html`, `public/expense-form.js`, `public/expense-form.css` | Add Expense page |
| `tests/expenses-api.test.js` | Automated API check (`npm test`) |
| `docs/test-plan.md` | Manual test plan T1–T8 |

The pages refresh each other with a browser event: after saving, editing or deleting, the code sends `expenses-changed` (or `budget-changed`), and the dashboard and the list reload from the API.

## Known limitations
- **One budget for every month.** It is not stored per month or per category.
- **Single user, no login.** Anyone who can open the local URL can change the data. This is acceptable for a local demo with fictional data.
- **Dates use the computer's local time** to pick the current month and the default date.
- **No undo** after a delete (there is a confirmation dialog).
- **Amounts are typed in dollars without a thousands separator** (`10000.00`, not `10,000.00`). The success message after saving shows `$10000.00` without a comma.
- **Not tested on mobile browsers** or with a screen reader, although the forms use labels, `aria-live` messages and `aria-invalid`.

## Changes from the P1 proposal
- **Round-Up Boost / Future Fund (optional feature) was not built.** We focused the remaining time on testing and documentation, as the assignment recommends (issue #14, closed as not planned). Its `boost_cents` columns are still in the schema with default 0 and are not used.
- **One shared month selector** for the dashboard and the list, instead of one per section.
- **The Add Expense form is its own page**, linked from the dashboard.

## Team and contributions
| Member | Implemented | Tested |
|---|---|---|
| Hegel Gonzalez (tech lead) | Repository and workflow, Express skeleton, schema and DB module, money helpers, malformed-JSON handling (#1, #4), summary and budget API (#5), Add Expense saving logic (#18), integration of the pages (#17), budget form (#21) | Financial result, validation, boundary, empty month (T2–T5, T7) |
| Dennis Bryant | POST /api/expenses with validation (#3), dashboard cards and month selector (#15) | Persistence after restart (T8) |
| Gena Albertelli | Fictional sample data (#2), Add Expense page design, live round-up preview, per-field errors (#18, #20) | Browser → API → DB workflow (T1) |
| Cristian Valencia | GET by month, PUT and DELETE endpoints, 404 handling (#16), expense list with inline edit and delete (#17), automated API test | Edit (T6), `npm test` |

Workflow: one short branch per issue, a pull request with a description, review, then merge into `main`. `node_modules`, the database file and `.env` files are never committed.

## Sources and libraries
- [Express 5](https://expressjs.com/): web server and routing.
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3): SQLite driver.
- [SQLite](https://www.sqlite.org/lang.html): `strftime`, `CHECK` constraints.
- [MDN Web Docs](https://developer.mozilla.org/): Fetch API, `CustomEvent`, `AbortController`, `Intl.NumberFormat`, ARIA live regions.
- AI assistance: see the AI-use disclosure in the final report.
