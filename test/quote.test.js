'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { calculate } = require('../src/quote.js');
const sample = require('../examples/garden.json');

test('offline sample matches the CLI input', () => {
  require('../src/sample.js');
  assert.deepEqual(globalThis.sampleQuote, sample);
});
test('courtyard job totals in cents, including the half-cent tax adjustment', () => {
  const r = calculate(sample);
  assert.deepEqual(r.lines.map(x => x.amount), [25500,19500,18000,9500]);
  assert.deepEqual([r.subtotal,r.discount,r.net,r.tax,r.total],[72500,3625,68875,6888,75763]);
  assert.deepEqual([r.costs,r.profit,r.margin],[39700,29175,29175/68875]);
});
test('half cents round up separately on each line, for both prices and costs', () => {
  const item = {label:'A',unit:'hr',qty:'0.50',rate:'0.01',cost:'.03'};
  const r = calculate({...sample,items:[item,item],discount:'0',useTax:false});
  assert.deepEqual([r.total,r.costs,r.profit,r.margin],[2,4,-2,-1]);
});
test('tax can be switched off without affecting gross profit', () => {
  const r=calculate({...sample,useTax:false});
  assert.deepEqual([r.total,r.tax,r.profit],[68875,0,29175]);
});
test('a full discount keeps the loss but leaves margin undefined', () => {
  const r=calculate({...sample,discount:'100'});
  assert.deepEqual([r.total,r.tax,r.profit,r.margin],[0,0,-39700,null]);
});
test('decimal percentages apply to the full quote and then to net', () => {
  const r=calculate({...sample,discount:'12.25',tax:'7.75'});
  assert.deepEqual([r.discount,r.net,r.tax,r.total],[8881,63619,4930,68549]);
});
test('upper bounds keep totals exact even with a large intermediate product', () => {
  const row={label:'A',unit:'hr',qty:'9999.99',rate:'999999.99',cost:'0'};
  const r=calculate({...sample,items:Array(50).fill(row),discount:'0',tax:'100'});
  assert.equal(r.total,99999899000000);
  assert.ok(Number.isSafeInteger(r.total));
});
test('reject invalid quotes, dates, mixed numeric inputs and rates', () => {
  for (const change of [{version:2},{useTax:'true'},{items:[]},{items:Array(51).fill(sample.items[0])},
    {client:' '},{issued:'2027-02-29'},{valid:'2027-01-01'},{discount:'-1'},{tax:'100.01'},{tax:5}]) {
    assert.throws(()=>calculate({...sample,...change}));
  }
  for (const change of [{qty:'0'},{qty:'10000'},{rate:'1.004'},{rate:'1e3'},{cost:'-2'},{cost:''},{unit:'unknown'}]) {
    assert.throws(()=>calculate({...sample,items:[{...sample.items[0],...change}]}),/items\.0/);
  }
});
test('CLI returns quote totals by default and private estimates only on request', () => {
  const run=(...args)=>JSON.parse(execFileSync(process.execPath,['cli.js','examples/garden.json',...args],{cwd:path.resolve(__dirname,'..')}));
  const normal=run();
  assert.equal(normal.total,75763);
  for (const key of ['costs','profit','marginRatio']) assert.ok(!(key in normal));
  assert.equal(run('--private').profit,29175);
});
