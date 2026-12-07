/* app/15-spot.js: Spot on Hyperliquid: same exchange and trading key as perps, no leverage. */
  /* =====================================================================
     SPOT — Hyperliquid's spot order book, signed with the trading key
     ===================================================================== */
  var SP = { mkts: [], by: {}, coin: null, side: 'buy', ot: 'market', tf: '1h', cs: [], book: null, mids: {}, st: null, orders: [], tab: 'bal', busy: false, timers: [], grp: null };
  var SP_FEE = { taker: .0007, maker: .0004 }; // Hyperliquid's base-tier spot fees
  function spCur() { return SP.by[SP.coin]; }
  function spName(m) { return m ? m.base + '/' + m.quote : '—'; }
  function spPx(m) { var x = SP.mids[m.coin]; return x ? +x : +(m.midPx || m.markPx || 0); }
  function spCh(m) { var p = spPx(m), o = +m.prevDayPx; return o ? (p / o - 1) * 100 : 0; }
  function spIc(m, cls) { return HP[m.base] || HP[ICMAP[m.base]] || HP[m.base.replace(/^U/, '')] ? aIc(HP[m.base] ? m.base : ICMAP[m.base] || m.base.replace(/^U/, ''), cls) : '<span class="ic icw ' + (cls || '') + '" data-l="' + m.base[0] + '"></span>'; }
  function spBal(token) {
    var b = SP.st && SP.st.balances.filter(function (x) { return x.coin === token; })[0];
    return b ? { total: +b.total, free: +b.total - +b.hold } : { total: 0, free: 0 };
  }

  async function spLoadMarkets() {
    var l = await hl().spotMarkets();
    SP.mkts = l.filter(function (m) { return +m.dayNtlVlm > 0 && (m.midPx || m.markPx); }).sort(function (a, b) { return +b.dayNtlVlm - +a.dayNtlVlm; });
    SP.by = {}; l.forEach(function (m) { SP.by[m.coin] = m; });
    if (!SP.coin) {
      var saved = null; try { saved = localStorage.getItem('halcyon.spot'); } catch (e) {}
      var hype = SP.mkts.filter(function (m) { return m.base === 'HYPE' && m.quote === 'USDC'; })[0];
      SP.coin = saved && SP.by[saved] ? saved : (hype || SP.mkts[0]).coin;
    }
  }
  async function spMids() { try { SP.mids = await hl().info.allMids(); } catch (e) {} if (curPage === 'spot') { spHeader(); spSummary(); } }
  async function spCandles() {
    var ms = { '15m': 9e5, '1h': 36e5, '4h': 144e5, '1d': 864e5 }[SP.tf], end = Date.now(), coin = SP.coin;
    try {
      var raw = await hl().info.candleSnapshot({ coin: coin, interval: SP.tf, startTime: end - ms * 120, endTime: end });
      if (coin !== SP.coin) return;
      SP.cs = raw.map(function (c) { return { t: c.t, o: +c.o, h: +c.h, l: +c.l, c: +c.c, v: +c.v }; }).slice(-90);
    } catch (e) { SP.cs = []; }
    spChart();
  }
  function spChart() {
    var box = $('#spChart'); if (!box || !box.clientWidth) return;
    if (SP.cs.length < 2) { var o = $('svg', box); if (o) o.remove(); $('#spOhlc').textContent = SP.coin ? 'No trades in this range' : ''; return; }
    candleChart(box, SP.cs, SP.tf, '#spOhlc');
  }
  // order book grouping: Hyperliquid merges levels by significant figures (5 with a step of 1, 2 or 5, then 4, 3, 2)
  function spGrpOpts(px) {
    if (!px) return [];
    var e = Math.floor(Math.log10(px)), out = [];
    [[5, 1], [5, 2], [5, 5], [4], [3], [2]].forEach(function (g) {
      var step = Math.pow(10, e - g[0] + 1) * (g[1] || 1);
      out.push({ n: g[0], mt: g[1], step: step });
    });
    return out;
  }
  function spGrpRender() { grpRender($('#spGrp'), SP.book, SP.grp); }
  // shared by the perps and spot books: fill the menu for this price level, read a choice, add it to a book request
  function grpParse(sel) { if (!sel.value) return null; var v = sel.value.split('/'); return { n: +v[0], mt: v[1] ? +v[1] : 0, d: Math.max(0, -Math.floor(Math.log10(+sel.options[sel.selectedIndex].textContent.replace(/,/g, '')) + 1e-9)) }; }
  function grpQuery(q, g) { if (g) { q.nSigFigs = g.n; if (g.mt && g.mt !== 1) q.mantissa = g.mt; } return q; }
  function grpRender(sel, b, grp) {
    if (!sel) return;
    var px = b && b.levels[1][0] ? +b.levels[1][0].px : 0, opts = spGrpOpts(px);
    var key = String(grp ? grp.n + '/' + (grp.mt || '') : '');
    if (sel.dataset.e === String(px ? Math.floor(Math.log10(px)) : '') && sel.options.length) return;
    sel.dataset.e = px ? Math.floor(Math.log10(px)) : '';
    sel.innerHTML = '<option value="">Every level</option>' + opts.map(function (o) { var v = o.n + '/' + (o.mt || ''); return '<option value="' + v + '"' + (v === key ? ' selected' : '') + '>' + fmt(o.step, Math.max(0, -Math.floor(Math.log10(o.step)))) + '</option>'; }).join('');
  }
  async function spBook() {
    var coin = SP.coin; if (!coin) return;
    var q = grpQuery({ coin: coin }, SP.grp);
    try { var b = await hl().info.l2Book(q); if (coin === SP.coin) { SP.book = b; spBookRows(); spGrpRender(); } } catch (e) {}
  }
  function spBookRows() {
    var b = SP.book, m = spCur(); if (!b || !m) return;
    var bids = b.levels[0].slice(0, 11), asks = b.levels[1].slice(0, 11);
    if (!bids.length || !asks.length) { $('#spAsks').innerHTML = ''; $('#spBids').innerHTML = '<div class="empty">The book is empty.</div>'; return; }
    var d = SP.grp ? SP.grp.d : dec(+asks[0].px), sd = Math.min(m.szDecimals, 4), ta = 0, tb = 0, a = [], bb = [];
    asks.forEach(function (l) { ta += +l.sz; a.push([+l.px, +l.sz, ta]); });
    bids.forEach(function (l) { tb += +l.sz; bb.push([+l.px, +l.sz, tb]); });
    var mxT = Math.max(ta, tb);
    var row = function (cls, x) { return '<div class="row2 ' + cls + '" data-p="' + x[0] + '"><i style="width:' + (x[2] / mxT * 100) + '%"></i><span>' + fmt(x[0], d) + '</span><span>' + fmt(x[1], sd) + '</span><span>' + fmt(x[2], sd) + '</span></div>'; };
    $('#spAsks').innerHTML = a.reverse().map(function (x) { return row('a', x); }).join('');
    $('#spBids').innerHTML = bb.map(function (x) { return row('b', x); }).join('');
    var ba = +asks[0].px, bp = +bids[0].px, mid = (ba + bp) / 2;
    $('#spMid').textContent = fmt(mid, d);
    $('#spSprd').textContent = 'Spread ' + ((ba - bp) / mid * 100).toFixed(3) + '%';
  }
  async function spUser() {
    var a = hlUser(); if (!a) { SP.st = null; SP.orders = []; spRender(); return; }
    try {
      var r = await Promise.all([hl().spotState(a), hl().info.frontendOpenOrders({ user: a })]);
      if (a !== hlUser()) return;
      SP.st = r[0]; SP.orders = r[1].filter(function (o) { return SP.by[o.coin]; });
    } catch (e) { console.warn(e); }
    spRender();
  }
  function spHeader() {
    var m = spCur(); if (!m) return;
    var p = spPx(m), ch = spCh(m);
    $('#spPairIc').innerHTML = spIc(m); $('#spPairNm').textContent = spName(m);
    $('#spPx').textContent = fmt(p, dec(p)); $('#spCh').textContent = pct(ch); $('#spCh').className = ch >= 0 ? 'up' : 'down';
    $('#spVol').textContent = compact(+m.dayNtlVlm);
    var cap = +m.circulatingSupply * p; $('#spCap').textContent = cap ? compact(cap) : '—';
    $('#spPxU').textContent = m.quote; $('#spSzU').textContent = m.base;
  }
  function spPairs() {
    var q = ($('#spSearch').value || '').toUpperCase();
    $('#spTbl').innerHTML = '<thead><tr><th>Market</th><th>Price</th><th>24h</th><th>Volume</th></tr></thead><tbody>' + SP.mkts.filter(function (m) { return spName(m).toUpperCase().indexOf(q) > -1; }).slice(0, 80).map(function (m) {
      var p = spPx(m), ch = spCh(m);
      return '<tr data-pick="' + m.coin + '" style="cursor:pointer"><td><span class="nm">' + spIc(m, 'sm') + spName(m) + '</span></td><td>' + fmt(p, dec(p)) + '</td><td class="' + (ch >= 0 ? 'up' : 'down') + '">' + pct(ch) + '</td><td>' + compact(+m.dayNtlVlm) + '</td></tr>';
    }).join('') + '</tbody>';
  }
  function spSelect(coin) {
    if (!SP.by[coin]) return;
    SP.coin = coin; SP.book = null; SP.cs = []; SP.grp = null; $('#spGrp').dataset.e = 'x'; $('#spList').classList.remove('on');
    $('#spAsks').innerHTML = ''; $('#spBids').innerHTML = '';
    var m = spCur(); $('#spLim').value = String(+spPx(m).toPrecision(5));
    try { localStorage.setItem('halcyon.spot', coin); } catch (e) {}
    spHeader(); spSummary(); spBook(); spCandles();
  }
  function spSummary() {
    var m = spCur(), btn = $('#spGo'); if (!m || !btn) return;
    var buy = SP.side === 'buy', sz = num($('#spSz').value), px = SP.ot === 'limit' ? num($('#spLim').value) : spPx(m) * (buy ? 1.002 : .998);
    var qb = spBal(m.quote), bb = spBal(m.base), total = sz * px, fee = total * (SP.ot === 'limit' ? SP_FEE.maker : SP_FEE.taker);
    $('#spAvail').textContent = me() && SP.st ? (buy ? fmt(qb.free, 2) + ' ' + m.quote : amtStr(bb.free, m.szDecimals) + ' ' + m.base) : '—';
    $('#spTotal').textContent = total ? fmt(total, 2) + ' ' + m.quote : '—';
    $('#spFee').textContent = total ? '≈ ' + fmt(fee, total < 100 ? 4 : 2) + ' ' + m.quote : '—';
    $('#spLimWrap').style.display = SP.ot === 'limit' ? '' : 'none';
    $$('#spSide .sd').forEach(function (b) { b.classList.toggle('on', b.dataset.sd === SP.side); });
    btn.className = 'btn ' + (buy ? 'green' : ''); btn.style.background = buy ? '' : '#FF9A90';
    if (!me()) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; return; }
    btn.dataset.act = 'go';
    var bad = '';
    if (!sz) bad = 'Enter an amount';
    else if (SP.ot === 'limit' && !px) bad = 'Enter a price';
    else if (total < 10) bad = 'Minimum order is 10 ' + m.quote;
    else if (SP.st && buy && total > qb.free + 1e-9) bad = 'Not enough ' + m.quote;
    else if (SP.st && !buy && sz > bb.free + 1e-12) bad = 'Not enough ' + m.base;
    btn.disabled = SP.busy || !!bad;
    btn.textContent = SP.busy ? 'Signing…' : bad || (buy ? 'Buy ' : 'Sell ') + amtStr(sz, m.szDecimals) + ' ' + m.base;
  }
  function spRender() {
    spSummary();
    var conn = !!me(), h = '';
    $('#spCBal').textContent = SP.st ? SP.st.balances.filter(function (b) { return +b.total > 0; }).length : 0;
    $('#spCOrd').textContent = SP.orders.length;
    if (!conn) h = '<div class="empty">Connect a wallet to see your spot balances and orders.</div>';
    else if (!SP.st) h = '<div class="empty">Loading your spot account…</div>';
    else if (SP.tab === 'bal') {
      var bl = SP.st.balances.filter(function (b) { return +b.total > 0; });
      if (!bl.length) h = '<div class="empty">No spot balances yet. Move USDC from your perps balance to start.</div>';
      else h = '<table class="t"><thead><tr><th>Token</th><th>Total</th><th>Available</th><th>In orders</th><th>Value</th><th></th></tr></thead><tbody>' + bl.map(function (b) {
        var px = b.coin === 'USDC' ? 1 : spTokPx(b.coin), v = +b.total * px, mk = spMarketFor(b.coin);
        return '<tr><td><span class="nm">' + (mk ? spIc(mk) : aIc(b.coin)) + b.coin + '</span></td><td>' + fmt(+b.total, +b.total < 1 ? 6 : 4) + '</td><td>' + fmt(+b.total - +b.hold, +b.total < 1 ? 6 : 4) + '</td><td>' + (+b.hold ? fmt(+b.hold, 4) : '—') + '</td><td>' + (px ? usd(v) : '—') + '</td><td>' + (mk ? '<span class="acts"><button class="sbtn" data-sptrade="' + mk.coin + '">Trade</button></span>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>';
    } else {
      if (!SP.orders.length) h = '<div class="empty">No open spot orders.</div>';
      else h = '<table class="t"><thead><tr><th>Market</th><th>Side</th><th>Price</th><th>Size</th><th>Filled</th><th>Placed</th><th></th></tr></thead><tbody>' + SP.orders.map(function (o) {
        var m = SP.by[o.coin], d = dec(+o.limitPx), filled = +o.origSz - +o.sz;
        return '<tr><td><span class="nm">' + spIc(m, 'sm') + spName(m) + '</span></td><td class="' + (o.side === 'B' ? 'up' : 'down') + '">' + (o.side === 'B' ? 'Buy' : 'Sell') + '</td><td>' + fmt(+o.limitPx, d) + '</td><td>' + fmt(+o.origSz, Math.min(m.szDecimals, 4)) + ' ' + m.base + '</td><td>' + (filled ? fmt(filled / +o.origSz * 100, 0) + '%' : '—') + '</td><td>' + new Date(o.timestamp).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td><span class="acts"><button class="sbtn r" data-spcancel="' + o.coin + '" data-oid="' + o.oid + '">Cancel</button></span></td></tr>';
      }).join('') + '</tbody></table>';
    }
    $('#spBody').innerHTML = h;
  }
  function spMarketFor(token) { return SP.mkts.filter(function (m) { return m.base === token && m.quote === 'USDC'; })[0] || null; }
  // only price a token from a market that actually trades: a thin pair's last print can be anything
  var SP_MIN_VOL = 10000;
  function spTokPx(token) { var m = spMarketFor(token); return m && +m.dayNtlVlm >= SP_MIN_VOL ? spPx(m) : 0; }

  function spTransferDlg() {
    if (!me()) return connectWallet();
    var dir = 'toSpot';
    var b = modal('Move USDC', '<div class="fm"><p>Perps and spot keep separate USDC balances on Hyperliquid. Moving between them is instant and free, and your wallet signs it, because the trading key can&#39;t move funds.</p>' +
      '<div class="tabs2 sm" id="trDir" style="margin-bottom:10px"><button class="on" data-d="toSpot">Perps → Spot</button><button data-d="toPerp">Spot → Perps</button></div>' +
      field('trAmt', '<span>Amount</span><span class="lnk" id="trMax">Available —</span>', '', 'USDC') +
      '<button class="btn" id="trGo">Move USDC</button></div>');
    var perpFree = null;
    hl().info.clearinghouseState({ user: hlUser() }).then(function (cs) { perpFree = +cs.withdrawable; draw(); }).catch(function () {});
    function avail() { return dir === 'toSpot' ? perpFree : spBal('USDC').free; }
    function draw() {
      var av = avail(), v = num($('#trAmt').value), go = $('#trGo'); if (!go) return;
      $('#trMax').textContent = 'Available ' + (av == null ? '—' : fmt(av, 2));
      var bad = !v ? 'Enter an amount' : av != null && v > av + 1e-9 ? 'More than is available' : '';
      go.disabled = !!bad; go.textContent = bad || 'Move ' + fmt(v, 2) + ' USDC to ' + (dir === 'toSpot' ? 'spot' : 'perps');
    }
    tabs($('#trDir', b), function (x) { dir = x.dataset.d; draw(); });
    $('#trAmt', b).addEventListener('input', draw);
    $('#trMax', b).addEventListener('click', function () { var av = avail(); if (av != null) { $('#trAmt').value = String(Math.floor(av * 100) / 100); draw(); } });
    $('#trGo', b).addEventListener('click', async function () {
      var v = Math.floor(num($('#trAmt').value) * 1e6) / 1e6, go = $('#trGo');
      go.disabled = true; go.textContent = 'Confirm in your wallet…';
      try { await hl().usdClassTransfer(v, dir === 'toPerp'); closeModal(); toast('Moved ' + fmt(v, 2) + ' USDC to ' + (dir === 'toSpot' ? 'spot.' : 'perps.')); setTimeout(spUser, 800); }
      catch (e) { console.error(e); toast(errMsg(e)); draw(); }
    });
    draw();
  }

  async function spPlace() {
    var btn = $('#spGo');
    if (btn.dataset.act === 'connect') return connectWallet();
    var m = spCur(), buy = SP.side === 'buy', sz = num($('#spSz').value);
    SP.busy = true; spSummary();
    try {
      if (P.tradingOn !== true) { var on = await hl().isTradingEnabled(); if (!on) { toast('Approve the Halcyon trading key in your wallet. It can trade, never withdraw.'); await hl().enableTrading(); } P.tradingOn = true; }
      var st = await hl().spotOrder({ coin: m.coin, isBuy: buy, size: sz, price: num($('#spLim').value), type: SP.ot });
      var s0 = st && st[0], msg = s0 && s0.filled ? (buy ? 'Bought ' : 'Sold ') + fmt(+s0.filled.totalSz, Math.min(m.szDecimals, 4)) + ' ' + m.base + ' at ' + fmt(+s0.filled.avgPx, dec(+s0.filled.avgPx)) : s0 && s0.resting ? 'Order placed on the book.' : 'Order sent.';
      toast(msg); $('#spSz').value = '';
    } catch (e) { console.error(e); toast(errMsg(e)); }
    finally { SP.busy = false; spSummary(); setTimeout(spUser, 700); }
  }

  function initSpot() {
    tabs($('#spSide'), function (b) { SP.side = b.dataset.sd; spSummary(); });
    tabs($('#spOt'), function (b) { SP.ot = b.dataset.o; spSummary(); });
    tabs($('#spTf'), function (b) { SP.tf = b.dataset.tf; spCandles(); });
    $('#spGrp').addEventListener('change', function () { SP.grp = grpParse(this); spBook(); });
    tabs($('#spTabs'), function (b) { SP.tab = b.dataset.t; spRender(); });
    ['#spSz', '#spLim'].forEach(function (s) { $(s).addEventListener('input', spSummary); });
    $('#spPct').addEventListener('input', function (e) {
      var m = spCur(); rangeFill(e.target); if (!m || !SP.st) return;
      var f = +e.target.value / 100, px = SP.ot === 'limit' ? num($('#spLim').value) : spPx(m);
      var sz = SP.side === 'buy' ? (px ? spBal(m.quote).free * f / px * .998 : 0) : spBal(m.base).free * f;
      var k = Math.pow(10, m.szDecimals); $('#spSz').value = sz ? String(Math.floor(sz * k) / k) : ''; spSummary();
    });
    rangeFill($('#spPct'));
    $('#spUseMid').addEventListener('click', function () { var m = spCur(); if (m) { $('#spLim').value = String(+spPx(m).toPrecision(5)); spSummary(); } });
    $('#spPairBtn').addEventListener('click', function (e) { e.stopPropagation(); $('#spList').classList.toggle('on'); spPairs(); $('#spSearch').focus(); });
    $('#spList').addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { $('#spList').classList.remove('on'); });
    $('#spSearch').addEventListener('input', spPairs);
    $('#spTbl').addEventListener('click', function (e) { var tr = e.target.closest('[data-pick]'); if (tr) spSelect(tr.dataset.pick); });
    $('#pg-spot .ob2').addEventListener('click', function (e) { var r = e.target.closest('[data-p]'); if (!r) return; SP.ot = 'limit'; $$('#spOt button').forEach(function (b) { b.classList.toggle('on', b.dataset.o === 'limit'); }); $('#spLim').value = r.dataset.p; spSummary(); });
    $('#spGo').addEventListener('click', spPlace);
    $('#spMove').addEventListener('click', spTransferDlg);
    $('#spBody').addEventListener('click', async function (e) {
      var t = e.target.closest('[data-sptrade]'); if (t) { spSelect(t.dataset.sptrade); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var c = e.target.closest('[data-spcancel]'); if (!c) return;
      c.disabled = true;
      try { await hl().spotCancel(c.dataset.spcancel, +c.dataset.oid); toast('Order cancelled.'); } catch (er) { toast(errMsg(er)); }
      spUser();
    });
    drawers.spot = function () { spChart(); };
    whenHL(async function () {
      try { await spLoadMarkets(); } catch (e) { toast('Couldn\'t load Hyperliquid spot markets. Retrying…'); setTimeout(initSpotData, 5000); return; }
      initSpotData();
    });
    async function initSpotData() {
      if (!SP.mkts.length) { try { await spLoadMarkets(); } catch (e) { return setTimeout(initSpotData, 5000); } }
      spSelect(SP.coin); spUser(); spMids();
      setInterval(function () { if (curPage === 'spot') { spMids(); spBook(); } }, 3000);
      setInterval(function () { if (curPage === 'spot') spUser(); }, 15000);
      setInterval(function () { if (curPage === 'spot') spCandles(); }, 60000);
      onWallet(function () { spUser(); });
    }
  }
