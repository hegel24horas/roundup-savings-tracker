# Manual test plan (T1–T8)

Round-Up Savings Expense Tracker · COP 5818 Final Project Team 1

## How to use this plan

- **Every test starts from fresh sample data.** In the project folder run `npm run db:reset`, then `npm start`, and open http://localhost:3000. Run `npm run db:reset` again (with the server stopped) before the next test.
- The **expected results were decided before running**, from `db/seed.sql` and a hand calculation (not copied from the app). Round-up rule: `roundup_cents = (100 - amount_cents % 100) % 100`, so exact dollars round up by $0.00.
- Fill in **Actual result**, **Pass / Fail** and **Evidence** (screenshot file name, e.g. `T2.png`) when you run the test.

### Sample data used by these tests (`db/seed.sql`)

| Month | Expenses | Spent | Round-up savings | Cash out | Budget | Remaining |
|---|---|---|---|---|---|---|
| 2026-10 | 12 | $431.21 | $3.79 | $435.00 | $500.00 | $68.79 |
| 2026-11 | 8 | $419.45 | $4.55 | $424.00 | $500.00 | $80.55 |
| 2026-12 | 0 | $0.00 | $0.00 | $0.00 | $500.00 | $500.00 |

## Summary table

| Test ID | Requirement covered | Input or action | Expected result | Actual result | Pass / Fail | Evidence | Run by |
|---|---|---|---|---|---|---|---|
| T1 | Browser → API → DB → display | Add Food $4.75 "Coffee" on 2026-11-25 | Preview "Round-up: $0.25"; "Saved $4.75 (Food). Round-up saved: $0.25."; November shows 9 expenses, spent $424.20, savings $4.80, cash out $429.00, remaining $75.80 | | | | Gena |
| T2 | Financial calculation | Budget $500.00; in December add $12.47 Groceries, $4.75 Food, $28.00 Transport | Spent $45.22, savings $0.78, cash out $46.00, remaining $454.78 | | | | |
| T3 | Required field left empty | Save the expense form with Amount empty; save the budget with the field empty | Amount: "Enter an amount from $0.01 to $10,000.00 with at most two decimal places." under the field, red border. Budget: "Enter a budget from $0.00 to $1,000,000.00 with at most two decimal places." November still 8 expenses, $419.45 | | | | |
| T4 | Invalid values | Amount `0`, `-5`, `4.755`, `abc`; API: date `2026-13-40`, category `Pets` | Each amount rejected with the amount message; API returns 400 with `errors.date` / `errors.category`; November unchanged (8 expenses, $419.45) | | | | |
| T5 | Boundary | Amount `10000.01`, then `10000.00` (Other, 2027-01-10) | $10,000.01 rejected (above the limit); $10,000.00 accepted (exactly the limit), round-up $0.00; January: spent $10,000.00, remaining -$9,500.00 in red, "Spending exceeds the monthly budget." | | | | |
| T6 | Edit | November: edit "Coffee and pastry" $6.50 → $7.25 | "Expense updated."; row shows $7.25 / $0.75; spent $420.20, savings $4.80, cash out $425.00, remaining $79.80 | | | | Cristian |
| T7 | Empty result and missing record | Select December; then edit an expense that was deleted in another tab; API `DELETE /api/expenses/9999` | December: "No expenses for 2026-12." and "No expenses for 2026-12. Add one to see it here."; saving the deleted expense shows "Could not save: This expense no longer exists."; API returns 404 `{"error":"Expense not found"}` | | | | |
| T8 | Persistence after restart | Add Food $4.75 on 2026-11-25, set budget $600.00, stop the server (Ctrl+C), `npm start` again, reload | Before and after restart: November 9 expenses, spent $424.20, savings $4.80, cash out $429.00, remaining $175.80; budget field shows 600.00 | | | | Dennis |

## Step-by-step instructions

### T1 · Add an expense end to end (Gena)
1. `npm run db:reset`, `npm start`, open http://localhost:3000.
2. Click **+ Add expense**.
3. Amount `4.75`. While typing, the pill under the amount shows **Round-up: $0.25**.
4. Category **Food**, Date **2026-11-25**, Note `Coffee`. Click **Save expense**.
5. Expected message: **Saved $4.75 (Food). Round-up saved: $0.25.**
6. Click **← Back to dashboard**, select **November 2026**.
7. Expected: the list has 9 expenses and shows the Coffee row ($4.75, round-up $0.25). Cards: Total spent **$424.20**, Round-up savings **$4.80**, Total cash out **$429.00**, Budget remaining **$75.80**.
8. Screenshot the dashboard: `T1.png`.

Why: $419.45 + $4.75 = $424.20; $4.55 + $0.25 = $4.80; $500.00 − $424.20 = $75.80.

