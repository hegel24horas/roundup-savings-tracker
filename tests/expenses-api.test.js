const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const repoRoot = path.join(__dirname, '..');
const dbPath = path.join(repoRoot, 'data', 'test-app.db');

if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

async function waitForServer(port) {
  const start = Date.now();
  while (Date.now() - start < 10000) {
    try {
      const res = await fetch(`http://localhost:${port}/api/health`);
      if (res.ok) return;
    } catch {
      // Server not ready yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Server did not start on port ${port}`);
}

(async () => {
  const port = 3456;
  const server = spawn(process.execPath, ['src/server.js'], {
    cwd: repoRoot,
    env: {
      ...process.env,
      PORT: String(port),
      DB_FILE: dbPath,
    },
    stdio: 'inherit',
  });

  try {
    await waitForServer(port);

    const monthRes = await fetch(`http://localhost:${port}/api/expenses?month=2026-11`);
    assert.equal(monthRes.status, 200, 'GET /api/expenses should return 200');
    const monthExpenses = await monthRes.json();
    assert.ok(Array.isArray(monthExpenses), 'Response should be an array');
    assert.ok(monthExpenses.length > 0, 'November expenses should be returned');
    assert.ok(
      monthExpenses.every((expense) => expense.expense_date.startsWith('2026-11')),
      'Expense list should be filtered to the requested month'
    );

    const targetId = monthExpenses[0].id;
    const updateRes = await fetch(`http://localhost:${port}/api/expenses/${targetId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: '5.00', category: 'Food', date: '2026-11-03', note: 'Updated' }),
    });

    assert.equal(updateRes.status, 200, 'PUT should update the expense');
    const updatedExpense = await updateRes.json();
    assert.equal(updatedExpense.amount_cents, 500, 'Updated amount should be stored in cents');
    assert.equal(updatedExpense.category, 'Food', 'Updated category should be returned');

    const deleteRes = await fetch(`http://localhost:${port}/api/expenses/${targetId}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 204, 'DELETE should return 204 when successful');

    const missingAfterDelete = await fetch(`http://localhost:${port}/api/expenses/${targetId}`);
    assert.equal(missingAfterDelete.status, 404, 'Deleted expense should return 404');

    const missingRoute = await fetch(`http://localhost:${port}/api/not-a-real-route`);
    assert.equal(missingRoute.status, 404, 'Unknown API route should return 404');

    console.log('All expense API tests passed');
  } finally {
    server.kill('SIGTERM');
  }
})();
