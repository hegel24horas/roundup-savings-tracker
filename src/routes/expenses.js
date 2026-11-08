const express = require('express');
const { db } = require('../db');
const { parseAmountToCents, roundupCents } = require('../money');

const router = express.Router();
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const categories = new Set([
  'Food',
  'Groceries',
  'Transport',
  'Bills',
  'Other'
]);

function serializeExpense(expense) {
  return {
    ...expense,
    roundup_cents: roundupCents(expense.amount_cents)
  };
}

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

const updateExpense = db.prepare(`
  UPDATE expenses
  SET amount_cents = ?, category = ?, expense_date = ?, note = ?
  WHERE id = ?
`);

const deleteExpense = db.prepare(`
  DELETE FROM expenses
  WHERE id = ?
`);

const findExpense = db.prepare(`
  SELECT id, amount_cents, category, expense_date, note
  FROM expenses
  WHERE id = ?
`);

const listExpenses = db.prepare(`
  SELECT id, amount_cents, category, expense_date, note
  FROM expenses
  WHERE (? IS NULL OR strftime('%Y-%m', expense_date) = ?)
  ORDER BY expense_date DESC, id DESC
`);

function validateExpenseFields(body, currentExpense = {}) {
  const errors = {};
  const categoryValue = body.category ?? currentExpense.category;
  const dateValue = body.date ?? currentExpense.expense_date;
  const noteValue = body.note ?? currentExpense.note;

  // Only parse when the client sent an amount; the stored value is already
  // in cents and must not be re-read as dollars.
  const amountCents = body.amount === undefined
    ? currentExpense.amount_cents
    : parseAmountToCents(body.amount);
  if (amountCents == null || amountCents > 1000000) {
    errors.amount =
      'Enter an amount from $0.01 to $10,000.00 with at most two decimal places.';
  }

  if (!categories.has(categoryValue)) {
    errors.category =
      'Choose Food, Groceries, Transport, Bills, or Other.';
  }

  if (!isValidDate(dateValue)) {
    errors.date = 'Enter a real date in YYYY-MM-DD format.';
  }

  if (noteValue !== undefined && noteValue !== null && typeof noteValue !== 'string') {
    errors.note = 'Note must be text.';
  }

  return {
    errors,
    amountCents,
    categoryValue,
    dateValue,
    noteValue
  };
}

router.get('/', (req, res) => {
  const month = req.query.month;

  if (month !== undefined && (Array.isArray(month) || typeof month !== 'string' || !MONTH_PATTERN.test(month))) {
    return res.status(400).json({
      errors: { month: 'Use the format YYYY-MM, for example 2026-10.' }
    });
  }

  const rows = month === undefined
    ? db.prepare('SELECT id, amount_cents, category, expense_date, note FROM expenses ORDER BY expense_date DESC, id DESC').all()
    : listExpenses.all(month, month);

  return res.json(rows.map(serializeExpense));
});

router.post('/', (req, res) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      errors: { body: 'Send an expense as a JSON object.' }
    });
  }

  const { errors, amountCents, categoryValue, dateValue, noteValue } = validateExpenseFields(body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const note = typeof noteValue === 'string' ? noteValue.trim() : null;

  const result = insertExpense.run(
    amountCents,
    categoryValue,
    dateValue,
    note
  );

  const expense = findExpense.get(result.lastInsertRowid);

  return res.status(201).json(serializeExpense(expense));
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const currentExpense = findExpense.get(id);

  if (!Number.isInteger(id) || id <= 0 || !currentExpense) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      errors: { body: 'Send an expense as a JSON object.' }
    });
  }

  const { errors, amountCents, categoryValue, dateValue, noteValue } = validateExpenseFields(body, currentExpense);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const note = noteValue === undefined ? currentExpense.note : (typeof noteValue === 'string' ? noteValue.trim() : null);

  updateExpense.run(
    amountCents,
    categoryValue,
    dateValue,
    note,
    id
  );

  const updatedExpense = findExpense.get(id);
  return res.json(serializeExpense(updatedExpense));
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  const existingExpense = findExpense.get(id);
  if (!existingExpense) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  deleteExpense.run(id);
  return res.status(204).end();
});

module.exports = router;