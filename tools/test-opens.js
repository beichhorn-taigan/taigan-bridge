#!/usr/bin/env node
/* Opens the built file in Chrome, the way a downloaded copy is opened, loads the sample
 * household, visits every screen in both languages and fails on any script error.
 * Nothing else here runs the app: a leftover name once broke every screen while all the
 * other tests passed. Needs no packages. CI machines have Chrome; on a computer without
 * it (or with CHROME unset and Chrome in an odd place) the test says so and is skipped. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/google/chrome/chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && fs.existsSync(p));
if (!chrome) {
  console.log('Chrome not found; set CHROME to run this test.');
  process.exit(process.env.CI ? 1 : 0);
}

// Every label the source asks for by name, to be looked up in both languages.
const keys = new Set();
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (!/\.(js|html)$/.test(f) || e.name === 'i18n.js') continue;
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/\bt\(\s*'([a-zA-Z]\w*\.[\w.]*\w)'\s*[,)]/g)) keys.add(m[1]);
    for (const m of s.matchAll(/data-i18n="([^"]+)"/g)) keys.add(m[1]);
  }
})(path.join(__dirname, '..', 'src'));

const HEAD = `<script>window.__errors = []; addEventListener('error', (e) => __errors.push(e.message));
addEventListener('unhandledrejection', (e) => __errors.push('promise: ' + e.reason));</script>`;
const DRIVE = `<script>addEventListener('load', async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const done = [];
  const tabs = new Set();
  const say = (r) => { const p = document.createElement('pre'); p.id = 'result'; p.textContent = JSON.stringify(r); document.body.replaceChildren(p); };
  try {
    await wait(50);
    const setup = document.getElementById('tb-view').textContent.length;
    TB.state.import(JSON.stringify(TB.sampleData.buildSampleState('sofa')));
    for (const lang of ['en', 'ja']) {
      TB.i18n.setLang(lang);
      for (const k of ${JSON.stringify([...keys])}) if (TB.i18n.t(k) === k) __errors.push('no ' + lang + ' text for ' + k);
      for (const view of ['dashboard', 'about', ...Object.keys(TB.modules)]) {
        window.dispatchEvent(new PopStateEvent('popstate', { state: { tbView: view } }));
        await wait(5);
        // Its tabs too (.tb-tabs: FBAR, SOFA, projections, health); a label with no text shows its code name.
        for (let i = 0; i < 20; i++) {
          const box = document.querySelector('#tb-view input[type="checkbox"]');
          if (view === 'sofa-roth' && i === 0 && box && !document.querySelector('#tb-view .tb-tabs')) { box.click(); await wait(5); }
          const ok = [...document.querySelectorAll('button')].find((b) => /^(I understand|理解)/.test(b.textContent.trim()));
          if (ok) { ok.click(); await wait(5); }
          const walk = document.createTreeWalker(document.getElementById('tb-view'), NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) { const raw = /(^|\\s)[a-z]\\w*\\.\\w+\\.[\\w.]*[a-z_]\\w*(?=\\s|$)/.exec(walk.currentNode.data); if (raw && !/www|http|@|[.](com|gov|jp|org)/.test(raw[0])) __errors.push(lang + ' ' + view + ' shows a code name: ' + raw[0].trim()); }
          const tab = document.querySelectorAll('#tb-view .tb-tabs button')[i];
          if (!tab) break;
          tab.click();
          tabs.add(view + i);
          await wait(5);
        }
        done.push([lang + ' ' + view, document.getElementById('tb-view').textContent.length]);
      }
    }
    say({ setup, done, tabs: tabs.size, errors: __errors });
  } catch (e) { say({ setup: 0, done, tabs: 0, errors: __errors.concat(String(e)) }); }
});</script>`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-open-'));
const file = path.join(dir, 'bridge.html');
const html = fs.readFileSync(path.join(__dirname, '..', 'dist', 'taigan-bridge.html'), 'utf8');
const end = html.lastIndexOf('</body>');
fs.writeFileSync(file, html.slice(0, end).replace('<head>', () => '<head>' + HEAD) + DRIVE + html.slice(end));
const run = spawnSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
  '--user-data-dir=' + path.join(dir, 'profile'), '--host-resolver-rules=MAP * ~NOTFOUND',
  '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(file).href],
{ encoding: 'utf8', timeout: 90000, maxBuffer: 1 << 26 });
try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* Chrome may still hold it on Windows */ }

const m = /<pre id="result">([\s\S]*?)<\/pre>/.exec(run.stdout || '');
if (!m) { console.error('The app never finished opening.', (run.stderr || '').slice(0, 500)); process.exit(1); }
const r = JSON.parse(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
const blank = r.done.filter(([, n]) => n < 40).map(([v]) => v);
console.log('  first-run setup: ' + (r.setup > 40 ? 'shown' : 'BLANK'));
console.log('  screens opened: ' + r.done.length + ', tabs: ' + r.tabs + (blank.length ? ', blank: ' + blank.join(', ') : ''));
for (const e of new Set(r.errors)) console.log('  ✗ ' + e);
const ok = r.setup > 40 && r.done.length >= 50 && r.tabs >= 20 && !blank.length && !r.errors.length;
console.log(ok ? 'All passed' : 'FAILED');
process.exit(ok ? 0 : 1);
