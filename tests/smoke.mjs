/* Smoke test for the built site. Serves site/ and opens every page in Chromium.
   Fails on: a JavaScript error, a Content-Security-Policy violation, a page that never shows
   live Hyperliquid prices, or anything sideways-scrolling on a phone.
   Usage: node tests/smoke.mjs [port]   (run from the repo root after build.py)
          SMOKE_URL=https://enterhalcyon.markets/ node tests/smoke.mjs   (the live site) */
import { chromium } from 'playwright';
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const PORT = +(process.argv[2] || 8799);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };
// SMOKE_URL=https://enterhalcyon.markets/ checks the live site instead of site/
const LIVE = process.env.SMOKE_URL;
const server = LIVE ? { close() {} } : http.createServer(async (req, res) => {
  let p = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try { if ((await stat(p)).isDirectory()) p = join(p, 'index.html'); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end('not found'); }
}).listen(PORT);

const BASE = LIVE ? LIVE.replace(/\/?$/, '/') : `http://localhost:${PORT}/`;
const PAGES = ['perps', 'spot', 'swap', 'otc', 'borrow', 'earn', 'rewards', 'portfolio'];
const fails = [];
const fail = (m) => { fails.push(m); console.log('  FAIL ' + m); };
const ok = (m) => console.log('  ok   ' + m);
// Privy refuses to run from localhost; its own console errors are not ours
const IGNORE = /privy|status of 403|frame-ancestors|Failed to load resource/i;

async function page(browser, vp) {
  const p = await browser.newPage({ viewport: vp });
  await p.addInitScript(() => {
    try { localStorage.setItem('halcyon.ack.v1', '1'); } catch (e) {}
    window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
  });
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !IGNORE.test(m.text())) p.errs.push('console: ' + m.text().slice(0, 200)); });
  return p;
}
async function until(p, fn, ms = 20000, arg) { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(fn, arg).catch(() => false)) return true; await p.waitForTimeout(500); } return false; }

const browser = await chromium.launch();
try {
  console.log('desktop');
  const p = await page(browser, { width: 1440, height: 900 });
  await p.goto(BASE);
  (await until(p, () => /\d/.test((document.querySelector('[data-lv="bw-usdc-arb"]') || {}).textContent || ''))) ? ok('landing reads live Aave rates') : fail('landing never showed live Aave rates');
  for (const pg of PAGES) {
    await p.evaluate((h) => { location.hash = h; }, '#/app/' + pg);
    const shown = await until(p, (id) => document.querySelector('#pg-' + id)?.classList.contains('on'), 10000, pg).catch(() => false);
    shown ? ok(pg + ' opens') : fail(pg + ' never opened');
    await p.waitForTimeout(2500);
  }
  await p.evaluate(() => { location.hash = '#/app/perps'; });
  (await until(p, () => /\d/.test(document.querySelector('#pPx')?.textContent || ''))) ? ok('perps shows a live price') : fail('perps price never loaded');
  await p.evaluate(() => { location.hash = '#/app/spot'; });
  (await until(p, () => /\d/.test(document.querySelector('#spPx')?.textContent || '') && document.querySelectorAll('#spAsks .row2').length > 0)) ? ok('spot shows a price and an order book') : fail('spot never loaded');
  await p.evaluate(() => { location.hash = '#/docs'; });
  await p.waitForTimeout(800);
  const csp = await p.evaluate(() => window.__csp);
  csp.length ? fail('CSP violations: ' + csp.join(', ')) : ok('no CSP violations');
  p.errs.length ? fail('errors on desktop: ' + p.errs.slice(0, 5).join(' | ')) : ok('no JavaScript errors');

  console.log('phone');
  const m = await page(browser, { width: 390, height: 844 });
  for (const h of ['', '#/app/perps', '#/app/spot', '#/app/portfolio', '#/docs']) {
    await m.goto(BASE + h); await m.waitForTimeout(3500);
    const over = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    over > 1 ? fail((h || 'landing') + ' scrolls sideways by ' + over + 'px') : ok((h || 'landing') + ' fits the screen');
  }
  m.errs.length ? fail('errors on phone: ' + m.errs.slice(0, 5).join(' | ')) : ok('no JavaScript errors');

  console.log('files');
  for (const f of ['manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml', 'icons/icon-512.png', 'terms.html', 'privacy.html', '404.html', 'og.jpg', 'CNAME', 'vaults.json']) {
    const r = await fetch(BASE + f); r.ok ? ok(f) : fail(f + ' is missing');
  }
} finally { await browser.close(); server.close(); }

console.log(fails.length ? `\n${fails.length} check(s) failed` : '\nall checks passed');
process.exit(fails.length ? 1 : 0);
