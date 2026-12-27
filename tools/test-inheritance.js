#!/usr/bin/env node
/*
 * Japan's inheritance tax, the Furusato limit and the yearly figures.
 * Runs the REAL rule files, and estate.js / resident.js against a small state.
 *
 * Usage: node tools/test-inheritance.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
let pass = 0, fail = 0;
function check(label, ok, got) {
  if (ok) { pass++; console.log('  ✓', label); }
  else { fail++; console.log('  ✗', label, got === undefined ? '' : '— got ' + JSON.stringify(got)); }
}
function load(state, now) {
  const get = (k) => k.split('.').reduce((o, p) => (o == null ? undefined : o[p]), state || {});
  const sb = { console, navigator: { language: 'en' }, document: { addEventListener() {}, documentElement: {} },
    localStorage: { getItem: () => null, setItem() {} } };
  if (now) sb.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return +new Date(now); } };
  sb.window = sb; sb.globalThis = sb; sb.addEventListener = () => {};
  const iso = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  sb.TB = { state: { get, set() {}, subscribe() {} }, i18n: { t: (k) => k, extend() {}, getLang: () => 'en' }, modules: {},
    utils: { localIsoDate: iso, daysUntil: () => 5, isPastDeadline: () => false },
    assets: { toUsd: (v, c) => (c === 'JPY' ? v / 100 : v), getActiveAccounts: () => (state && state.accounts) || [] } };
  vm.createContext(sb);
  for (const f of ['constants', 'tax-rules', 'inheritance-rules', 'furusato-rules', 'modules/resident', 'modules/estate']) vm.runInContext(read('scripts/' + f + '.js'), sb);
  return sb.TB;
}
const I = load().inheritance;
const M = 1e6;
const kids = (n, all) => Array.from({ length: n }, () => ({ share: 0.5 / n, role: 'child', all }));
const spouse = (all) => ({ share: 0.5, role: 'spouse', all });
const run = (o) => I.compute(Object.assign({ year: 2026, jp: 0 }, o));

console.log('\nHow much:');
let r = run({ total: 248 * M, heirs: [spouse(true), ...kids(2, true)] });
check('¥248M, spouse and two children: ¥39M in all, ¥19.5M owed', r.total_tax === 39 * M && r.owed === 19.5 * M, r);
check('each child owes ¥9.75M, the spouse nothing', r.heirs[0].after_credit === 0 && r.heirs[1].after_credit === 9.75 * M);
r = run({ total: 48 * M, heirs: [spouse(true), ...kids(2, true)] });
check('at the basic exclusion there is no tax', r.owed === 0 && r.net === 0);
r = run({ total: 1000 * M, heirs: [spouse(true), ...kids(1, true)] });
check('¥1 billion: the spouse’s half is still free', r.heirs[0].after_credit === 0 && r.heirs[1].after_credit > 0);
r = run({ total: 100 * M, heirs: [{ share: 1, role: 'sibling', all: true }] });
check('a brother or sister pays 20% more', Math.abs(r.owed - (64 * M * 0.3 - 7 * M) * 1.2) < 1, r.owed);
r = run({ total: 200 * M, jp: 20 * M, heirs: kids(2, false).map((h) => ({ ...h, share: 0.5 })) });
check('children abroad count only property in Japan', r.property === 20 * M && r.owed === 0, r);
r = run({ total: 200 * M, jp: 20 * M, heirs: [{ share: 0.5, role: 'child', all: true }, { share: 0.5, role: 'child', all: false }] });
check('one child in Japan: their half of everything, plus half the Japan property', r.property === 110 * M, r.property);
check('both still count for the exclusion', r.deduction === 42 * M);

console.log('\nPast gifts:');
check('added back from: 2026→2023, 2027–2030→2024, 2031→2024, 2032→2025',
  [2026, 2027, 2028, 2030, 2031, 2032].map(I.giftsFrom).join() === '2023,2024,2024,2024,2024,2025');
check('a 2020 gift does not count for a death in 2026', I.addBack([{ year: 2020, amount: 5 * M }], 2026) === 0);
check('¥1M of the older gifts is left out', I.addBack([{ year: 2024, amount: 3 * M }, { year: 2028, amount: M }], 2030) === 3 * M);

console.log('\nWho is taxed on everything:');
const st = (o) => I.userStatus({ years: 3, today: '2026-12-27', ...o });
const us = { citizenships: ['US'], jp_resident: false }, usHere = { citizenships: ['US'], jp_resident: true }, jp = { citizenships: ['JP'], jp_resident: true };
for (const v of ['permanent', 'spouse_jp', 'long_term']) check(v + ' visa: everything, from the first day', st({ years: 0, residency: { visa_status: v } }).all === true);
let s = st({ years: 25, residency: { visa_status: 'work' } });
check('work visa, 25 years: a US heir abroad counts only Japan property', !s.all && !I.heirTaxedOnAll(us, s), s);
check('  … but a Japanese spouse counts everything', I.heirTaxedOnAll(jp, s));
check('  … and so does US family here over 10 years', I.heirTaxedOnAll(usHere, s) && !I.heirTaxedOnAll(usHere, { ...s, years: 9 }));
s = st({ profile: { role: 'military', sofa_status: 'active' }, answers: { visa: 'sofa' } });
check('SOFA member: US family here counts only Japan property', s.basis === 'sofa' && !I.heirTaxedOnAll(usHere, s));
check('SOFA contractor: everything', st({ profile: { role: 'dod_contractor', sofa_status: 'transitioning' } }).basis === 'contractor');
check('SOFA that already ended is not SOFA', st({ profile: { role: 'military', sofa_status: 'active', separation_date: '2026-10-01' }, residency: { visa_status: 'spouse_jp' } }).basis === 'settled');
check('dual citizen living here: everything', st({ answers: { citizenship: 'us_jp_dual', visa: 'other', in_japan: 'yes' } }).all);
check('living here, visa unknown: assumes the higher tax and says so', st({}).basis === 'assumed');
check('living in the US: depends on the heir', st({ years: null, answers: { in_japan: 'no', visa: 'other' } }).basis === 'abroad');
check('nothing entered: says so', I.userStatus({ years: null, today: '2026-12-27' }).basis === 'unset');

console.log('\nIn the app:');
const state = (visa) => ({ resident: { residency: { arrival_date: '2020-01-10', visa_status: visa } }, onboarding: { answers: {} },
  accounts: [{ country: 'US', balance_native: 2 * M, currency: 'USD' }, { country: 'JP', balance_native: 48 * M, currency: 'JPY' }],
  family: { members: [{ id: 's', relationship: 'spouse', citizenships: ['US'], jp_resident: true }, { id: 'a', relationship: 'child', citizenships: ['US'], jp_resident: false },
    { id: 'b', relationship: 'child', citizenships: ['US'], jp_resident: false }], gifts_log: [{ year: 2020, recipient_id: 'a', amount_jpy: 9 * M, vehicle: '暦年贈与' }] } });
let T = load(state('permanent'), '2026-12-27T12:00:00');
let tax = T.estate.computeJpInheritanceTax();
check('permanent resident, $2M in the US and ¥48M here: ¥19.5M', tax.gross_jpy === 248 * M && tax.net_tax === 19.5 * M && tax.clawback_jpy === 0, tax);
check('no countdown for a permanent resident', T.resident.tenYearClock() === null);
T = load(state('work'), '2026-12-27T12:00:00'); tax = T.estate.computeJpInheritanceTax();
check('same family on a work visa, year 6: only the ¥48M here, no tax', tax.gross_jpy === 48 * M && tax.net_tax === 0, tax);
check('work visa: the countdown is ten years from arrival', T.resident.tenYearClock().date === '2030-01-10');

console.log('\nFurusato limit:');
const lim = (o) => load({}, '2026-12-27T12:00:00').resident.estimateFurusatoLimit(o);
check('¥5M salary, single: ¥57,000 (the site’s tool)', lim({ prior_year_income_jpy: 5 * M }) === 57000, lim({ prior_year_income_jpy: 5 * M }));
check('a dependent spouse lowers it', lim({ prior_year_income_jpy: 5 * M, supports_spouse: true }) < 57000);
check('no income, no limit', lim({}) === 0);

console.log('\nYearly figures:');
for (const [y, b, e, x] of [[2026, 202.9, 15e6, 211000], [2027, 209.4, 15.48e6, 218000], [2031, 209.4, 15.48e6, 218000]]) {
  const C = load({}, y + '-06-01T12:00:00').constants;
  check(y + ': Part B, estate tax and covered-expatriate figures', C.PART_B_PREMIUM_MONTHLY === b && C.US_ESTATE_EXEMPTION === e && C.EXPATRIATION.avg_tax_5y_usd === x);
}
const FX = load().constants.TREASURY_FX_FALLBACK;
check('Treasury rates that were market rates', FX['2019'].MXN === 22.491 && FX['2022'].KRW === 1252.61 && FX['2024'].THB === 34.33 && FX['2025'].JPY === 156.61);

console.log('\nWording:');
const files = ['scripts/i18n.js', 'scripts/glossary.js', 'content/inline.js', 'content/about.html', 'scripts/sample-data.js']
  .concat(fs.readdirSync(path.join(SRC, 'scripts/modules')).map((f) => 'scripts/modules/' + f));
const stale = /worldwide once you cross|worldwide-asset clock|全世界資産時計|7-year clawback|7y clawback|within 7 YEARS|dollar-for-dollar \(above|prior-year income\b.*furusato|\$13\.6M|per donor-recipient pair, indef/i;
const hits = [];
for (const f of files) read(f).split('\n').forEach((l, i) => { if (stale.test(l)) hits.push(f + ':' + (i + 1)); });
check('no screen still says year 6, seven years for everyone, or last year’s income', hits.length === 0, hits);
const dict = read('scripts/i18n.js');
const used = ['estate.jp_tax.heirs_note', 'estate.jp_tax.extra', 'estate.jp_tax.pr_active', 'estate.jp_tax.pre_pr', 'resident.furusato.students', 'resident.furusato.spouse', 'resident.furusato.child']
  .concat(['settled', 'japanese', 'contractor', 'assumed', 'short', 'sofa', 'abroad', 'unset'].map((k) => 'estate.jp_tax.why.' + k), ['all', 'sofa', 'unset'].map((k) => 'resident.tenyear.status.' + k));
const slots = (v) => (v.match(/\{\{\w+\}\}/g) || []).sort().join();
const bad = used.filter((k) => { const m = [...dict.matchAll(new RegExp("'" + k.replace(/\./g, '\\.') + "':\\s*'((?:[^'\\\\]|\\\\.)*)'", 'g'))].map((x) => x[1]);
  return m.length !== 2 || slots(m[0]) !== slots(m[1]) || !/[ぁ-んァ-ヶ一-龠]/.test(m[1]); });
check('every new string is in English and Japanese with the same slots', bad.length === 0, bad);

console.log('\n----- Results -----\n  passed: ' + pass + '\n  failed: ' + fail);
process.exit(fail === 0 ? 0 : 1);
