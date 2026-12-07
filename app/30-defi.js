/* app/30-defi.js: Helpers shared by Borrow, Earn, OTC and Rewards. */
  /* =====================================================================
     BORROW, EARN, OTC, REWARDS — on Aave v3, Hyperliquid vaults, CoW Protocol
     and Hyperliquid referrals. Halcyon has no contract of its own.
     ===================================================================== */
  var CNAME = { 42161: 'Arbitrum', 8453: 'Base', 1: 'Ethereum', 999: 'HyperEVM', 99901: 'Elysium' };
  var ICMAP = { WETH: 'ETH', WBTC: 'BTC', cbBTC: 'BTC', UBTC: 'BTC', UETH: 'ETH', WHYPE: 'HYPE', USDT0: 'USDT' };
  function aIc(s, cls) { return HP[s] ? ic(s, cls) : HP[ICMAP[s]] ? ic(ICMAP[s], cls) : ic(s, cls); }
  function me() { return window.HWallet && HWallet.address; }
  function onWallet(fn) { whenHL(function () { HWallet.on(fn); }); }
  function amtStr(n, d) { return fmt(n, n === 0 ? 2 : n < 1 ? Math.min(d, 6) : n < 1000 ? 4 : 2); }
  // a float typed by the user, as token units, without float rounding surprises
  function unitsOf(v, d) { return toUnits(String(v), d); }
  async function run(st, render, fn, ok, after) {
    if (st.busy) return;
    st.busy = true; render();
    try { await fn(); if (ok) toast(ok); }
    catch (e) { console.error(e); toast(errMsg(e)); }
    finally { st.busy = false; render(); if (after) after(); }
  }
  function hfText(h) { return h === Infinity || h > 1e6 ? '∞' : h.toFixed(2); }
  function hfCls(h) { return h === Infinity || h >= 1.5 ? 'hf-ok' : h >= 1.1 ? 'hf-mid' : 'hf-bad'; }
