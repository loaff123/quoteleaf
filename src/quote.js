// The browser and CLI share this pure calculation and validation boundary.
(function () {
  'use strict';
  const units = ['hr', 'day', 'each', 'load', 'job', 'm', 'm²', 'm³', 'kg', 'bag'];
  const limits = {business:60, tagline:80, contact:120, number:32, client:80, site:160, notes:1000, label:100};
  function requireField(ok, field) {
    if (!ok) throw new Error(field);
  }
  // Parse decimal text directly. All amounts returned by calculate() are in cents.
  function hundredths(value, field, max) {
    requireField(typeof value === 'string' && /^(?:\d{1,8}(?:\.\d{0,2})?|\.\d{1,2})$/.test(value), field);
    const [whole, fraction = ''] = value.split('.');
    const n = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    requireField(n <= max, field);
    return n;
  }
  // Inputs are non-negative. Round halfway values up, independently per line.
  function roundProduct(a, b, divisor) {
    const d = BigInt(divisor);
    return Number((BigInt(a) * BigInt(b) + d / 2n) / d);
  }
  function validDate(value) {
    if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  function calculate(q) {
    requireField(q?.version === 1 && typeof q.useTax === 'boolean', 'version');
    for (const [field, size] of Object.entries(limits)) {
      if (field === 'label') continue;
      requireField(typeof q[field] === 'string' && q[field].length <= size, field);
      if (['business','client','number'].includes(field)) requireField(q[field].trim(), field);
    }
    requireField(validDate(q.issued), 'issued');
    requireField(validDate(q.valid) && q.valid >= q.issued, 'valid');
    requireField(Array.isArray(q.items) && q.items.length >= 1 && q.items.length <= 50, 'items');
    const discRate = hundredths(q.discount, 'discount', 10000);
    const taxRate = hundredths(q.tax, 'tax', 10000);
    const lines = q.items.map((row, i) => {
      const key = 'items.' + i + '.';
      requireField(typeof row?.label === 'string' && row.label.trim() && row.label.length <= limits.label, key+'label');
      requireField(units.includes(row.unit), key+'unit');
      const qty = hundredths(row.qty, key+'qty', 999999);
      requireField(qty > 0, key+'qty');
      const rate = hundredths(row.rate, key+'rate', 99999999);
      const cost = hundredths(row.cost, key+'cost', 99999999);
      return {rate, amount:roundProduct(qty, rate, 100), cost:roundProduct(qty, cost, 100)};
    });
    const subtotal = lines.reduce((a,r) => a+r.amount, 0);
    const costs = lines.reduce((a,r) => a+r.cost, 0);
    const discount = roundProduct(subtotal, discRate, 10000);
    const net = subtotal - discount;
    const tax = q.useTax ? roundProduct(net, taxRate, 10000) : 0;
    const profit = net - costs;
    return {lines, subtotal, discount, net, tax, total:net+tax, costs, profit, margin:net ? profit/net : null};
  }
  const api = {calculate, units, limits};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.Quoteleaf = api;
})();
