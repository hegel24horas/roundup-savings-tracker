-- Fictional sample data for development and the demo.
-- Owner: Gena. Reviewer: Hegel.
--
-- TODO (Gena): replace these 3 starter rows with about 15 to 20 realistic
-- fictional expenses across October and November 2026, covering every
-- category. Rules:
--   * amount_cents is an integer: $4.75 is 475, $28.00 is 2800
--   * category must be one of: Food, Groceries, Transport, Bills, Other
--   * expense_date format is YYYY-MM-DD
--   * include at least one exact-dollar amount (round-up should be $0.00)
--
-- The 3 rows below match the example in our proposal:
-- spent $45.22, round-up savings $0.78, budget remaining $454.78.

DELETE FROM expenses;

INSERT INTO expenses (amount_cents, category, expense_date, note) VALUES
  (1247, 'Groceries', '2026-10-05', 'Weekly groceries'),
  (475,  'Food',      '2026-10-06', 'Coffee'),
  (2800, 'Transport', '2026-10-07', 'Gas');

UPDATE settings SET monthly_budget_cents = 50000 WHERE id = 1;
