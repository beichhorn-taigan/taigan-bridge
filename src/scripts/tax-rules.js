/* Taigan Bridge — tax-rules.js
 *
 * The one place that decides WHEN Japan can start taxing the user, and at
 * what age required withdrawals start. Every module asks here.
 *
 * WHY THIS FILE EXISTS. In September 2026 the SOFA Roth module was corrected
 * to use the end of SOFA STATUS as the deadline. Projections, the conversion
 * ladder, the Action Center and the glossary each had their own copy of the
 * old rule and kept using the 住民票 (address registration) date. So the same
 * household saw two deadlines, the later one was wrong, and someone who had
 * entered only the date their status ends saw no Japanese tax at all. A
 * permanent resident, who has no SOFA dates to enter, saw none either.
 *
 * THE RULE. Japan's SOFA tax law (Law No. 111 of 1952, Art. 3(3)) treats time
 * here as SOFA personnel as time with no home in Japan. It stops when the
 * status stops. After that Japan looks at where the person actually lives, so
 * the weeks before city-hall registration are not protected. Sources and the
 * open questions: https://taiganjp.com/guides/sofa-retirement-tax-timing/
 *
 * WHAT IT DOES NOT MODEL. In the first five years a resident who is not a
 * Japanese citizen may not owe tax on foreign income kept outside Japan. The
 * screens say so. The numbers assume Japan taxes it, which is the safer error.
 */

(function () {
  'use strict';

  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  const DAY_MS = 24 * 60 * 60 * 1000;
  // A conversion needs weeks to complete, so a year only counts as usable
  // when at least this many days of it are left.
  const MIN_DAYS_TO_CONVERT = 30;
  // In the year the status ends, plan a conversion only when the date leaves
  // at least the first two months of that year.
  const MIN_CLOSE_MONTH = 3;

  function validIso(s) {
    if (typeof s !== 'string' || !ISO.test(s)) return null;
    const d = new Date(s + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null;
  }
  function isoOf(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function daysBetween(fromIso, toIso) {
    return Math.round((Date.parse(toIso + 'T00:00:00Z') - Date.parse(fromIso + 'T00:00:00Z')) / DAY_MS);
  }
  function addDays(iso, n) {
    return new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY_MS).toISOString().slice(0, 10);
  }

  // Does Japan already treat this person as living here? Reads the onboarding
  // answers. The stored key is `juminhyo`.
  function isResident(answers, tracks) {
    const a = answers || {};
    if (a.tax_status === 'sofa_no_file' || a.tax_status === 'us_only') return false;
    if (a.tax_status === 'japan_resident' || a.tax_status === 'japan_filer') return true;
    if (a.visa === 'sofa' || a.in_japan === 'no' || a.in_japan === 'planning') return false;
    return a.juminhyo === 'yes' ||
      a.years_in_japan === '5_to_10' || a.years_in_japan === 'over_10' ||
      (tracks || []).indexOf('resident') !== -1;
  }

  // When can Japan start taxing the user's worldwide income?
  //
  // Returns { date, year, basis, needs_sofa_end }:
  //   basis 'sofa_end'      — the date SOFA status ends (the usual case)
  //         'registration'  — only a 住民票 date is known
  //         'resident'      — Japan can tax it now
  //         'leaving'       — plans to leave Japan, so never
  //         'unset'         — not enough entered to say
  //   needs_sofa_end — on SOFA with only a 住民票 date: ask for the real one
  function japanTaxStart(profile, answers, tracks, now) {
    const p = profile || {};
    const today = isoOf(now || new Date());
    const thisYear = parseInt(today.slice(0, 4), 10);
    const sep = validIso(p.separation_date);
    const jum = validIso(p.juminhyou_target_date);
    const onSofa = p.sofa_status === 'active' || p.sofa_status === 'transitioning';
    const out = (date, basis) => ({
      date: date || null,
      year: date ? parseInt(date.slice(0, 4), 10) : (basis === 'resident' ? thisYear : null),
      basis,
      needs_sofa_end: !sep && !!jum && p.sofa_status !== 'post_sofa' &&
        (onSofa || !!p.role),
    });

    if (p.jp_residency_plan === 'leave') return out(null, 'leaving');
    if (sep || jum) {
      // Earliest wins. Registration normally comes after the status ends, but
      // someone who registers first has started living here on their own terms.
      const date = !jum || (sep && sep <= jum) ? sep : jum;
      if (date <= today) return out(date, 'resident');
      return out(date, date === sep ? 'sofa_end' : 'registration');
    }
    if (p.sofa_status === 'post_sofa') return out(null, 'resident');
    if (!onSofa && !p.role && isResident(answers, tracks)) return out(null, 'resident');
    return out(null, 'unset');
  }

  function current(profile, now) {
    const get = (k) => (window.TB && TB.state ? TB.state.get(k) : null);
    return japanTaxStart(
      profile || get('sofa.profile') || {},
      get('onboarding.answers') || {},
      get('tracks') || [],
      now,
    );
  }

  // Share of a calendar year in which Japan can tax the user, 0 to 1.
  function shareOfYear(start, year) {
    if (!start || start.year == null || year < start.year) return 0;
    if (year > start.year || !start.date) return 1;
    const total = daysBetween(year + '-01-01', (year + 1) + '-01-01');
    return daysBetween(start.date, (year + 1) + '-01-01') / total;
  }

  // Would Japan be able to tax a Roth conversion made in this year? In the
  // year the status ends it can be finished before the date, so it is not
  // counted as taxed. The screens show the finish-by date beside it.
  function conversionTaxed(start, year) {
    if (!start || start.year == null) return false;
    if (start.basis === 'resident') return year >= start.year;
    return year > start.year;
  }

  // Last day to finish something that has to be done before Japan's tax starts.
  function finishBy(start) {
    return start && start.date && start.basis !== 'resident' ? addDays(start.date, -1) : null;
  }

  // The first and last calendar years worth planning a conversion in.
  // `last` is null when nothing closes the window.
  function conversionYears(start, now) {
    const today = isoOf(now || new Date());
    const y = parseInt(today.slice(0, 4), 10);
    const by = finishBy(start);
    const daysThisYear = Math.min(
      daysBetween(today, y + '-12-31'),
      by ? daysBetween(today, by) : Infinity,
    );
    const first = daysThisYear >= MIN_DAYS_TO_CONVERT ? y : y + 1;
    if (!by) return { first, last: null };
    const closes = parseInt(start.date.slice(0, 4), 10);
    const usable = closes === y
      ? daysThisYear >= MIN_DAYS_TO_CONVERT
      : parseInt(start.date.slice(5, 7), 10) >= MIN_CLOSE_MONTH;
    return { first, last: usable ? closes : closes - 1 };
  }

  // Age at which required withdrawals start: 73, or 75 for anyone born in
  // 1960 or later (26 USC 401(a)(9)(C)(v)). The app only knows the age, so the
  // birth year can be one off. At the 1960 boundary this returns 73, because
  // planning for the earlier year is the mistake that costs nothing.
  function rmdStartAge(age, now) {
    if (typeof age !== 'number' || !isFinite(age)) return 73;
    return (now || new Date()).getFullYear() - age > 1960 ? 75 : 73;
  }

  window.TB = window.TB || {};
  window.TB.taxRules = {
    japanTaxStart, current, isResident, shareOfYear, conversionTaxed,
    finishBy, conversionYears, rmdStartAge, daysBetween, isoOf,
  };
})();
