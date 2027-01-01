#!/usr/bin/env node
/*
 * Runs the app's own Treasury rate code on rows worded and ordered as Treasury
 * publishes them. Found 2027-01-01: a correction Treasury added in February took
 * the place of the December 31 rate, and Guinea got Guinea-Bissau's CFA rate.
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '../src/scripts/modules/fbar.js'), 'utf8');
const utils = fs.readFileSync(path.join(__dirname, '../src/scripts/utils.js'), 'utf8');
const cut = (s, from, to) => {
  const a = s.indexOf(from), b = s.indexOf(to, a);
  assert(a > 0 && b > a, 'cannot find ' + from);
  return s.slice(a, b);
};
const row = (name, rate, record, effective) => ({ country_currency_desc: name, exchange_rate: String(rate), record_date: record, effective_date: effective || record });
const answer = (data) => async () => ({ ok: true, json: async () => ({ data }) });
const fbar = (fetch) => new Function('fetch', cut(src, '  const TREASURY_API =', '  // Refresh Treasury rates for a list') + '\nreturn { descToCurrency, fetchTreasuryYearEnd };')(fetch);
const current = (fetch) => new Function('fetch', 'TB', cut(utils, '  const TREASURY_RATES_API =', "  // A currency Treasury's latest quarter") + '\nreturn fetchCurrentTreasuryRates;')(fetch, { fbar: fbar(fetch) });

(async () => {
  const Y = '2025-12-31';
  const year = await fbar(answer([
    row('Japan-Yen', 156.56, Y), row('Zambia-New Kwacha', 22, Y), row('Zambia-New Kwacha', 18.15, Y, '2026-02-15'),
    row('Iran-Rial', 2, Y, '2026-01-15'), row('Iran-Rial', 1, Y),
    row('Guinea Bissau-Cfa Franc', 553.75, Y), row('Guinea-Franc', 8717, Y), row('Congo-Cfa Franc', 556.44, Y),
    row('Democratic Republic Of Congo-Congolese Franc', 2215, Y), row('El Salvador-Dollar', 1, Y), row('Zimbabwe-Gold', 25.071, Y),
  ])).fetchTreasuryYearEnd(2025);
  assert.deepStrictEqual(year, { JPY: 156.56, ZMW: 22, IRR: 1, XOF: 553.75, GNF: 8717, XAF: 556.44, CDF: 2215 });

  const Q = '2026-09-30';
  const now = await current(answer([
    row('Brazil-Real', 5.781, Q, '2026-12-15'), row('Brazil-Real', 5.205, Q), row('Japan-Yen', 157, Q),
    row('Norway-Krone', 10.3, Q), row('Guinea Bissau-Cfa Franc', 573.75, Q), row('Guinea-Franc', 8795, Q), row('Japan-Yen', 1, '2026-06-30'),
  ]))();
  assert.deepStrictEqual(now, { asOf: Q, rates: { USD: 1, BRL: 5.781, JPY: 157, NOK: 10.3, XOF: 573.75, GNF: 8795 } });
  console.log('Treasury rates: the December 31 rate for FBAR, the newest for Assets. All passed');
})().catch((e) => { console.error(e.message); process.exit(1); });
