// Monthly budget form on the dashboard (issue #8 frontend).
// GET /api/budget fills the field and PUT /api/budget saves it.
// The budget is one amount that applies to every month.
// After a successful save it dispatches `budget-changed` on `document`
// so the dashboard recalculates "Budget remaining".
(() => {
  const form = document.getElementById('budget-form');
  const input = document.getElementById('budget-amount');
  const status = document.getElementById('budget-status');
  const button = form.querySelector('button[type="submit"]');

  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  });

  // 50000 -> "500.00", the dollar string the API expects.
  const centsToInput = (cents) =>
    `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;

  function setStatus(text, kind) {
    status.textContent = text;
    status.className = kind ? `budget-status ${kind}` : 'budget-status';
  }

  async function loadBudget() {
    try {
      const response = await fetch('/api/budget');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      input.value = centsToInput(data.monthly_budget_cents);
    } catch (error) {
      setStatus(`Could not load the budget (${error.message}).`, 'error');
    }
  }

  async function saveBudget(event) {
    event.preventDefault();
    button.disabled = true;
    input.removeAttribute('aria-invalid');
    setStatus('Saving...');

    try {
      const response = await fetch('/api/budget', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: input.value.trim() })
      });

      if (response.status === 400) {
        const body = await response.json().catch(() => ({}));
        input.setAttribute('aria-invalid', 'true');
        setStatus(
          Object.values(body.errors || {}).join(' ') || 'Please enter a valid budget.',
          'error'
        );
        input.focus();
        return;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      input.value = centsToInput(data.monthly_budget_cents);
      setStatus(`Budget saved: ${currency.format(data.monthly_budget_cents / 100)} per month.`, 'success');

      document.dispatchEvent(new CustomEvent('budget-changed', { detail: data }));
    } catch (error) {
      setStatus(`Could not save the budget (${error.message}). Is the server running?`, 'error');
    } finally {
      button.disabled = false;
    }
  }

  form.addEventListener('submit', saveBudget);
  loadBudget();
})();
