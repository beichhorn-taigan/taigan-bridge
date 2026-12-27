/* Taigan Bridge — constants.js
 *
 * SINGLE SOURCE OF TRUTH for time-decaying facts: dollar / yen figures,
 * penalty amounts, premiums, exclusion amounts, and statutory sunset
 * dates that change on a calendar and must be re-verified periodically.
 *
 * Why this file exists: the 2026-06-07 source-verification audit found
 * that every factual error in v1.0.0 was a hand-entered, time-decaying
 * number that had drifted (FX rates, FBAR penalties, Medicare premium,
 * gift sunset dates) — never the underlying legal reasoning. Centralizing
 * them here, each stamped with its issuing-authority source and the date
 * it was last verified, turns the next audit into a one-file diff.
 *
 * Every value has a matching row in docs/CLAIM-LEDGER.md with the full
 * audit trail and a "recheck by" date. When you change a value here,
 * update that ledger row in the same commit.
 *
 * Load order: this file loads BEFORE state.js and all modules, so
 * TB.constants is always available by the time anything reads it.
 *
 * Annual recheck batch: ~January 15 — Treasury year-end FX, the FinCEN
 * penalty inflation adjustment, and the prior-December Japan tax-reform
 * 大綱 outcomes all land within a couple of weeks of each other.
 */
