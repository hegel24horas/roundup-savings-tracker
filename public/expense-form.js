// Add Expense form logic (issue #7), used by add-expense.html.
// Page design (HTML + CSS): Gena. Saving logic: Hegel.
// Live round-up preview and per-field errors: Gena (see the TODOs below).
//
// After a successful save it dispatches `expenses-changed` on `document`,
// the same event the dashboard (#15) and the expense list (#17) listen to.

const form = document.getElementById('expense-form');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const noteInput = document.getElementById('note');
const preview = document.getElementById('roundup-preview');
const statusBox = document.getElementById('form-status');
const submitButton = form.querySelector('button[type="submit"]');

// Each field has a matching error <p>: amount-error, category-error, ...
const FIELDS = { amount: amountInput, category: categoryInput, date: dateInput, note: noteInput };

function todayISO() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${mm}-${dd}`;
}

// 475 -> "$4.75" (integer math, no float rounding problems)
function formatCents(cents) {
  return `$${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
}

function setStatus(text, kind) {
  statusBox.textContent = text;
  if (kind) statusBox.dataset.kind = kind;
  else delete statusBox.dataset.kind;
}

// ---------- TODO (Gena): live round-up preview ----------
// Runs every time the amount changes. Update `preview` to show the round-up
// the user will save:
//   "4.75"  -> "Round-up: $0.25"
//   "28.00" -> "Round-up: $0.00"
//   "" or "abc" -> "Round-up: $0.00" and preview.dataset.state = 'empty'
// Tips:
//   - Work in cents: "4.75" -> 475 (careful, do not do 4.75 * 100).
//   - Same rule as the server: roundup = (100 - cents % 100) % 100
//   - formatCents(25) already returns "$0.25".
function updateRoundupPreview() {
  preview.textContent = 'Round-up: $0.00';
  preview.dataset.state = 'empty';
}

// ---------- TODO (Gena): show each error under its field ----------
// `errors` is what the API returns with a 400, for example:
//   { amount: "Enter an amount from $0.01 ...", date: "Enter a real date ..." }
// For each key, put the message in its <p id="KEY-error"> and set
// aria-invalid="true" on the input (your CSS already turns its border red).
// clearFieldErrors() below already resets everything before each submit.
function showFieldErrors(errors) {
  // Temporary: one general message until per-field errors are in place.
  setStatus(Object.values(errors).join(' '), 'error');
}

function clearFieldErrors() {
  for (const [name, input] of Object.entries(FIELDS)) {
    const errorBox = document.getElementById(`${name}-error`);
    if (errorBox) errorBox.textContent = '';
    input.removeAttribute('aria-invalid');
  }
}

// ---------- Save the expense: POST /api/expenses ----------
async function saveExpense(event) {
  event.preventDefault();
  clearFieldErrors();
  setStatus('Saving...');
  submitButton.disabled = true;

  const payload = {
    amount: amountInput.value.trim(),
    category: categoryInput.value,
    date: dateInput.value,
    note: noteInput.value.trim() || null
  };

  try {
    const response = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (response.status === 400) {
      const body = await response.json().catch(() => ({}));
      setStatus('');
      showFieldErrors(body.errors || { amount: 'Please check the form and try again.' });
      return;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const saved = await response.json();
    setStatus(
      `Saved ${formatCents(saved.amount_cents)} (${saved.category}). ` +
      `Round-up saved: ${formatCents(saved.roundup_cents)}.`,
      'success'
    );

    // Keep category and date so several expenses can be entered quickly.
    amountInput.value = '';
    noteInput.value = '';
    updateRoundupPreview();
    amountInput.focus();

    document.dispatchEvent(new CustomEvent('expenses-changed', {
      detail: { action: 'created', id: saved.id }
    }));
  } catch (error) {
    setStatus(`Could not save the expense (${error.message}). Is the server running?`, 'error');
  } finally {
    submitButton.disabled = false;
  }
}

dateInput.value = todayISO();
amountInput.addEventListener('input', updateRoundupPreview);
form.addEventListener('submit', saveExpense);
updateRoundupPreview();
