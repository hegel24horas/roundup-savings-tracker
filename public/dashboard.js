(() => {
  const monthInput = document.getElementById('month');
  const status = document.getElementById('dashboard-status');

  const cards = {
    spent_cents: document.getElementById('dashboard-spent'),
    savings_cents: document.getElementById('dashboard-savings'),
    cash_out_cents: document.getElementById('dashboard-cash-out'),
    remaining_cents: document.getElementById('dashboard-remaining')
  };

  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  });

  let activeRequest = null;

  function clearCards() {
    Object.values(cards).forEach((card) => {
      card.textContent = '—';
    });
    cards.remaining_cents.classList.remove('over-budget');
  }

  async function loadDashboard() {
    // Cancel an older request when the selected month changes.
    if (activeRequest) activeRequest.abort();

    clearCards();

    const month = monthInput.value;

    if (!monthInput.validity.valid ||
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      status.textContent = 'Choose a valid month.';
      return;
    }

    const controller = new AbortController();
    activeRequest = controller;
    status.textContent = 'Loading dashboard...';

    try {
      const response = await fetch(
        `/api/summary?month=${encodeURIComponent(month)}`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status}).`);
      }

      const summary = await response.json();

      if (controller.signal.aborted) return;

      for (const field of Object.keys(cards)) {
        if (!Number.isSafeInteger(summary[field])) {
          throw new Error('The server returned invalid summary amounts.');
        }
      }

      for (const [field, card] of Object.entries(cards)) {
        card.textContent = currency.format(summary[field] / 100);
      }

      cards.remaining_cents.classList.toggle(
        'over-budget',
        summary.remaining_cents < 0
      );

      status.textContent = summary.expense_count === 0
        ? `No expenses for ${month}.`
        : `Showing totals for ${month}.`;

      if (summary.remaining_cents < 0) {
        status.textContent += ' Spending exceeds the monthly budget.';
      }
    } catch (error) {
      if (controller.signal.aborted) return;

      clearCards();
      status.textContent = `Could not load dashboard: ${error.message}`;
    }
  }

  // Use the computer's local month.
  const now = new Date();
  monthInput.value =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  monthInput.addEventListener('change', loadDashboard);

  // Other features can request a refresh after saving or deleting an expense.
  document.addEventListener('expenses-changed', loadDashboard);
  document.addEventListener('budget-changed', loadDashboard);

  loadDashboard();
})();