(function () {
  'use strict';
  window.TB = window.TB || {};

  // ── Medicare ───────────────────────────────────────────────────────
  // CMS announces the standard Part B premium each November.
  // Uses the year on the device, or the latest known year after that.
  const pickYear = (table) => {
    const y = new Date().getFullYear(), years = Object.keys(table).map(Number).sort((a, b) => a - b);
    return table[y] !== undefined ? table[y] : table[y < years[0] ? years[0] : years[years.length - 1]];
  };
  const PART_B_BY_YEAR = { 2025: 185.00, 2026: 202.90, 2027: 209.40 };
  const PART_B_PREMIUM_MONTHLY = pickYear(PART_B_BY_YEAR);

  // ── Giving up US citizenship: average-tax test (more than) and gain exclusion ─
  const EXPATRIATION = pickYear({
    2025: { avg_tax_5y_usd: 206000, exclusion_usd: 890000 },
    2026: { avg_tax_5y_usd: 211000, exclusion_usd: 910000 },
    2027: { avg_tax_5y_usd: 218000, exclusion_usd: 940000 },
  });

  // ── US estate tax: largest estate with no tax, by year of death ─────
  const US_ESTATE_EXEMPTION = pickYear({ 2025: 13990000, 2026: 15000000, 2027: 15480000 });

  // ── FBAR civil penalties — FinCEN inflation-adjusts these each January ─
  const FBAR_NONWILLFUL_MAX = 16536;  // up to, per REPORT (Bittner 2023), not per account
  const FBAR_WILLFUL_MIN    = 165353; // willful = greater of this OR 50% of the balance

  // ── Foreign Earned Income Exclusion — IRS announces each fall ───────
  const FEIE = { '2024': 126500, '2025': 130000, '2026': 132900, '2027': 137300 }; // Rev. Proc. 2026-35 for 2027

  // ── Japan gift-tax lump-sum vehicle sunset dates ───────────────────
  const GIFT_SUNSET = {
    // 教育資金一括贈与 — FY2026 (令和8年度) reform did NOT extend. Closed to
    // NEW contributions after this date; funds contributed by then remain
    // covered under the existing rules.
    education: '2026-03-31',
    // 結婚・子育て資金一括贈与 — extended two years by the FY2025 reform.
    marriageChildrearing: '2027-03-31',
  };

  // ── Treasury year-end Reporting Rates of Exchange (FBAR) ────────────
  // The app auto-fetches the official rates from the Fiscal Data API when
  // the FBAR module opens; this table is the OFFLINE FALLBACK only.
  // Every figure is the official December 31 rate, all pulled from the API on
  // 2026-12-27. Until 1.0.6 the 2019–2024 rates other than JPY were market
  // rates, some far off (2019 MXN 18.88, official 22.491).
  const TREASURY_FX_FALLBACK = {
    '2019': { JPY: 108.53, EUR: 0.89, GBP: 0.758, CAD: 1.3, AUD: 1.425, CHF: 0.966, SGD: 1.345, HKD: 7.786, KRW: 1153.7, CNY: 6.961, NZD: 1.65, THB: 29.77, MXN: 22.491, BRL: 4.475, NOK: 10.243 },
    '2020': { JPY: 103.08, EUR: 0.815, GBP: 0.732, CAD: 1.275, AUD: 1.294, CHF: 0.881, SGD: 1.322, HKD: 7.753, KRW: 1087.66, CNY: 6.54, NZD: 1.383, THB: 29.92, MXN: 19.913, BRL: 5.194, NOK: 8.53 },
    '2021': { JPY: 115.04, EUR: 0.882, GBP: 0.74, CAD: 1.277, AUD: 1.375, CHF: 0.914, SGD: 1.352, HKD: 7.799, KRW: 1188.92, CNY: 6.373, NZD: 1.46, THB: 33.4, MXN: 20.531, BRL: 5.668, NOK: 8.778 },
    '2022': { JPY: 131.83, EUR: 0.936, GBP: 0.83, CAD: 1.354, AUD: 1.471, CHF: 0.923, SGD: 1.34, HKD: 7.797, KRW: 1252.61, CNY: 6.897, NZD: 1.575, THB: 34.52, MXN: 19.546, BRL: 5.286, NOK: 9.831 },
    '2023': { JPY: 141.47, EUR: 0.905, GBP: 0.786, CAD: 1.326, AUD: 1.472, CHF: 0.838, SGD: 1.32, HKD: 7.811, KRW: 1299.22, CNY: 7.104, NZD: 1.585, THB: 34.33, MXN: 16.949, BRL: 4.852, NOK: 10.166 },
    '2024': { JPY: 156.85, EUR: 0.961, GBP: 0.797, CAD: 1.438, AUD: 1.612, CHF: 0.905, SGD: 1.363, HKD: 7.766, KRW: 1473.27, CNY: 7.299, NZD: 1.781, THB: 34.33, MXN: 20.704, BRL: 6.184, NOK: 11.322 },
    '2025': { JPY: 156.61, EUR: 0.851, GBP: 0.743, CAD: 1.369, AUD: 1.495, CHF: 0.792, SGD: 1.285, HKD: 7.784, KRW: 1443.75, CNY: 6.998, NZD: 1.733, THB: 31.66, MXN: 17.956, BRL: 5.477, NOK: 10.072 },
  };

  // ── Provenance: issuing-authority source + last-verified + recheck ──
  // Mirrors docs/CLAIM-LEDGER.md. Surfaced nowhere in the UI today, but
  // kept beside the values so the audit trail travels with the code.
  const SOURCES = {
    PART_B_PREMIUM_MONTHLY: { src: 'https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles', verified: '2026-12-27', recheck: '2027-11-30' },
    EXPATRIATION:           { src: 'https://www.irs.gov/pub/irs-drop/rp-26-35.pdf', verified: '2026-12-26', recheck: '2027-11-30' },
    US_ESTATE_EXEMPTION:    { src: 'https://www.irs.gov/businesses/small-businesses-self-employed/estate-tax', verified: '2026-12-26', recheck: '2027-11-30' },
    FBAR_NONWILLFUL_MAX:    { src: '31 CFR 1010.821; Bittner v. US, 598 U.S. 85 (2023)', verified: '2026-06-07', recheck: '2027-01-31' },
    FBAR_WILLFUL_MIN:       { src: '31 CFR 1010.821', verified: '2026-06-07', recheck: '2027-01-31' },
    FEIE:                   { src: 'https://www.irs.gov/pub/irs-drop/rp-26-35.pdf', verified: '2026-12-26', recheck: '2027-11-30' },
    GIFT_SUNSET:            { src: 'https://www.nta.go.jp/ ; https://www.mof.go.jp/tax_policy/tax_reform/ ; https://www.cfa.go.jp/policies/shoushika/zouyozei', verified: '2026-06-07', recheck: '2026-12-31' },
    TREASURY_FX_FALLBACK:   { src: 'https://fiscaldata.treasury.gov/datasets/treasury-reporting-rates-exchange/', verified: '2026-12-27', recheck: '2027-01-15' },
  };

  TB.constants = {
    PART_B_PREMIUM_MONTHLY: PART_B_PREMIUM_MONTHLY,
    EXPATRIATION: EXPATRIATION,
    US_ESTATE_EXEMPTION: US_ESTATE_EXEMPTION,
    FBAR_NONWILLFUL_MAX: FBAR_NONWILLFUL_MAX,
    FBAR_WILLFUL_MIN: FBAR_WILLFUL_MIN,
    FEIE: FEIE,
    GIFT_SUNSET: GIFT_SUNSET,
    TREASURY_FX_FALLBACK: TREASURY_FX_FALLBACK,
    sources: SOURCES,
    meta: {
      lastFullVerification: '2026-06-07',
      nextRequiredVerification: '2027-01-15',
      ledger: 'docs/CLAIM-LEDGER.md',
    },
  };
})();
