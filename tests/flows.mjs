/* Flow tests for the built site: what a person does on each page, beyond "it opens".
   Order-book grouping, a swap quote on Elysium, lending markets, the vault list and its modal,
   and the deposit dialog on every source chain. Reads live data; signs nothing.
   Usage: node tests/flows.mjs [port]   (run from the repo root after build.py)
          SMOKE_URL=https://enterhalcyon.markets/ node tests/flows.mjs   (the live site) */
import { chromium } from 'playwright';
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const PORT = +(process.argv[2] || 8798);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const LIVE = process.env.SMOKE_URL;
const server = LIVE ? { close() {} } : http.createServer(async (req, res) => {
  let p = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try { if ((await stat(p)).isDirectory()) p = join(p, 'index.html'); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end('not found'); }
}).listen(PORT);
const BASE = LIVE ? LIVE.replace(/\/?$/, '/') : `http://localhost:${PORT}/`;
// a public address with a Hyperliquid account; used read-only, nothing is signed
const VIEW = '0x2b804617c6f63c040377e95bb276811747006f4b';

const fails = [];
const fail = (m) => { fails.push(m); console.log('  FAIL ' + m); };
const ok = (m) => console.log('  ok   ' + m);
const check = (cond, good, bad) => (cond ? ok(good) : fail(bad || good));
const IGNORE = /privy|status of 403|frame-ancestors|Failed to load resource/i;
async function until(p, fn, ms = 25000, arg) { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg).catch(() => false)) return true; await p.waitForTimeout(500); } return false; }
const go = (p, h) => p.evaluate((x) => { location.hash = x; }, h);

const browser = await chromium.launch();
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(() => { try { localStorage.setItem('halcyon.ack.v1', '1'); } catch (e) {} });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !IGNORE.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
  await p.goto(BASE + '#/app/perps');

  console.log('order books');
  await until(p, () => document.querySelectorAll('#pGrp option').length > 1);
  const grp = await p.$$eval('#pGrp option', (o) => o.map((x) => x.value));
  check(grp.length > 1, 'perps book offers ' + grp.length + ' price steps', 'perps book has no grouping options');
  if (grp.length > 1) {
    const before = await p.$eval('#bookView', (e) => e.innerText);
    await p.selectOption('#pGrp', grp[grp.length - 1]);
    check(await until(p, (b) => { const t = document.querySelector('#bookView').innerText; return t !== b && /\d/.test(t); }, 15000, before), 'perps book regroups on the widest step', 'perps book did not change after regrouping');
  }
  await go(p, '#/app/spot');
  await until(p, () => document.querySelectorAll('#spGrp option').length > 1 && document.querySelectorAll('#spAsks .row2').length > 0);
  const sg = await p.$$eval('#spGrp option', (o) => o.map((x) => x.value));
  if (sg.length > 1) {
    await p.selectOption('#spGrp', sg[sg.length - 1]);
    check(await until(p, () => document.querySelectorAll('#spAsks .row2').length > 0, 15000), 'spot book regroups and keeps rows', 'spot book empty after regrouping');
  } else fail('spot book has no grouping options');

  console.log('swap');
  await go(p, '#/app/swap');
  await until(p, () => !!document.querySelector('#swChains [data-c="99901"]'));
  await p.click('#swChains [data-c="99901"]');
  await p.waitForTimeout(4000);
  await p.fill('#swIn', '5');
  check(await until(p, () => +(document.querySelector('#swOut').value || document.querySelector('#swOut').textContent || '').replace(/[^\d.]/g, '') > 0, 30000), 'Elysium swap gets a LI.FI quote', 'no swap quote on Elysium');

  console.log('lending');
  await go(p, '#/app/borrow');
  check(await until(p, () => document.querySelectorAll('#bwMkts [data-pick]').length >= 3), 'Aave markets on Arbitrum load', 'Aave markets never loaded');
  await p.click('#bwChains [data-c="999"]');
  check(await until(p, () => document.querySelectorAll('#bwMkts [data-pick]').length >= 3), 'HyperLend markets on HyperEVM load', 'HyperLend markets never loaded');
  const ely = await p.evaluate(async () => ({ n: (await HAave.markets(99901)).length, hidden: document.querySelector('#bwChains [data-c="99901"]').hidden }));
  check(ely.hidden === (ely.n === 0), 'Elysium tab ' + (ely.hidden ? 'hidden, pool empty' : 'shown, ' + ely.n + ' markets'), 'Elysium tab visibility does not match the pool (' + ely.n + ' markets)');

  console.log('vaults');
  await go(p, '#/app/earn');
  check(await until(p, () => document.querySelectorAll('#vxTbl [data-open]').length > 10), 'vault list loads', 'vault list empty');
  await p.fill('#vxQ', 'zzzz-no-such-vault');
  check(await until(p, () => document.querySelectorAll('#vxTbl [data-open]').length === 0, 5000), 'vault search filters', 'vault search does not filter');
  await p.fill('#vxQ', '');
  await until(p, () => document.querySelectorAll('#vxTbl [data-open]').length > 10, 5000);
  await p.click('#vxTbl [data-open]');
  check(await until(p, () => /\S/.test(document.querySelector('#mdlT')?.textContent || '') && document.querySelector('.modal')), 'vault opens in a modal', 'vault modal never opened');
  await p.keyboard.press('Escape');

  console.log('deposit');
  await go(p, '#/app/perps');
  // Privy resets the address while it starts; give it time, then pose as a read-only address
  await until(p, () => !!window.HWallet, 20000); await p.waitForTimeout(9000);
  await p.evaluate((a) => { HWallet.address = a; }, VIEW);
  await p.click('#dpBtn');
  check(await until(p, () => document.querySelectorAll('#dpCh [data-c]').length === 6, 8000), 'deposit offers six source chains', 'deposit chain list is wrong');
  for (const c of ['42161', '999', '99901']) {
    await p.click('#dpCh [data-c="' + c + '"]');
    await p.waitForTimeout(3000);
    await p.fill('#dpAmt', '20');
    check(await until(p, () => /\d/.test(document.querySelector('#dpOut')?.textContent || ''), 30000), 'deposit from chain ' + c + ' gets a route', 'no deposit route from chain ' + c);
  }
  await p.fill('#dpAmt', '5');
  check(await until(p, () => /Minimum is \$10/.test(document.querySelector('#dpGo')?.textContent || ''), 5000), 'deposit refuses under $10', 'deposit allowed under $10');

  errs.length ? fail('errors: ' + errs.slice(0, 5).join(' | ')) : ok('no JavaScript errors');
} catch (e) { fail('crashed: ' + e.message); }
await browser.close(); server.close();
console.log(fails.length ? '\n' + fails.length + ' failed' : '\nall flows passed');
process.exit(fails.length ? 1 : 0);