### T2 · Financial result
1. Fresh data. Open the dashboard and select **December 2026**: all cards $0.00, remaining $500.00.
2. Monthly budget `500.00` → **Save budget** → "Budget saved: $500.00 per month."
3. Add three expenses dated **2026-12-05**: `12.47` Groceries (preview $0.53), `4.75` Food ($0.25), `28.00` Transport ($0.00).
4. Back on the dashboard, select December. Expected: spent **$45.22**, savings **$0.78**, cash out **$46.00**, remaining **$454.78**.
5. Screenshot: `T2.png`.

Why: 1247 + 475 + 2800 = 4522 cents; round-ups 53 + 25 + 0 = 78 cents; cash out 4522 + 78 = 4600; remaining 50000 − 4522 = 45478. The budget is compared with real spending, not with the rounded-up amount.

### T3 · Required field left empty
1. Fresh data. **+ Add expense**, leave Amount empty, click **Save expense**.
2. Expected: red border on Amount and the message **Enter an amount from $0.01 to $10,000.00 with at most two decimal places.** Nothing is saved.
3. Back on the dashboard, clear the Monthly budget field and click **Save budget**. Expected: **Enter a budget from $0.00 to $1,000,000.00 with at most two decimal places.**
4. November still shows 8 expenses and $419.45. Screenshot: `T3.png`.

### T4 · Invalid values
1. Fresh data. In the Add Expense form try each amount: `0`, `-5`, `4.755`, `abc`. Each one shows the amount error and is not saved.
2. Invalid date and category cannot be typed in the form (date picker and drop-down), so the server is tested directly. With the app running, in a second terminal (macOS / Linux / Git Bash):
   ```bash
   curl -i -X POST http://localhost:3000/api/expenses -H "Content-Type: application/json" -d '{"amount":"4.75","category":"Food","date":"2026-13-40"}'
   curl -i -X POST http://localhost:3000/api/expenses -H "Content-Type: application/json" -d '{"amount":"4.75","category":"Pets","date":"2026-11-25"}'
   ```
   Expected: `HTTP 400` with `{"errors":{"date":"Enter a real date in YYYY-MM-DD format."}}` and `{"errors":{"category":"Choose Food, Groceries, Transport, Bills, or Other."}}`.
3. November unchanged: 8 expenses, $419.45. Screenshot: `T4.png` (form error + terminal).

### T5 · Boundary: largest allowed amount
The limit is $10,000.00 per expense (`amount_cents <= 1000000` in the schema and the API).
1. Fresh data. Add `10000.01`, Other, 2027-01-10 → rejected with the amount message (one cent above the limit).
2. Add `10000.00`, Other, 2027-01-10, note `Boundary test` → **Saved $10000.00 (Other). Round-up saved: $0.00.** (exactly at the limit).
3. Dashboard, **January 2027**: spent **$10,000.00**, savings **$0.00**, cash out **$10,000.00**, remaining **-$9,500.00** in red, and the status says **Spending exceeds the monthly budget.**
4. Screenshot: `T5.png`.

### T6 · Edit an expense (Cristian)
1. Fresh data. Dashboard, **November 2026**.
2. On "Coffee and pastry" ($6.50) click **Edit**, change the amount to `7.25`, click **Save**.
3. Expected: **Expense updated.**, the row shows $7.25 and round-up $0.75. Cards: spent **$420.20**, savings **$4.80**, cash out **$425.00**, remaining **$79.80**.
4. Screenshot: `T6.png`.

Why: $419.45 − $6.50 + $7.25 = $420.20; round-up changes from $0.50 to $0.75, so $4.55 + $0.25 = $4.80.

### T7 · Empty month and missing record
1. Fresh data. Select **December 2026**. Expected: dashboard status **No expenses for 2026-12.**, cards $0.00 / remaining $500.00, list message **No expenses for 2026-12. Add one to see it here.**
2. Select November and click **Edit** on "Personal care", but do not save.
3. Open http://localhost:3000 in a second tab, select November and **Delete** "Personal care" (accept the confirmation).
4. Back in the first tab click **Save**. Expected: **Could not save: This expense no longer exists.**
5. Optional API check: `curl -i -X DELETE http://localhost:3000/api/expenses/9999` → `HTTP 404` `{"error":"Expense not found"}`.
6. Screenshot: `T7.png`.

### T8 · Persistence after restart (Dennis)
1. Fresh data. Add `4.75` Food on 2026-11-25 (as in T1).
2. On the dashboard set Monthly budget `600.00` and save.
3. Select November. Expected: 9 expenses, spent **$424.20**, savings **$4.80**, cash out **$429.00**, remaining **$175.80**. Screenshot: `T8-before.png`.
4. Stop the server with **Ctrl+C**, run `npm start` again, reload the page and select November.
5. Expected: exactly the same 9 expenses, the same four amounts, and the budget field shows **600.00**. Screenshot: `T8-after.png`.

Why it works: the data is stored in the SQLite file `data/app.db`; the seed only runs when that file does not exist yet.

## Automated API check (optional)

`npm test` starts the server on port 3456 with a separate test database (`data/test-app.db`) and checks GET by month, PUT and DELETE (`tests/expenses-api.test.js`, written by Cristian).
