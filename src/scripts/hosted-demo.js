/* Taigan Bridge — hosted-demo.js
 *
 * Adapts the app's behavior when it's running as a hosted preview
 * (e.g., on taiganjp.com/tools/taigan-bridge) rather than as
 * a downloaded local file. The hosted version is for evaluation
 * only — users shouldn't enter real financial data into a copy of
 * the app they don't own.
 *
 * Two behaviors when hosted:
 *
 *   1. A "LIVE DEMO" notice at the very top of every page, with a
 *      "Download" button. It is written in src/index.html so that it
 *      is there from the first paint; this file only translates it.
 *
 *   2. Force-load a sample profile on first visit (when localStorage
 *      has no Taigan Bridge state OR has user-entered onboarding
 *      that isn't from the demo). This guarantees the user lands on
 *      a populated, exploration-ready state and can't accidentally
 *      start entering their own info into the hosted version.
 *
 * Detection: see isHostedDemo() in src/index.html. Any http(s) address
 * other than localhost counts as hosted.
 *
 * The script is a no-op when the page is opened via file:// (the
 * downloaded, intended-for-real-use mode).
 */
(function () {
  'use strict';

  // The page itself answers this, in the small script right after <body>,
  // because the notice has to be drawn before this file has loaded.
  if (!window.TB || !TB.hostedDemo || !TB.hostedDemo.isHostedDemo()) return;

  // ─── Force-load demo state if user has nothing useful loaded ───────
  // Runs BEFORE the banner is painted so the page lands in the
  // populated demo state on first visit. Uses sample-data.js's
  // buildSampleState builder and TB.state.import directly to avoid
  // the confirm() dialog that loadInteractive() would trigger.
  function ensureDemoLoaded() {
    if (!window.TB || !TB.state || !TB.sampleData) return;
    // Already in a demo profile? Leave it alone — user may have
    // picked a different one to explore.
    if (TB.sampleData.isDemoActive && TB.sampleData.isDemoActive()) return;
    // No state at all (fresh visit) — load the SOFA profile as the
    // default landing experience.
    const raw = (() => {
      try { return localStorage.getItem(TB.state.STORAGE_KEY); }
      catch (_) { return null; }
    })();
    let shouldLoad = false;
    if (!raw) {
      shouldLoad = true;
    } else {
      try {
        const parsed = JSON.parse(raw);
        // User entered onboarding info that isn't from a demo —
        // overwrite it with the SOFA profile. On the hosted version
        // user-entered data is unsafe (wrong account, mixed with
        // demo data, no guarantee of persistence).
        if (parsed && parsed.onboarding && parsed.onboarding.complete && !parsed._demo) {
          shouldLoad = true;
        }
      } catch (_) {
        shouldLoad = true;
      }
    }
    if (!shouldLoad) return;
    try {
      const state = TB.sampleData.buildSampleState('sofa');
      TB.state.import(JSON.stringify(state));
    } catch (e) {
      console.warn('[hosted-demo] failed to auto-load demo:', e && e.message);
    }
  }

  function boot() {
    try { ensureDemoLoaded(); } catch (_) { /* never block the page */ }
    // The notice is in the page already, in English: show it in the saved language.
    try { TB.i18n.applyDom(document.querySelector('.tb-hosted-banner')); } catch (_) { /* English stays */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
