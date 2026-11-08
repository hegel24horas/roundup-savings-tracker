// Expense list for the selected month, with inline edit and delete.
// After a successful edit or delete it dispatches `expenses-changed` on
// `document` so other features (e.g. the dashboard) can refresh.
(() => {
  const CATEGORIES = ['Food', 'Groceries', 'Transport', 'Bills', 'Other'];

  const monthInput = document.getElementById('expense-month');
  const status = document.getElementById('expense-status');
  const table = document.getElementById('expense-table');
  const rows = document.getElementById('expense-rows');
  const emptyState = document.getElementById('expense-empty');

  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  });
  const money = (cents) => currency.format(cents / 100);
  // 520 -> "5.20", the dollar string the API expects in request bodies.
  const centsToInput = (cents) =>
    `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;

  let expenses = [];
  let editingId = null;
  let activeRequest = null;

  function notifyChanged(action, id) {
    document.dispatchEvent(
      new CustomEvent('expenses-changed', { detail: { action, id } })
    );
  }

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    Object.assign(node, props);
    for (const child of children) node.append(child);
    return node;
  }

  function cell(text, className) {
    return el('td', { textContent: text, className: className || '' });
  }

  function viewRow(expense) {
    const editButton = el('button', {
      type: 'button',
      textContent: 'Edit',
      onclick: () => {
        editingId = expense.id;
        render();
      }
    });
    editButton.setAttribute('aria-label', `Edit expense from ${expense.expense_date}`);

    const deleteButton = el('button', {
      type: 'button',
      textContent: 'Delete',
      className: 'danger',
      onclick: () => deleteExpense(expense, deleteButton)
    });
    deleteButton.setAttribute('aria-label', `Delete expense from ${expense.expense_date}`);

    return el('tr', {}, [
      cell(expense.expense_date),
      cell(expense.category),
      cell(expense.note || ''),
      cell(money(expense.amount_cents), 'num'),
      cell(money(expense.roundup_cents), 'num'),
      el('td', { className: 'actions' }, [editButton, deleteButton])
    ]);
  }

  function editRow(expense) {
    const errorBox = el('p', { className: 'field-errors', role: 'alert' });

    const amount = el('input', {
      type: 'text',
      inputMode: 'decimal',
      value: centsToInput(expense.amount_cents),
      size: 8
    });
    amount.setAttribute('aria-label', 'Amount in dollars');

    const category = el('select', {}, CATEGORIES.map((name) =>
      el('option', { value: name, textContent: name, selected: name === expense.category })
    ));
    category.setAttribute('aria-label', 'Category');

    const date = el('input', { type: 'date', value: expense.expense_date, required: true });
    date.setAttribute('aria-label', 'Date');

    const note = el('input', { type: 'text', value: expense.note || '' });
    note.setAttribute('aria-label', 'Note');

    const save = el('button', { type: 'submit', textContent: 'Save' });
    const cancel = el('button', {
      type: 'button',
      textContent: 'Cancel',
      onclick: () => {
        editingId = null;
        render();
      }
    });

    const form = el('form', { className: 'edit-form' }, [
      el('label', {}, ['Date', date]),
      el('label', {}, ['Category', category]),
      el('label', {}, ['Amount ($)', amount]),
      el('label', { className: 'wide' }, ['Note', note]),
      el('div', { className: 'actions' }, [save, cancel]),
      errorBox
    ]);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      save.disabled = true;
      cancel.disabled = true;
      errorBox.textContent = '';

      try {
        const response = await fetch(`/api/expenses/${expense.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: amount.value.trim(),
            category: category.value,
            date: date.value,
            note: note.value
          })
        });

        if (response.status === 400) {
          const body = await response.json().catch(() => ({}));
          errorBox.textContent = Object.values(body.errors || {}).join(' ') ||
            'Please check the fields and try again.';
          return;
        }
        if (response.status === 404) {
          throw new Error('This expense no longer exists.');
        }
        if (!response.ok) {
          throw new Error(`Request failed (HTTP ${response.status}).`);
        }

        editingId = null;
        status.textContent = 'Expense updated.';
        notifyChanged('updated', expense.id);
      } catch (error) {
        errorBox.textContent = `Could not save: ${error.message}`;
      } finally {
        save.disabled = false;
        cancel.disabled = false;
      }
    });

    const td = el('td', { colSpan: 6 }, [form]);
    const tr = el('tr', { className: 'editing' }, [td]);
    // Focus the first field once the row is in the document.
    queueMicrotask(() => date.focus());
    return tr;
  }

  async function deleteExpense(expense, button) {
    const label = `${money(expense.amount_cents)} ${expense.category} on ${expense.expense_date}`;
    if (!window.confirm(`Delete ${label}?`)) return;

    button.disabled = true;
    try {
      const response = await fetch(`/api/expenses/${expense.id}`, { method: 'DELETE' });
      // 404 means it is already gone; treat it as deleted and refresh.
      if (!response.ok && response.status !== 404) {
        throw new Error(`Request failed (HTTP ${response.status}).`);
      }
      if (editingId === expense.id) editingId = null;
      status.textContent = 'Expense deleted.';
      notifyChanged('deleted', expense.id);
    } catch (error) {
      button.disabled = false;
      status.textContent = `Could not delete: ${error.message}`;
    }
  }

  function render() {
    rows.replaceChildren(...expenses.map((expense) =>
      expense.id === editingId ? editRow(expense) : viewRow(expense)
    ));
    const empty = expenses.length === 0;
    table.hidden = empty;
    emptyState.hidden = !empty;
  }

  async function loadExpenses() {
    if (activeRequest) activeRequest.abort();

    const month = monthInput.value;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      expenses = [];
      table.hidden = true;
      emptyState.hidden = true;
      status.textContent = 'Choose a valid month.';
      return;
    }

    const controller = new AbortController();
    activeRequest = controller;

    try {
      const response = await fetch(
        `/api/expenses?month=${encodeURIComponent(month)}`,
        { signal: controller.signal }
      );
      if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status}).`);
      }
      const data = await response.json();
      if (controller.signal.aborted) return;

      expenses = data;
      if (!expenses.some((expense) => expense.id === editingId)) editingId = null;
      emptyState.textContent = `No expenses for ${month}. Add one to see it here.`;
      render();
    } catch (error) {
      if (controller.signal.aborted) return;
      expenses = [];
      table.hidden = true;
      emptyState.hidden = true;
      status.textContent = `Could not load expenses: ${error.message}`;
    }
  }

  const now = new Date();
  monthInput.value =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  monthInput.addEventListener('change', () => {
    editingId = null;
    status.textContent = '';
    loadExpenses();
  });

  // Reload on our own edits/deletes and on adds from the expense form.
  document.addEventListener('expenses-changed', loadExpenses);

  loadExpenses();
})();
