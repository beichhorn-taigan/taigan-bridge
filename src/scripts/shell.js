/* Taigan Bridge — shell.js
 *
 * Things every page shares, kept out of the modules:
 *   - the bar under the header: back to the dashboard, and "Jump to"
 *   - names for form fields that have none, for screen readers
 *   - moving saved ages forward when the year changes
 */
(function () {
  'use strict';

  // ----- Ages ----------------------------------------------------------
  // Ages are typed once and saved. Without this, someone who entered 58 in
  // 2026 is still 58 in 2030, and every retirement date slips a year at a
  // time. `age_year` records the year an age was true for.
  function rollAge(rec, field, year, birthYear) {
    if (!rec || typeof rec[field] !== 'number') return false;
    if (rec.age_year == null) {
      // Saved before this existed. Move it only when the birth year proves it
      // is out of date (one year lower is normal before a birthday).
      const should = birthYear ? year - birthYear : null;
      if (should != null && rec[field] < should - 1) rec[field] = should;
      rec.age_year = year;
      return true;
    }
    if (rec.age_year >= year) return false;
    rec[field] += year - rec.age_year;
    rec.age_year = year;
    return true;
  }

  function rollAges(now) {
    const S = TB.state;
    const year = (now || new Date()).getFullYear();
    const by = parseInt(S.get('onboarding.answers.birth_year'), 10);
    const birthYear = by > 1900 && by <= year ? by : null;
    const inputs = S.get('projections.inputs');
    if (rollAge(inputs, 'current_age', year, birthYear)) S.set('projections.inputs', inputs);
    const scenarios = S.get('projections.scenarios') || [];
    let moved = false;
    scenarios.forEach((s) => { if (rollAge(s.inputs, 'current_age', year, birthYear)) moved = true; });
    if (moved) S.set('projections.scenarios', scenarios);
    const prefs = S.get('health_tracker.preferences');
    if (rollAge(prefs, 'age', year, birthYear)) S.set('health_tracker.preferences', prefs);
  }

  // ----- Names for unlabelled fields -----------------------------------
  function textOf(node) {
    return node ? (node.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }
  function nameFor(input) {
    const field = input.closest('.tb-field');
    const own = field && textOf(field.querySelector('.tb-field-label, label'));
    if (own) return own;
    // In a table: the column heading, then the row's first cell.
    const cell = input.closest('td');
    if (cell) {
      const table = cell.closest('table');
      const head = table && table.querySelectorAll('thead th')[cell.cellIndex];
      const row = cell.cellIndex > 0 ? textOf(cell.parentNode.cells[0]).slice(0, 60) : '';
      const name = [textOf(head), row].filter(Boolean).join(', ');
      if (name) return name;
    }
    // Otherwise the nearest text just before it.
    let node = input;
    for (let up = 0; up < 3 && node && node.id !== 'tb-view'; up++) {
      for (let p = node.previousElementSibling; p; p = p.previousElementSibling) {
        const txt = p.matches('input, select, textarea, button') ? '' : textOf(p);
        if (txt) return txt.slice(0, 100);
      }
      node = node.parentElement;
    }
    return input.placeholder || '';
  }
  function labelInputs(host) {
    host.querySelectorAll('input, select, textarea').forEach((i) => {
      if (i.type === 'hidden' || i.title || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby')) return;
      if (i.labels && i.labels.length) return;
      const name = nameFor(i);
      if (name) i.setAttribute('aria-label', name);
    });
    // A table that slides sideways on a phone has to be reachable by keyboard too.
    host.querySelectorAll('table:not([tabindex])').forEach((table) => {
      if (table.scrollWidth > table.clientWidth + 1 && getComputedStyle(table).overflowX === 'auto') table.setAttribute('tabindex', '0');
    });
  }

  // ----- Pop-up windows -------------------------------------------------
  // Every module builds its own window inside #tb-modal-root. Whichever one
  // opens, a screen reader hears that it's a window and what it's called, Tab
  // stays inside it, and focus goes back where it came from. Escape closes
  // the ones that are only for reading, named here: the pages behind the footer
  // links and the glossary. Any other window may hold something typed, or read
  // from a document by the AI, that closing would lose.
  const READING = '.tb-glossary-modal';
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
  function watchWindows() {
    const root = document.getElementById('tb-modal-root');
    if (!root || !window.MutationObserver) return;
    let cameFrom = null;
    let current = null;
    let reading = false;
    let footerClick = false;
    const visible = (e) => e.getClientRects().length > 0;
    const sync = () => {
      const open = root.lastElementChild;
      if (open === current) return;
      if (!current) cameFrom = lastFocus;
      current = open;
      reading = !!open && (footerClick || open.matches(READING));
      if (!open) {
        if (cameFrom && cameFrom.isConnected) cameFrom.focus({ preventScroll: true });
        cameFrom = null;
        return;
      }
      const box = open.querySelector('[role="dialog"]') || open.querySelector('.tb-modal') || open;
      if (!open.matches('[role="dialog"]')) {
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
      }
      const title = box.querySelector('h1, h2, h3');
      if (title && !box.getAttribute('aria-label') && !box.getAttribute('aria-labelledby')) box.setAttribute('aria-label', textOf(title));
      labelInputs(box);
      if (!open.contains(document.activeElement)) {
        box.setAttribute('tabindex', '-1');
        box.focus({ preventScroll: true });
      }
    };
    // By the time a window is in the page, the button that opened it may have lost focus.
    let lastFocus = null;
    document.addEventListener('focusin', (e) => { if (!root.contains(e.target)) lastFocus = e.target; });
    document.addEventListener('click', (e) => {
      footerClick = !!e.target.closest('.tb-footer a');
      if (footerClick) setTimeout(() => { footerClick = false; }, 0); // only the window this click opens
    }, true);
    new MutationObserver(sync).observe(root, { childList: true });
    document.addEventListener('keydown', (e) => {
      // Search opens on top of everything and handles its own keys.
      if (!current || !current.isConnected || document.querySelector('.tb-search-backdrop')) return;
      if (e.key === 'Escape') {
        if (!e.defaultPrevented && reading && !current.querySelector('input, select, textarea')) current.click();
        return;
      }
      if (e.key !== 'Tab') return;
      const all = Array.from(current.querySelectorAll(FOCUSABLE)).filter(visible);
      if (!all.length) return;
      const at = document.activeElement;
      const inside = current.contains(at) && all.includes(at);
      if (e.shiftKey && (!inside || at === all[0])) { e.preventDefault(); all[all.length - 1].focus(); }
      else if (!e.shiftKey && (!current.contains(at) || at === all[all.length - 1])) { e.preventDefault(); all[0].focus(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchWindows); else watchWindows();

  // ----- Bar under the header ------------------------------------------
  let onHome = null;
  let sections = [];
  let shown = '';

  function sectionTitle(card) {
    const h = card.querySelector('h2');
    if (!h) return '';
    const c = h.cloneNode(true);
    c.querySelectorAll('rt, rp, button, .tb-badge').forEach((x) => { if (!x.classList.contains('tb-glossary-term')) x.remove(); });
    return textOf(c).replace(/^[^\p{L}\p{N}§$¥(]+/u, '');
  }

  function buildBar() {
    const el = TB.utils.el;
    const main = document.getElementById('tb-main');
    const bar = el('div', { class: 'tb-pagebar', id: 'tb-pagebar', hidden: true },
      el('button', { type: 'button', class: 'tb-pagebar__home', onclick: () => onHome && onHome() }),
      el('select', { class: 'tb-pagebar__jump', onchange: (e) => {
        const card = sections[Number(e.target.value)];
        e.target.selectedIndex = 0;
        if (!card) return;
        const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
        card.setAttribute('tabindex', '-1');
        card.focus({ preventScroll: true });
      } }),
    );
    main.insertBefore(bar, main.firstChild);
    return bar;
  }

  // Called after every render. Cheap when nothing changed.
  function refresh(view) {
    const t = TB.i18n.t;
    const host = document.getElementById('tb-view');
    const bar = document.getElementById('tb-pagebar') || buildBar();
    const inApp = !!view && view !== 'dashboard' && TB.state.get('onboarding.complete') && !host.querySelector('.tb-wizard-progress');
    bar.hidden = !inApp;
    if (!inApp) { shown = ''; return; }
    const list = Array.from(host.querySelectorAll('.tb-card'))
      .filter((c) => !c.parentElement.closest('.tb-card'))
      .map((card) => ({ card, title: sectionTitle(card) }))
      .filter((s) => s.title);
    sections = list.map((s) => s.card);
    // On a phone the tabs slide sideways: keep the open one in view.
    host.querySelectorAll('.tb-tabs').forEach((tabs) => {
      const on = tabs.querySelector('[aria-pressed="true"]');
      if (on && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - 24;
    });
    const key = TB.i18n.getLang() + '|' + list.map((s) => s.title).join('|');
    if (key === shown) return;
    shown = key;
    bar.querySelector('.tb-pagebar__home').textContent = '← ' + t('nav.dashboard');
    const jump = bar.querySelector('.tb-pagebar__jump');
    jump.innerHTML = '';
    jump.setAttribute('aria-label', t('pagebar.jump'));
    jump.appendChild(new Option(t('pagebar.jump'), ''));
    list.forEach((s, i) => jump.appendChild(new Option(s.title, String(i))));
    jump.hidden = list.length < 3;
  }

  window.TB = window.TB || {};
  window.TB.shell = { rollAge, rollAges, labelInputs, refresh, setHome: (fn) => { onHome = fn; } };
})();
