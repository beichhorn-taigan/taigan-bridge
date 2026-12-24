#!/usr/bin/env node
/*
 * When Japan's tax starts — rules, projection engine and wording.
 *
 * Loads the REAL tax-rules.js, i18n.js and projections.js into a Node VM.
 *
 * Why: the deadline for Roth conversions is the day SOFA status ends. It was
 * corrected in one module in September 2026 and left wrong in the others,
 * which each had their own copy. These checks fail if a second deadline comes
 * back, in the numbers or in the words.
 *
 * Usage: node tools/test-tax-rules.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');

let fail = 0, pass = 0;
function check(label, ok, got) {
  if (ok) { pass++; console.log('  ✓', label); }
  else { fail++; console.log('  ✗', label, got === undefined ? '' : '— got ' + JSON.stringify(got)); }
}

// ----- harness ---------------------------------------------------
function load(state) {
  const get = (k) => k.split('.').reduce((o, p) => (o == null ? undefined : o[p]), state);
  const sb = { console, navigator: { language: 'en' }, document: { addEventListener() {}, documentElement: {} },
    localStorage: { getItem: () => null, setItem() {} } };
  sb.window = sb; sb.globalThis = sb; sb.addEventListener = () => {};
  sb.TB = { state: { get, set() {}, subscribe() {} }, assets: { toUsd: (v) => v }, utils: {}, modules: {} };
  vm.createContext(sb);
  vm.runInContext(read('scripts/tax-rules.js'), sb);
  vm.runInContext(read('scripts/modules/projections.js'), sb);
  return sb.TB;
}
const day = (s) => new Date(s + 'T12:00:00');
const rules = load({}).taxRules;
const start = (p, a, now) => rules.japanTaxStart(p, a || {}, [], day(now || '2026-12-24'));

console.log('\nWhen Japan can start taxing the user:');
const sofa = { role: 'dod_contractor', sofa_status: 'transitioning', jp_residency_plan: 'stay' };
let s = start({ ...sofa, separation_date: '2028-08-31', juminhyou_target_date: '2028-10-31' });
check('uses the end of SOFA status, not the later registration date', s.date === '2028-08-31' && s.basis === 'sofa_end', s);
s = start({ ...sofa, separation_date: '2028-08-31' });
check('works with only the SOFA end date', s.date === '2028-08-31', s);
s = start({ ...sofa, juminhyou_target_date: '2028-10-31' });
check('with only a registration date, asks for the SOFA end date', s.basis === 'registration' && s.needs_sofa_end === true, s);
s = start({ ...sofa, separation_date: '2026-10-01' });
check('a date in the past means Japan can tax now', s.basis === 'resident', s);
s = start({ ...sofa, jp_residency_plan: 'leave', separation_date: '2027-06-01' });
check('leaving Japan never starts it', s.basis === 'leaving' && s.year === null, s);
s = start({ role: 'military', sofa_status: 'active' }, { visa: 'sofa', years_in_japan: 'over_10' });
check('active SOFA with no dates is unset, even after ten years here', s.basis === 'unset', s);
s = start({}, { visa: 'permanent', tax_status: 'japan_resident' });
check('a permanent resident with no SOFA dates is taxed now', s.basis === 'resident' && s.year === 2026, s);
s = start({}, { visa: 'work', in_japan: 'yes', juminhyo: 'yes' });
check('reads the onboarding answer under its real key, juminhyo', s.basis === 'resident', s);
s = start({ ...sofa, separation_date: '2028-02-31' });
check('ignores a date that does not exist', s.basis === 'unset', s);

console.log('\nYears that leave time to convert:');
const yrs = (p, now) => { const r = rules.conversionYears(start(p, {}, now), day(now)); return r.first + '-' + r.last; };
check('late December starts next year; a year ending in August counts', yrs({ ...sofa, separation_date: '2028-08-31' }, '2026-12-24') === '2027-2028');
check('a year ending in January does not count', yrs({ ...sofa, separation_date: '2028-01-15' }, '2026-12-24') === '2027-2027');
check('spring: the current year counts', yrs({ ...sofa, separation_date: '2028-08-31' }, '2027-03-01') === '2027-2028');
check('status ending this summer leaves this year', yrs({ ...sofa, separation_date: '2027-08-31' }, '2027-03-01') === '2027-2027');
const late = rules.conversionYears(start({ ...sofa, separation_date: '2027-03-10' }, {}, '2027-03-01'), day('2027-03-01'));
check('nine days left is no window', late.first > late.last, late);
check('finish the day before', rules.finishBy(start({ ...sofa, separation_date: '2028-03-01' })) === '2028-02-29');

console.log('\nRequired withdrawals (73, or 75 if born in 1960 or later):');
check('born 1955 → 73', rules.rmdStartAge(71, day('2026-12-24')) === 73);
check('born about 1960, age only → 73, the safer side', rules.rmdStartAge(66, day('2026-12-24')) === 73);
check('born 1979 → 75', rules.rmdStartAge(47, day('2026-12-24')) === 75);

console.log('\nProjection engine:');
const Y = new Date().getFullYear();
const inputs = { current_age: 60, retire_age: 61, project_to_age: 75, base_salary_usd: 100000, current_salary_usd: 100000,
  salary_growth_pct: 0, contrib_401k_pct: 0, employer_match_max_pct: 0, withdrawal_rate_pct: 4, ss_start_age: 70,
  ss_monthly_at_70_usd: 0, drawdown_order: ['traditional_ira', 'roth_ira'], filing_status: 'mfj',
  growth_equity_us_pct: 5, growth_equity_intl_pct: 5, growth_bond_pct: 5, growth_cash_pct: 5, growth_real_estate_pct: 5, growth_alternative_pct: 5,
  roth_conversions: [{ year: Y + 2, amount_usd: 50000 }, { year: Y + 3, amount_usd: 50000 }] };
const accts = [
  { id: 'a', name: 'Trad', institution: 'X', tax_wrapper: 'traditional_ira', balance_native: 900000, currency: 'USD', allocation: {} },
  { id: 'b', name: 'Roth', institution: 'X', tax_wrapper: 'roth_ira', balance_native: 100000, currency: 'USD', allocation: {} }];
const rates = { us_marginal_pct: 22, us_ltcg_pct: 15, jp_marginal_pct: 33, jp_ltcg_pct: 20.315 };
function project(profile, answers) {
  const TB = load({ sofa: { profile, tax_assumptions: rates }, onboarding: { answers: answers || {} }, tracks: [] });
  return { TB, r: TB.projections.computeProjection(inputs, accts, profile, rates) };
}
const end = (Y + 2) + '-07-02';
let { r } = project({ ...sofa, separation_date: end });
const row = (n) => r.rows.find((x) => x.year === Y + n);
check('SOFA end date alone turns Japanese tax on', row(3).jp_tax > 0, row(3).jp_tax);
check('no Japanese tax the year before', row(1).jp_tax === 0, row(1).jp_tax);
check('a conversion in the closing year is US tax only', row(2).roth_conversion > 0 && row(2).roth_conversion_jp_tax === 0);
check('a conversion the year after is taxed by both', row(3).roth_conversion_jp_tax > 0);
const wd = row(2).jp_tax / (row(2).withdraw_actual * 0.33);
check('withdrawals in the closing year are taxed for the part after it', wd > 0.45 && wd < 0.55, wd);
({ r } = project({}, { visa: 'permanent', tax_status: 'japan_resident' }));
check('a permanent resident sees Japanese tax', row(1).jp_tax > 0, row(1).jp_tax);
({ r } = project({ ...sofa, jp_residency_plan: 'leave', separation_date: end }));
check('someone leaving Japan sees none', r.rows.every((x) => x.jp_tax === 0));

console.log('\nConversion planner:');
const P = load({ sofa: { tax_assumptions: rates }, onboarding: { answers: {} } }).projections;
const plan = (p, now) => P.optimizeRothLadder(inputs, accts, p, { target_rate: 22, now: day(now) });
let o = plan({ ...sofa, separation_date: '2028-08-31', juminhyou_target_date: '2029-01-20' }, '2026-12-24');
check('stops at SOFA end, not a registration date in the next year', o.rows.map((x) => x.year).join() === '2027,2028', o.rows.map((x) => x.year));
check('gives the finish-by date', o.finish_by === '2028-08-30', o.finish_by);
check('uses the published 2027 joint 22% bracket', P.bracketTopAtRate('mfj', 2027, 22) === 218250);
check('uses the published 2027 standard deductions', P.stdDeductionForYear('mfj', 2027) === 33200 && P.stdDeductionForYear('hoh', 2027) === 24925);
o = plan({ ...sofa, separation_date: '2027-01-10' }, '2026-12-24');
check('says the window is closed when it is', o.reason === 'window_closed', o.reason);

console.log('\nWording:');
const files = ['scripts/i18n.js', 'scripts/glossary.js', 'content/inline.js', 'content/about.html']
  .concat(fs.readdirSync(path.join(SRC, 'scripts/modules')).map((f) => 'scripts/modules/' + f));
const stale = /(?:\bpre-|\bpost-|\bbefore (?:registering )?|\bafter (?:registering )?)住民票|住民票登録(?:前|後)に?(?:Roth|米国|日本側|変換|転換)|Article 14 ¶7|第14条第7項|juminhyou === 'yes'|a\.juminhyou\b/i;
const hits = [];
for (const f of files) read(f).split('\n').forEach((l, i) => { if (stale.test(l)) hits.push(f + ':' + (i + 1)); });
check('nothing treats address registration as the tax deadline', hits.length === 0, hits);

// Every key the new screens use exists in both languages, with the same slots.
const dict = read('scripts/i18n.js') + read('scripts/modules/action-center.js') + read('scripts/modules/decumulation.js');
const slots = (v) => (v.match(/\{\{\w+\}\}/g) || []).sort().join();
for (const k of ['sofa.needEndDate', 'sofa.risks.guideLink', 'sofa.risks.covered.title', 'sofa.risks.covered.body', 'sofa.risks.feie.title',
  'sofa.risks.feie.body', 'proj.tag.jp_tax', 'proj.milestone.jp_tax_start', 'proj.milestone.rmd', 'proj.tax.jpstart.title', 'proj.tax.jpstart.sofa_end',
  'proj.tax.jpstart.registration', 'proj.tax.jpstart.leaving', 'proj.tax.jpstart.resident', 'proj.tax.jpstart.unset', 'proj.roth.row.finishBy',
  'proj.optimize.windowNote', 'proj.optimize.residentNote', 'proj.inputs.window.title.registration', 'decum.overview.rmd_age',
  'decum.genRmdApproaching.title', 'ac.projRmdYear.approaching.title', 'ac.projRothWindowJuminhyou.body']) {
  const m = [...dict.matchAll(new RegExp("'" + k.replace(/\./g, '\\.') + "':\\s*'((?:[^'\\\\]|\\\\.)*)'", 'g'))].map((x) => x[1]);
  if (m.length !== 2 || slots(m[0]) !== slots(m[1]) || !/[ぁ-んァ-ヶ一-龠]/.test(m[1])) check(k + ' in English and Japanese', false, m);
  else pass++;
}
check('every new string exists in both languages with the same slots', true);

console.log('\n----- Results -----\n  passed: ' + pass + '\n  failed: ' + fail);
process.exit(fail === 0 ? 0 : 1);
