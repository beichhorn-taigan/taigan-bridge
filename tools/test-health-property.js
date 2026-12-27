#!/usr/bin/env node
/*
 * Screening ages and intervals, the home-loan credit table, and the property
 * tax estimate. Runs the REAL files against a small state.
 *
 * Usage: node tools/test-health-property.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = path.join(__dirname, '..', 'src', 'scripts');
let pass = 0, fail = 0;
function check(label, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) { pass++; console.log('  ✓', label); }
  else { fail++; console.log('  ✗', label, '— got ' + JSON.stringify(got) + ', wanted ' + JSON.stringify(want)); }
}
function load(file, state, now) {
  const get = (k) => (k || '').split('.').filter(Boolean).reduce((o, p) => (o == null ? undefined : o[p]), state);
  const sb = { console, navigator: { language: 'en' }, setTimeout, clearTimeout,
    document: { addEventListener() {}, documentElement: {}, getElementById: () => null },
    localStorage: { getItem: () => null, setItem() {} } };
  sb.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return +new Date(now); } };
  sb.window = sb; sb.globalThis = sb; sb.addEventListener = () => {};
  sb.TB = { state: { get, set() {}, subscribe() {} }, i18n: { t: (k) => k, extend() {}, getLang: () => 'en' }, modules: {},
    utils: { FX_FALLBACK: { USDJPY: 157.09 }, todayIso: () => now.slice(0, 10) } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(SRC, 'modules', file + '.js'), 'utf8'), sb);
  return sb.TB;
}
const NOW = '2027-01-10T10:00:00';

console.log('\nScreenings:');
function screens(age, sex, entries) {
  const TB = load('health-tracker', {
    onboarding: { answers: { birth_year: String(2027 - age), birth_month: '1', birth_day: '2' } },
    health_tracker: { preferences: { sex }, care_plan: { preventive_screenings_due: entries || [] } } }, NOW);
  const out = {};
  TB.healthTracker.computeScreeningsDue().forEach((s) => { out[s.library_id] = s.status + '/' + s.interval_years; });
  return out;
}
const w50 = screens(50, 'female'), m50 = screens(50, 'male');
check('woman of 50: mammogram every 2 years', w50.mammogram, 'never/2');
check('no PSA or AAA for a woman', [w50.prostate_psa, w50.aaa_screen], [undefined, undefined]);
check('lung CT and skin check are never "to schedule" for everyone', [m50.lung_ct, m50.skin_check], ['ask/1', 'ask/1']);
check('PSA starts at 55, as a question for the doctor', [screens(54, 'male').prostate_psa, screens(55, 'male').prostate_psa, screens(70, 'male').prostate_psa], [undefined, 'ask/2', undefined]);
check('bone density at 65: women routine, men ask', [screens(65, 'female').bone_density, screens(65, 'male').bone_density], ['never/2', 'ask/2']);
check('upper ages: Pap 65, mammogram 74, colon 75', [
  screens(65, 'female').pap_smear, screens(66, 'female').pap_smear,
  screens(74, 'female').mammogram, screens(75, 'female').mammogram,
  screens(75, 'male').colonoscopy, screens(76, 'male').colonoscopy], ['never/3', undefined, 'never/2', undefined, 'never/10', undefined]);
check('past the upper age with a date: shown, but not overdue', screens(80, 'male', [{ library_id: 'colonoscopy', last_done: '2010-01-01' }]).colonoscopy, 'ask/10');
check('a copied old default follows the new interval', screens(50, 'female', [{ library_id: 'mammogram', last_done: '2026-01-05', interval_years: 1 }]).mammogram, 'current/2');
check('an interval the user set is kept', screens(50, 'female', [{ library_id: 'mammogram', last_done: '2026-01-05', interval_years: 1, interval_custom: true }]).mammogram, 'due/1');

console.log('\nHome-loan credit (NTA No.1211-1 and 1211-3):');
const R = load('resident', {}, NOW).resident;
const T = (t, y) => { const r = R.mortgageTerms(t, y); return r && [r.cap / 1e4, r.years]; };
check('new, long-life: 2023, 2024, 2030', [2023, 2024, 2030].map((y) => T('long_term', y)), [[5000, 13], [4500, 13], [4500, 13]]);
check('new, energy standard: 2025, 2026, 2028', [2025, 2026, 2028].map((y) => T('energy_efficient', y)), [[3000, 13], [2000, 13], [0, 0]]);
check('new, no certificate: 2022, 2024', [2022, 2024].map((y) => T('standard', y)), [[3000, 13], [0, 0]]);
check('used, certified: 2025, 2026', [2025, 2026].map((y) => T('used_certified', y)), [[3000, 10], [3500, 13]]);
check('before 2022: no estimate', [T('zeh', 2021), R.estimateMortgageCredit(3e7, 'zeh', 2021)], [null, null]);
check('credit is 0.7% up to the limit', [R.estimateMortgageCredit(6e7, 'zeh', 2026), R.estimateMortgageCredit(1e7, 'zeh', 2026)], [245000, 70000]);

console.log('\nProperty:');
const props = (list) => ({ property: { properties: list } });
const est = (r) => load('property', props([r]), NOW).property.estimateJpAnnualPropertyTax(r);
check('from market value: 65% × 1.7%', est({ country: 'JP', current_value_native: 4e7 }), 442000);
check('an imported assessed value is not cut again', est({ country: 'JP', current_value_native: 2e7, assessed_value_native: 2e7 }), 340000);
check('your own figure wins', est({ country: 'JP', current_value_native: 4e7, annual_property_tax_native: 90000, annual_city_tax_native: 10000 }), 100000);
const alerts = (list, now) => load('property', props(list), now).property.actionGenerators.reduce((a, g) => a.concat(g()), []).map((x) => x.id);
const inh = { id: 'a', country: 'JP', type: 'inherited', purchase_date: '2015-06-01' };
check('old inheritance: register by 2027-03-31, then quiet', [alerts([inh], NOW), alerts([inh], '2027-04-01T09:00:00').filter((x) => /touki/.test(x))], [['property_jp_touki_a'], []]);
check('a 2025 inheritance has its own 3 years', alerts([Object.assign({}, inh, { purchase_date: '2025-06-01' })], NOW), []);
check('tax notice reminder: April to June', ['2027-03-15', '2027-04-15', '2027-06-15', '2027-07-15'].map((d) => alerts([{ id: 'b', country: 'JP', type: 'rental' }], d + 'T09:00:00').length), [0, 1, 1, 0]);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
