// Express server: entry point of the app (npm start).
// Owner: Hegel. Reviewer: Dennis.
//
// Each teammate adds their endpoints in their own file under src/routes/
// and registers it below. That way nobody edits the same lines and we avoid
// merge conflicts. The JSON request/response formats are in the README.
const express = require('express');
const path = require('path');
const { db } = require('./db');
const { roundupCents } = require('./money');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check: proves browser -> API -> SQLite works end to end.
app.get('/api/health', (req, res) => {
  const row = db.prepare('SELECT COUNT(*) AS expenses FROM expenses').get();
  res.json({ status: 'ok', expenses: row.expenses });
});

// Temporary read-only list so the frontend can start today.
// Cristian will replace this with the full GET/PUT/DELETE routes.
app.get('/api/expenses', (req, res) => {
  const rows = db
    .prepare('SELECT id, amount_cents, category, expense_date, note FROM expenses ORDER BY expense_date DESC, id DESC')
    .all();
  res.json(rows.map((r) => ({ ...r, roundup_cents: roundupCents(r.amount_cents) })));
});

// Routes added by each owner (uncomment as they are built):
app.use('/api/expenses', require('./routes/expenses'));
// (POST) + Cristian (PUT/DELETE)
// app.use('/api/summary', require('./routes/summary'));     // Hegel
// app.use('/api/budget', require('./routes/budget'));       // Hegel

// Unknown API routes return JSON 404, not an HTML page.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Last-resort error handler: never crash, always answer JSON.
app.use((err, req, res, next) => {
  // Broken JSON in the request body is the client's mistake: answer 400.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ errors: { body: 'The request body is not valid JSON.' } });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ errors: { body: 'The request body is too large.' } });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

app.listen(PORT, () => {
  console.log(`Round-Up Savings Tracker running at http://localhost:${PORT}`);
});
