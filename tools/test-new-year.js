#!/usr/bin/env node
/*
 * The things that go wrong when the year turns, and the Claude requests.
 * Runs the REAL files against a small state.
 *
 * Usage: node tools/test-new-year.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = path.join(__dirname, '..', 'src', 'scripts');
let pass = 0, fail = 0;
function check(label, ok, got) {
  if (ok) { pass++; console.log('  ✓', label); }
  else { fail++; console.log('  ✗', label, got === undefined ? '' : '— got ' + JSON.stringify(got)); }
}
function load(files, state, now, extra) {
  const get = (k) => (k || '').split('.').filter(Boolean).reduce((o, p) => (o == null ? undefined : o[p]), state || {});
  const set = (k, v) => { const ps = k.split('.'); let o = state; ps.slice(0, -1).forEach((p) => { o = o[p] = o[p] || {}; }); o[ps[ps.length - 1]] = v; };
  const sb = Object.assign({ console, navigator: { language: 'en' }, confirm: () => false,
    document: { addEventListener() {}, documentElement: {}, getElementById: () => null },
    localStorage: { getItem: () => null, setItem() {} } }, extra);
  if (now) sb.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return +new Date(now); } };
  sb.window = sb; sb.globalThis = sb; sb.addEventListener = () => {};
  sb.TB = { state: { get, set, subscribe() {} }, i18n: { t: (k) => k, extend() {}, getLang: () => 'en' }, modules: {}, utils: {} };
  Object.assign(sb.TB, (extra || {}).TB);
  vm.createContext(sb);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(SRC, f + '.js'), 'utf8'), sb);
  return sb.TB;
}

console.log('\n401(k) and TSP limits:');
const P = load(['constants', 'tax-rules', 'modules/projections'], {}).projections;
const lim = (y, a) => { const d = P.irs401kLimitDetail(y, a, true); return [d.base, d.catchUp].join('+'); };
check('2026: 24,500, +8,000 at 50, +11,250 at 60', [40, 50, 60].map((a) => lim(2026, a)).join() === '24500+0,24500+8000,24500+11250', lim(2026, 60));
check('2027: 25,500, +8,500 at 50, +11,750 at 60', [40, 50, 63].map((a) => lim(2027, a)).join() === '25500+0,25500+8500,25500+11750', lim(2027, 63));
check('age 64 goes back to the regular catch-up', lim(2027, 64) === '25500+8500');
check('2028 grows from 2027, not from 2024', Math.abs(P.irs401kLimitDetail(2028, 40, true).base - 25500 * 1.025) < 0.01);
check('Roth-only catch-up: over 150,000 for 2026, 155,000 for 2027',
  P.section603HighEarner(2026, 150001) && !P.section603HighEarner(2026, 150000) &&
  P.section603HighEarner(2027, 155001) && !P.section603HighEarner(2027, 155000) && !P.section603HighEarner(2025, 9e9));
check('the 3.8% tax thresholds never rise', P.niitThreshold('mfj', 2050) === 250000 && P.niitThreshold('single', 2050) === 200000 && P.niitThreshold('mfs', 2050) === 125000);

console.log('\nFBAR reminder:');
function fbar(now, status, usd, filed) {
  const state = { fbar: { filers: [{ id: 'a', isUSPerson: true }], yearly_balances: [], filing_history: filed ? [{ year: filed }] : [] } };
  const TB = load(['tax-rules', 'modules/action-center'], state, now, { TB: {
    utils: { todayIso: () => now.slice(0, 10), formatUSD: String },
    fbar: { thresholdStatus: () => ({ status }) }, fxBanking: { computeForeignAggregateUsd: () => ({ usd }) },
    modules: {} } });
  return TB.actionCenter.deriveActions().filter((x) => /^fbar_filing/.test(x.id)).map((x) => x.id + ':' + x.title.split('.').pop() + ':' + x.deadline).join();
}
check('January, no balances yet, over $10,000 now: start last year’s', fbar('2027-01-05T10:00:00', 'insufficient_data', 50000) === 'fbar_filing_2026:start:2027-04-15', fbar('2027-01-05T10:00:00', 'insufficient_data', 50000));
check('January, balances entered and over: due April 15', fbar('2027-01-05T10:00:00', 'at_or_over', 0) === 'fbar_filing_2026:upcoming:2027-04-15');
check('on April 15 it is still due that day', fbar('2027-04-15T10:00:00', 'at_or_over', 0) === 'fbar_filing_2026:upcoming:2027-04-15');
check('April 16: the October 15 extension', fbar('2027-04-16T10:00:00', 'at_or_over', 0) === 'fbar_filing_2026:extended:2027-10-15');
check('October 16: overdue', fbar('2027-10-16T10:00:00', 'at_or_over', 0) === 'fbar_filing_2026:overdue:2027-10-15');
check('under the limit, or small accounts: nothing', fbar('2027-01-05T10:00:00', 'under', 50000) === '' && fbar('2027-01-05T10:00:00', 'insufficient_data', 9000) === '');
check('already filed: nothing', fbar('2027-01-05T10:00:00', 'at_or_over', 50000, 2026) === '');

console.log('\nAges:');
function ages(state, now) { load(['shell'], state).shell.rollAges(new Date(now)); return state; }
let s = ages({ projections: { inputs: { current_age: 58, age_year: 2026 }, scenarios: [{ inputs: { current_age: 58, age_year: 2026 } }] } }, '2027-01-02T09:00:00');
check('58 in 2026 is 59 in 2027, saved plans too', s.projections.inputs.current_age === 59 && s.projections.scenarios[0].inputs.current_age === 59, s);
ages(s, '2027-06-01T09:00:00');
check('only once a year', s.projections.inputs.current_age === 59);
s = ages({ projections: { inputs: { current_age: 50 } } }, '2027-01-02T09:00:00');
check('no birth year on file: the age is left alone', s.projections.inputs.current_age === 50 && s.projections.inputs.age_year === 2027);
s = ages({ onboarding: { answers: { birth_year: '1970' } }, projections: { inputs: { current_age: 54 } } }, '2027-01-02T09:00:00');
check('an old age is corrected from the birth year', s.projections.inputs.current_age === 57);
s = ages({ onboarding: { answers: { birth_year: '1970' } }, projections: { inputs: { current_age: 56 } } }, '2027-01-02T09:00:00');
check('one year lower is normal before a birthday', s.projections.inputs.current_age === 56);

console.log('\nRequests to Claude:');
(async () => {
  const sent = [];
  let reply = { status: 200, json: { content: [{ type: 'text', text: 'ok' }], usage: { input_tokens: 1, output_tokens: 1 }, stop_reason: 'end_turn' } };
  const fetch = async (url, o) => { sent.push(JSON.parse(o.body)); return { ok: reply.status === 200, status: reply.status, json: async () => reply.json, text: async () => JSON.stringify(reply.json) }; };
  const state = { settings: { apiKey: 'sk-ant-test', model: 'claude-sonnet-4-20250514' } };
  const ai = load(['ai-client'], state, null, { fetch }).ai;
  const ask = () => ai.callClaude('hi', { live: true, maxTokens: 500, temperature: 0.7 }).then(() => 'ok', (e) => e.message);
  await ask();
  check('a retired model moves to the current one', sent[0] && sent[0].model === 'claude-sonnet-5-6', sent[0]);
  check('no temperature, and room to think', sent[0] && !('temperature' in sent[0]) && sent[0].max_tokens === 4500 && sent[0].output_config.effort === 'medium', sent[0]);
  reply = { status: 400, json: { error: { message: 'Your credit balance is too low' } } };
  check('no credit left gives a plain message', /credit/.test(await ask()));
  reply = { status: 200, json: { content: [], stop_reason: 'refusal' } };
  check('a declined request is an error, not an empty answer', (await ask()) !== 'ok');
  const n = sent.length;
  state.settings.ai_consent = 'off';
  check('AI switched off: nothing is sent', (await ask()) !== 'ok' && sent.length === n);
  state.settings.ai_consent = 'per_call';
  check('ask-first, answered no: nothing is sent', (await ask()) !== 'ok' && sent.length === n);
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
