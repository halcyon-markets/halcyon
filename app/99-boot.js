/* app/99-boot.js: Landing figures, page router and the end of the shared closure. */
  /* landing page: today's Aave and HLP figures, read the same way the app reads them */
  (function landLive() {
    if (!document.querySelector('[data-lv]')) return;
    var set = function (k, t) { $$('[data-lv="' + k + '"]').forEach(function (e) { e.textContent = t; }); };
    whenHL(async function () {
      try {
        var r = await Promise.all([HAave.markets(42161), HAave.markets(8453)]);
        var ua = r[0].filter(function (x) { return x.s === 'USDC'; })[0], ub = r[1].filter(function (x) { return x.s === 'USDC'; })[0];
        set('bw-usdc-arb', ua.borrowApy.toFixed(2) + '%'); set('bw-usdc-base', ub.borrowApy.toFixed(2) + '%');
        set('bw-usdc-util', (ua.borrowed / ua.supplied * 100).toFixed(0) + '%');
        set('ea-usdc-arb', ua.supplyApy.toFixed(2) + '%'); set('ea-usdc-base', ub.supplyApy.toFixed(2) + '%');
        r[0].forEach(function (x) { set('bw-ltv-' + x.s, x.ltv ? x.ltv.toFixed(0) + '%' : 'not collateral'); });
      } catch (e) { console.warn(e); }
      try { (await HAave.markets(999)).forEach(function (x) { set('bw-hl-' + x.s, x.ltv ? x.ltv.toFixed(0) + '%' : 'not collateral'); }); } catch (e) { console.warn(e); }
      try {
        var v = (await hl().vault(HLP)).d, p = v.portfolio.filter(function (x) { return x[0] === 'day'; })[0], h = p && p[1].accountValueHistory;
        set('hlp-apr', (v.apr * 100).toFixed(1) + '%'); if (h && h.length) set('hlp-tvl', compact(+h[h.length - 1][1]));
      } catch (e) { console.warn(e); }
    });
  })();

  var curPage = null, INIT = { perps: initPerps, spot: initSpot, portfolio: initPortfolio, swap: initSwap, otc: initOtc, borrow: initBorrow, earn: initEarn, rewards: initRewards };
  // the token page exists only once HALCYON_CONFIG.token is filled in (app/37-token.js)
  if (TK.cfg) { INIT.token = initToken; $$('.app-tabs [data-p="token"]').forEach(function (a) { a.hidden = false; a.textContent = TK.cfg.ticker; }); }
  var liveState = 0, wantPage = null;
  window.HLIVE.then(function (ok) {
    if (ok) syncT();
    liveState = 1;
    var pill = $('.net'); if (pill) { pill.title = ok ? 'Live prices from CoinGecko' : 'Prices from the last snapshot'; pill.classList.toggle('live', ok); pill.innerHTML = '<i></i>Hyperliquid · Mainnet'; }
    document.body.classList.remove('px-wait');
    if (wantPage) { var w = wantPage; wantPage = null; show(w); }
  });
  function show(p) {
    if (!INIT[p]) p = 'perps';
    askAck();
    if (!liveState) { wantPage = p; $$('.app-page').forEach(function (x) { x.classList.toggle('on', x.id === 'pg-' + p); }); $$('.app-tabs a').forEach(function (a) { a.classList.toggle('on', a.dataset.p === p); }); document.body.classList.add('px-wait'); return; }
    $$('.app-page').forEach(function (x) { x.classList.toggle('on', x.id === 'pg-' + p); });
    $$('.app-tabs a').forEach(function (a) { a.classList.toggle('on', a.dataset.p === p); });
    if (!inited[p]) { inited[p] = 1; INIT[p](); }
    else if (p === 'swap' && S.want) setChain(S.want.chain);
    if (p === 'perps' || p === 'spot') initAccounts();
    curPage = p; window.scrollTo(0, 0);
    document.title = p[0].toUpperCase() + p.slice(1) + ' · Halcyon';
    requestAnimationFrame(function () { drawers[p] && drawers[p](); });
  }
  function hide() { curPage = null; }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (curPage && drawers[curPage]) drawers[curPage](); }, 120); });
  function twFade() { $$('.app-page.on .tw').forEach(function (t) { t.classList.toggle('more', t.scrollWidth - t.clientWidth - t.scrollLeft > 4); }); }
  document.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('tw')) twFade(); }, true);
  setInterval(function () { if (curPage) twFade(); }, 1000);
  window.HApp = { show: show, hide: hide };
})();
