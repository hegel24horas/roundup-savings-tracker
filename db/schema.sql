-- Round-Up Savings Expense Tracker: database schema
-- All money is stored as INTEGER cents. Never store floats for money.
-- Owner: Hegel. Reviewer: Dennis.

CREATE TABLE IF NOT EXISTS expenses (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  amount_cents  INTEGER NOT NULL CHECK (amount_cents > 0 AND amount_cents <= 1000000),
  category      TEXT    NOT NULL CHECK (category IN ('Food', 'Groceries', 'Transport', 'Bills', 'Other')),
  expense_date  TEXT    NOT NULL CHECK (expense_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  note          TEXT,
  boost_cents   INTEGER NOT NULL DEFAULT 0 CHECK (boost_cents >= 0), -- optional Round-Up Boost, stored per expense
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses (expense_date);

-- Single-row settings table (id is always 1).
CREATE TABLE IF NOT EXISTS settings (
  id                    INTEGER PRIMARY KEY CHECK (id = 1),
  monthly_budget_cents  INTEGER NOT NULL DEFAULT 0 CHECK (monthly_budget_cents >= 0),
  boost_cents           INTEGER NOT NULL DEFAULT 0 CHECK (boost_cents >= 0) -- optional Round-Up Boost; 0 = off
);

INSERT OR IGNORE INTO settings (id, monthly_budget_cents, boost_cents) VALUES (1, 0, 0);

-- Note: the round-up is NOT stored. It is always calculated:
--   roundup_cents = (100 - amount_cents % 100) % 100
-- so totals can never get out of sync after an edit or delete.
