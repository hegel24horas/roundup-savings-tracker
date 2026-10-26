// GET /api/summary?month=YYYY-MM
// Monthly totals for the dashboard, always calculated from the stored
// expenses so they can never get out of sync after an edit or delete.
// Owner: Hegel. Reviewer: Dennis.
const express = require('express');
const { db } = require('../db');

const router = express.Router();

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function currentMonth() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

// The round-up is calculated in SQL with the same rule as roundupCents()
// in src/money.js: (100 - amount_cents % 100) % 100
const monthTotals = db.prepare(`
  SELECT
    COUNT(*)                                          AS expense_count,
    COALESCE(SUM(amount_cents), 0)                    AS spent_cents,
    COALESCE(SUM((100 - amount_cents % 100) % 100), 0) AS savings_cents
  FROM expenses
  WHERE strftime('%Y-%m', expense_date) = ?
`);

const readBudget = db.prepare('SELECT monthly_budget_cents FROM settings WHERE id = 1');

router.get('/', (req, res) => {
  const month = req.query.month === undefined ? currentMonth() : req.query.month;

  if (typeof month !== 'string' || !MONTH_PATTERN.test(month)) {
    return res.status(400).json({
      errors: { month: 'Use the format YYYY-MM, for example 2026-10.' }
    });
  }

  const totals = monthTotals.get(month);
  const budgetCents = readBudget.get().monthly_budget_cents;
  const remainingCents = budgetCents - totals.spent_cents;

  // The budget is compared against real spending, not the rounded amount:
  // the round-up is savings, not spending.
  return res.json({
    month,
    expense_count: totals.expense_count,
    spent_cents: totals.spent_cents,
    savings_cents: totals.savings_cents,
    cash_out_cents: totals.spent_cents + totals.savings_cents,
    budget_cents: budgetCents,
    remaining_cents: remainingCents,
    over_budget: remainingCents < 0
  });
});

module.exports = router;
