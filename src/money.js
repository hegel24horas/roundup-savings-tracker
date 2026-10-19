// Money helpers shared by the whole backend.
// Rule: money is always integer cents. Never multiply floats by 100.

// "4.75" -> 475, "28" -> 2800. Returns null if the text is not a valid
// positive amount with at most two decimals.
function parseAmountToCents(input) {
  if (typeof input === 'number') input = String(input);
  if (typeof input !== 'string') return null;
  const text = input.trim();
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return null;
  const dollars = Number(match[1]);
  const cents = Number((match[2] || '').padEnd(2, '0'));
  const total = dollars * 100 + cents;
  return total > 0 ? total : null;
}

// Round-up to the next whole dollar. Exact dollars round up by 0.
// 475 -> 25, 1247 -> 53, 2800 -> 0
function roundupCents(amountCents) {
  return (100 - (amountCents % 100)) % 100;
}

module.exports = { parseAmountToCents, roundupCents };
