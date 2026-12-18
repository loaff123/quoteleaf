#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const {calculate} = require('./src/quote.js');

try {
  const [file, flag, ...extra] = process.argv.slice(2);
  if (!file || (flag && flag !== '--private') || extra.length) {
    throw new Error('Usage: node cli.js quote.json [--private]');
  }
  const values = calculate(JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')));
  const {subtotal, discount, net, tax, total, costs, profit, margin} = values;
  const result = {currency:'AUD', unit:'cents', subtotal, discount, net, tax, total};
  if (flag) Object.assign(result, {costs, profit, marginRatio:margin});
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error('Quoteleaf:', error.message);
  process.exitCode = 1;
}
