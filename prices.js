/* Halcyon price feed: snapshot baked in at build time, refreshed live from CoinGecko on load. */
(function () {
  var S = __SNAP__;           // { BTC: { p, ch, v, hi, lo }, ... }
  var IDS = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', HYPE: 'hyperliquid', ARB: 'arbitrum', KITE: 'kite-2', PURR: 'purr-2', DRIFT: 'drift-protocol', USDC: 'usd-coin' };
  window.HPRICE = S;
  window.HPRICE_AT = __SNAP_AT__;
  window.HPRICE_LIVE = false;
  window.HLIVE = new Promise(function (res) {
    var done = false, fin = function (v) { if (!done) { done = true; res(v); } };
    setTimeout(function () { fin(false); }, 2500);
    if (!window.fetch) return fin(false);
    var ids = Object.keys(IDS).map(function (k) { return IDS[k]; }).join(',');
    fetch('https://api.coingecko.com/api/v3/simple/price?ids=' + ids + '&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true')
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        if (done) return;
        Object.keys(IDS).forEach(function (k) {
          var x = d[IDS[k]]; if (!x || !x.usd) return;
          S[k].p = k === 'USDC' ? 1 : x.usd;
          if (x.usd_24h_change != null) S[k].ch = x.usd_24h_change;
          if (x.usd_24h_vol) S[k].v = x.usd_24h_vol;
        });
        window.HPRICE_LIVE = true; window.HPRICE_AT = Date.now();
        fin(true);
      })
      .catch(function () { fin(false); });
  });
})();
