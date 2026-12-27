/*
 * Japan's inheritance tax: who is taxed on what, and how much (TB.inheritance).
 *
 * One copy of the rules, no DOM, so tools/test-inheritance.js can run it.
 * Sources: Inheritance Tax Act (相続税法, e-Gov 325AC0000000073), read 2026-12-27:
 *   art. 1-3   who is taxed on everything, and who only on property in Japan
 *   art. 11-2  what goes into each person's sum
 *   art. 15    basic exclusion: ¥30M + ¥6M per heir by law
 *   art. 16-17 total tax on legal shares, then split by what each person gets
 *   art. 18    20% extra for anyone but a spouse, child or parent
 *   art. 19    past gifts added back (dates: NTA No. 4161)
 *   art. 19-2  spouse's credit
 *
 * The test is NOT "years in Japan" for the person who dies. Until 1.0.6 the app
 * used the income-tax rule (year 6) for inheritance tax. Since April 2021 a
 * person living here on a work or student visa doesn't bring their worldwide
 * property in, however long they stay; a permanent resident, spouse or
 * long-term resident does from the first day. "More than 10 of the last 15
 * years" is about the person who RECEIVES, when they hold a work-type visa.
 */
(function () {
  'use strict';

  const BANDS = [
    [10e6, 0.10, 0], [30e6, 0.15, 5e5], [50e6, 0.20, 2e6], [100e6, 0.30, 7e6],
    [200e6, 0.40, 17e6], [300e6, 0.45, 27e6], [600e6, 0.50, 42e6], [Infinity, 0.55, 72e6],
  ];
  const BASE = 30e6, PER_HEIR = 6e6, SPOUSE_FREE = 160e6, EXTRA = 0.2, OLD_GIFT_FREE = 1e6;
  const SETTLED = ['permanent', 'spouse_jp', 'long_term'];     // Immigration Act, table 2
  const SHORT = ['work', 'highly_skilled', 'cultural'];        // table 1
  const k = (x) => Math.floor(Math.max(0, x) / 1000 + 1e-6) * 1000;

  function bracketTax(y) {
    if (!(y > 0)) return 0;
    const b = BANDS.find((r) => y <= r[0]);
    return y * b[1] - b[2];
  }

  // The user's own position, from what they entered.
  // basis: japanese | settled | contractor | assumed → Japan taxes everything they leave
  //        short | sofa | abroad | unset             → it depends on each heir
  function userStatus(o) {
    const a = o.answers || {}, p = o.profile || {}, r = o.residency || {};
    const today = o.today || new Date().toISOString().slice(0, 10);
    const out = (basis, all) => ({ basis, all, years: o.years == null ? null : o.years });
    const onSofa = p.sofa_status !== 'post_sofa' &&
      !(p.separation_date && p.separation_date <= today) &&
      (p.sofa_status === 'active' || p.sofa_status === 'transitioning' || (a.visa === 'sofa' && !SETTLED.concat(SHORT).includes(r.visa_status)));
    // The SOFA tax law's "no address in Japan" rule leaves out contractors' employees.
    if (onSofa) return p.role === 'dod_contractor' ? out('contractor', true) : out('sofa', false);
    const abroad = a.in_japan === 'no' || a.in_japan === 'planning';
    const here = !abroad && (o.years != null || a.in_japan === 'yes' || a.in_japan === 'partial' || a.juminhyo === 'yes');
    if (abroad) return out('abroad', false);
    const visa = r.permanent_residency ? 'permanent' : r.visa_status || a.visa;
    if (!here && !SETTLED.includes(visa) && !SHORT.includes(visa)) return out('unset', false);
    if (a.citizenship === 'us_jp_dual') return out('japanese', true);
    if (SETTLED.includes(visa)) return out('settled', true);
    if (SHORT.includes(visa)) return out('short', false);
    return out('assumed', true);
  }

  // Is this heir taxed on everything, or only on property in Japan? Where the
  // app doesn't ask (an heir's own visa, or when a Japanese citizen abroad last
  // lived here) it takes the answer with more tax.
  function heirTaxedOnAll(member, user) {
    if (user.all) return true;
    if ((member.citizenships || []).includes('JP')) return true;
    if (!member.jp_resident) return false;
    if (user.basis === 'sofa') return false;                    // here as SOFA family
    if (user.basis === 'short') return (user.years || 0) >= 10; // came together, same kind of visa
    return true;
  }

  // First calendar year whose gifts are added back, for a death in `year`.
  // Three years for deaths through 2026; back to January 1, 2024 for 2027–2030;
  // seven years from 2031. The app stores the year of a gift, not the day.
  function giftsFrom(year) { return Math.max(year - 7, Math.min(year - 3, 2024)); }

  function addBack(gifts, year) {
    const from = giftsFrom(year);
    let recent = 0, older = 0;
    (gifts || []).forEach((g) => {
      if (g.year < from || g.year > year) return;
      if (g.year >= year - 3) recent += g.amount || 0; else older += g.amount || 0;
    });
    return recent + Math.max(0, older - OLD_GIFT_FREE);
  }

  // heirs: [{ share, role, all, gifts: [{ year, amount }] }], amounts in yen.
  function compute(o) {
    const total = Math.max(0, o.total || 0), jp = Math.max(0, o.jp || 0);
    const list = (o.heirs || []).map((h) => {
      const property = (h.all ? total : jp) * h.share;
      const gifts = addBack(h.gifts, o.year);
      return { property, gifts, taxable: k(property - (o.landCut || 0) * h.share + gifts), role: h.role, share: h.share };
    });
    const sum = list.reduce((s, h) => s + h.taxable, 0);
    const deduction = BASE + PER_HEIR * list.length;
    const net = list.length ? Math.max(0, sum - deduction) : 0;
    const total_tax = list.reduce((s, h) => s + bracketTax(k(net * h.share)), 0);
    let credit = 0, extra = 0, owed = 0;
    list.forEach((h) => {
      const part = sum ? total_tax * h.taxable / sum : 0;
      const more = h.role === 'sibling' ? part * EXTRA : 0;
      const off = h.role === 'spouse' && sum
        ? Math.min(part, total_tax * Math.min(Math.max(sum * h.share, SPOUSE_FREE), h.taxable) / sum) : 0;
      h.tax = part + more;
      h.after_credit = Math.floor((part + more - off) / 100 + 1e-6) * 100;
      credit += off; extra += more; owed += h.after_credit;
    });
    return {
      property: list.reduce((s, h) => s + h.property, 0),
      gifts: list.reduce((s, h) => s + h.gifts, 0),
      sum, deduction, net, total_tax, extra, credit, owed, heirs: list,
    };
  }

  window.TB = window.TB || {};
  window.TB.inheritance = {
    userStatus, heirTaxedOnAll, giftsFrom, addBack, compute, bracketTax,
    SETTLED, SHORT, BANDS, BASE, PER_HEIR, SPOUSE_FREE,
  };
})();
