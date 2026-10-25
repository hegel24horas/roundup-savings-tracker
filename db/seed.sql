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
(475, 'Food', '2026-10-06', 'Coffee'),
(2800, 'Transport', '2026-10-07', 'Gas'),
(6850, 'Groceries', '2026-10-10', 'Supermarket shopping'),
(1250, 'Food', '2026-10-11', 'Lunch'),
(4500, 'Transport', '2026-10-12', 'Gas refill'),
(8900, 'Bills', '2026-10-15', 'Electric bill'),
(1299, 'Other', '2026-10-17', 'Household supplies'),
(2200, 'Food', '2026-10-19', 'Dinner'),
(3500, 'Transport', '2026-10-22', 'Car maintenance'),
(5200, 'Groceries', '2026-10-25', 'Weekly groceries'),
(0, 'Other', '2026-10-28', 'Free community event'),
(650, 'Food', '2026-11-02', 'Coffee and pastry'),
(7450, 'Groceries', '2026-11-05', 'Monthly grocery shopping'),
(3800, 'Transport', '2026-11-08', 'Gas refill'),
(12500, 'Bills', '2026-11-10', 'Internet and phone'),
(1850, 'Food', '2026-11-12', 'Lunch with friends'),
(2750, 'Other', '2026-11-15', 'Personal care'),
(9600, 'Groceries', '2026-11-20', 'Weekly groceries'),
(3200, 'Transport', '2026-11-24', 'Rideshare and transit');



UPDATE settings SET monthly_budget_cents = 50000 WHERE id = 1;
