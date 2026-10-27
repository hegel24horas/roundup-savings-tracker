// GET /api/budget  and  PUT /api/budget  { "amount": "500.00" }
// One overall monthly budget, stored in the single-row settings table.
// Owner: Hegel. Reviewer: Dennis.
const express = require('express');
const { db } = require('../db');
const { parseAmountToCents } = require('../money');

const router = express.Router();

const MAX_BUDGET_CENTS = 100000000; // $1,000,000.00

const readBudget = db.prepare('SELECT monthly_budget_cents FROM settings WHERE id = 1');
const writeBudget = db.prepare('UPDATE settings SET monthly_budget_cents = ? WHERE id = 1');

// A budget can be $0 (unlike an expense), so accept "0" and "0.00" here.
function parseBudgetToCents(input) {
  if (typeof input === 'number') input = String(input);
  if (typeof input === 'string' && /^0+(\.0{1,2})?$/.test(input.trim())) return 0;
  return parseAmountToCents(input);
}

router.get('/', (req, res) => {
  res.json(readBudget.get());
});

router.put('/', (req, res) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      errors: { body: 'Send the budget as a JSON object, for example { "amount": "500.00" }.' }
    });
  }

  const cents = parseBudgetToCents(body.amount);

  if (cents === null || cents > MAX_BUDGET_CENTS) {
    return res.status(400).json({
      errors: { amount: 'Enter a budget from $0.00 to $1,000,000.00 with at most two decimal places.' }
    });
  }

  writeBudget.run(cents);
  return res.json(readBudget.get());
});

module.exports = router;
