#!/usr/bin/env node
/* The hosted demo and the download are the same file apart from the page counter.
 * Checks that the counter is allowed in the demo, absent from the download, and that
 * both carry the credit. Run after tools/test-build.js, which builds dist/. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const dist = fs.readFileSync(path.join(__dirname, '..', 'dist', 'taigan-bridge.html'), 'utf8');
const tool = path.join(__dirname, 'inject-demo-analytics.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-demo-'));
const file = path.join(dir, 'index.html');
let fail = 0;
const check = (label, ok) => { if (!ok) fail++; console.log(ok ? '  ✓' : '  ✗', label); };
const policy = (html) => html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/)[1];

fs.writeFileSync(file, dist);
execFileSync(process.execPath, [tool, file]);
const demo = fs.readFileSync(file, 'utf8');
check('the demo allows its counter to connect', /connect-src [^;]*https:\/\/taiganjp\.goatcounter\.com/.test(policy(demo)));
check('the demo allows the counter\'s image fallback', /img-src [^;]*https:\/\/taiganjp\.goatcounter\.com/.test(policy(demo)));
check('the download names no counter', !/goatcounter\.com/i.test(dist));
check('the download loads no outside font', !/fonts\.(googleapis|gstatic)\.com/.test(dist));
execFileSync(process.execPath, [tool, file]);
check('injecting twice changes nothing', fs.readFileSync(file, 'utf8') === demo);
fs.writeFileSync(file, '<html><body></body></html>');
check('a file without the policy is refused', spawnSync(process.execPath, [tool, file]).status !== 0);
const ld = JSON.parse(dist.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
check('structured data credits the author', ld.creditText === 'Benjamin Eichhorn, TaiganJP' && !!ld.license && !!ld.copyrightHolder);
check('the footer credits the author', dist.includes('© 2026 Benjamin Eichhorn, TaiganJP. Free for personal use.</span>'));
check('no window is opened in a way that returns nothing', !/window\.open\(''\s*,\s*'_blank'\s*,\s*'[^']*noopener/.test(dist));
fs.rmSync(dir, { recursive: true });
console.log(fail ? '\n' + fail + ' failed' : '\nAll passed');
process.exit(fail ? 1 : 0);
