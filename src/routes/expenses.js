const express = require('express');
const { db } = require('../db');
const { parseAmountToCents, roundupCents } = require('../money');

const router = express.Router();

const categories = new Set([
  'Food',
  'Groceries',
  'Transport',
  'Bills',
  'Other'
]);

// Check both the format and whether the calendar date exists.
function isValidDate(value) {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  if (value.startsWith('0000')) return false;

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

const insertExpense = db.prepare(`
  INSERT INTO expenses (amount_cents, category, expense_date, note)
  VALUES (?, ?, ?, ?)
`);

const findExpense = db.prepare(`
  SELECT id, amount_cents, category, expense_date, note
  FROM expenses
  WHERE id = ?
`);

router.post('/', (req, res) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      errors: { body: 'Send an expense as a JSON object.' }
    });
  }

  const errors = {};
  const amountCents = parseAmountToCents(body.amount);

  if (amountCents === null || amountCents > 1000000) {
    errors.amount =
      'Enter an amount from $0.01 to $10,000.00 with at most two decimal places.';
  }

  if (!categories.has(body.category)) {
    errors.category =
      'Choose Food, Groceries, Transport, Bills, or Other.';
  }

  if (!isValidDate(body.date)) {
    errors.date = 'Enter a real date in YYYY-MM-DD format.';
  }

  if (
    body.note !== undefined &&
    body.note !== null &&
    typeof body.note !== 'string'
  ) {
    errors.note = 'Note must be text.';
  }

  // Validate everything before writing to the database.
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const note =
    typeof body.note === 'string' ? body.note.trim() : null;

  const result = insertExpense.run(
    amountCents,
    body.category,
    body.date,
    note
  );

  const expense = findExpense.get(result.lastInsertRowid);

  return res.status(201).json({
    ...expense,
    roundup_cents: roundupCents(expense.amount_cents)
  });
});

module.exports = router;