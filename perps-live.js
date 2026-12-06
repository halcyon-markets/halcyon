  /* =====================================================================
     PERPS — live on Hyperliquid
     ===================================================================== */
  var TF_MS = { '1m': 6e4, '5m': 3e5, '15m': 9e5, '1h': 36e5, '4h': 144e5, '1d': 864e5 };
  var P = { coin: 'BTC', mkts: [], byName: {}, mids: {}, cs: [], tf: '15m', side: 'long', ot: 'market', lev: 10, book: null, trades: [], user: null, subs: [], levSet: {}, busy: false, tradingOn: null };
  function hl() { return window.HL; }
  function whenHL(cb) { if (window.HL) return cb(); window.addEventListener('hwallet-ready', function once() { window.removeEventListener('hwallet-ready', once); cb(); }); }
  function cur() { return P.byName[P.coin]; }
  function pxOf(m) { var mid = P.mids[m.name]; return mid ? +mid : +(m.midPx || m.markPx); }
  function chOf(m) { var p = pxOf(m), o = +m.prevDayPx; return o ? (p / o - 1) * 100 : 0; }
  function errMsg(e) { var s = (e && (e.shortMessage || e.message)) || String(e); return s.replace(/^.*?Error:\s*/, '').slice(0, 180); }

  async function loadMarkets() {
    var list = await hl().marketsSnapshot();
    P.mkts = list.filter(function (m) { return !m.isDelisted && m.markPx; });
    P.byName = {}; P.mkts.forEach(function (m) { P.byName[m.name] = m; });
    P.mkts.sort(function (a, b) { return +b.dayNtlVlm - +a.dayNtlVlm; });
  }
  async function loadCandles() {
    var ms = TF_MS[P.tf], end = Date.now(), coin = P.coin;
    var raw = await hl().info.candleSnapshot({ coin: coin, interval: P.tf, startTime: end - ms * 90, endTime: end });
    if (coin !== P.coin) return;
    P.cs = raw.map(function (c) { return { t: c.t, o: +c.o, h: +c.h, l: +c.l, c: +c.c, v: +c.v }; }).slice(-90);
    drawCandles();
  }
  function onCandle(c) {
    if (c.s !== P.coin || c.i !== P.tf || !P.cs.length) return;
    var k = { t: c.t, o: +c.o, h: +c.h, l: +c.l, c: +c.c, v: +c.v }, last = P.cs[P.cs.length - 1];
    if (last.t === k.t) P.cs[P.cs.length - 1] = k; else if (k.t > last.t) { P.cs.push(k); if (P.cs.length > 90) P.cs.shift(); }
    if (curPage === 'perps') drawCandles();
  }
  function drawCandles() {
    var box = $('#pChart'); if (!box.clientWidth) return;
    var m = mount(box), W = m.W, H = m.H, cs = P.cs, n = cs.length;
    if (!n) { m.s.innerHTML = '<text x="' + W / 2 + '" y="' + H / 2 + '" fill="#8E9AA1" font-size="13" text-anchor="middle">Loading chart…</text>'; return; }
    var padR = 76, volH = 56, d = dec(cs[n - 1].c);
    var mn = Infinity, mx = -Infinity, vmx = 0; cs.forEach(function (c) { mn = Math.min(mn, c.l); mx = Math.max(mx, c.h); vmx = Math.max(vmx, c.v); });
    var spn = (mx - mn) || mx * .01; mn -= spn * .06; mx += spn * .06;
    var ph = H - volH - 30, y = function (v) { return 10 + (mx - v) / (mx - mn) * ph; };
    var step = (W - padR - 10) / n, bw = Math.max(2, step * .62), out = '';
    for (var k = 0; k < 5; k++) { var gv = mn + (mx - mn) * (k + .5) / 5; out += '<line x1="0" x2="' + (W - padR) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" stroke="rgba(211,216,218,.06)"/><text x="' + (W - padR + 8) + '" y="' + (y(gv) + 4) + '" fill="#8E9AA1" font-size="11">' + fmt(gv, d) + '</text>'; }
    var every = Math.max(1, Math.round(n / (W < 500 ? 3 : 5)));
    for (k = 0; k < n; k += every) { var t = new Date(cs[k].t); out += '<text x="' + (8 + k * step) + '" y="' + (H - 8) + '" fill="#8E9AA1" font-size="11">' + (P.tf === '1d' || P.tf === '4h' ? t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : t.toTimeString().slice(0, 5)) + '</text>'; }
    cs.forEach(function (c, i) {
      var x = 8 + i * step, up = c.c >= c.o, col = up ? '#7FDDB0' : '#FF9A90', vh = vmx ? c.v / vmx * volH : 0;
      out += '<rect x="' + x + '" y="' + (H - 26 - vh) + '" width="' + bw + '" height="' + vh + '" fill="' + col + '" opacity=".18"/>';
      out += '<line x1="' + (x + bw / 2) + '" x2="' + (x + bw / 2) + '" y1="' + y(c.h) + '" y2="' + y(c.l) + '" stroke="' + col + '"/><rect x="' + x + '" y="' + y(Math.max(c.o, c.c)) + '" width="' + bw + '" height="' + Math.max(1, Math.abs(y(c.o) - y(c.c))) + '" fill="' + col + '" rx="1"/>';
    });
    var last = cs[n - 1].c, lc = last >= cs[n - 1].o ? '#7FDDB0' : '#FF9A90';
    out += '<line x1="0" x2="' + (W - padR) + '" y1="' + y(last) + '" y2="' + y(last) + '" stroke="' + lc + '" stroke-dasharray="2 4" opacity=".8"/><rect x="' + (W - padR + 2) + '" y="' + (y(last) - 10) + '" width="' + (padR - 4) + '" height="20" rx="4" fill="' + lc + '"/><text x="' + (W - padR + 8) + '" y="' + (y(last) + 4) + '" fill="#161B1F" font-size="11" font-weight="700">' + fmt(last, d) + '</text>';
    out += '<g class="xh" style="display:none"><line class="v" y1="0" y2="' + (H - 26) + '" stroke="rgba(238,240,238,.25)" stroke-dasharray="3 3"/><line class="h" x1="0" x2="' + (W - padR) + '" stroke="rgba(238,240,238,.25)" stroke-dasharray="3 3"/></g>';
    m.s.innerHTML = out;
    var xh = $('.xh', m.s);
    var setOhlc = function (c) { $('#ohlc').innerHTML = 'O <b>' + fmt(c.o, d) + '</b> H <b>' + fmt(c.h, d) + '</b> L <b>' + fmt(c.l, d) + '</b> C <b class="' + (c.c >= c.o ? 'up' : 'down') + '">' + fmt(c.c, d) + '</b>'; };
    setOhlc(cs[n - 1]);
    m.s.onmousemove = function (e) {
      var r = m.s.getBoundingClientRect(), mx2 = e.clientX - r.left, my = e.clientY - r.top, i = clamp(Math.floor((mx2 - 8) / step), 0, n - 1);
      xh.style.display = ''; $('.v', xh).setAttribute('x1', 8 + i * step + bw / 2); $('.v', xh).setAttribute('x2', 8 + i * step + bw / 2);
      $('.h', xh).setAttribute('y1', my); $('.h', xh).setAttribute('y2', my); setOhlc(cs[i]);
    };
    m.s.onmouseleave = function () { xh.style.display = 'none'; setOhlc(cs[n - 1]); };
  }
  function onBook(b) {
    if (b.coin !== P.coin) return;
    P.book = b; if (curPage === 'perps') bookRows();
  }
  function bookRows() {
    var b = P.book; if (!b) return;
    var bids = b.levels[0].slice(0, 11), asks = b.levels[1].slice(0, 11);
    if (!bids.length || !asks.length) return;
    var d = dec(+asks[0].px), szd = (cur() || {}).szDecimals || 2, ta = 0, tb = 0, a = [], bb = [];
    asks.forEach(function (l) { ta += +l.sz; a.push([+l.px, +l.sz, ta]); });
    bids.forEach(function (l) { tb += +l.sz; bb.push([+l.px, +l.sz, tb]); });
    var mxT = Math.max(ta, tb), sd = Math.min(szd, 4);
    var row = function (cls, x) { return '<div class="row2 ' + cls + '" data-p="' + x[0] + '"><i style="width:' + (x[2] / mxT * 100) + '%"></i><span>' + fmt(x[0], d) + '</span><span>' + fmt(x[1], sd) + '</span><span>' + fmt(x[2], sd) + '</span></div>'; };
    $('#asks2').innerHTML = a.reverse().map(function (x) { return row('a', x); }).join('');
    $('#bids2').innerHTML = bb.map(function (x) { return row('b', x); }).join('');
    var ba = +asks[0].px, bbp = +bids[0].px, mid = (ba + bbp) / 2;
    $('#midPx').textContent = fmt(mid, d);
    $('#sprd').textContent = 'Spread ' + fmt(ba - bbp, d) + ' (' + ((ba - bbp) / mid * 100).toFixed(3) + '%)';
  }
  function onTrades(list) {
    list.forEach(function (t) { if (t.coin === P.coin) P.trades.unshift({ p: +t.px, q: +t.sz, up: t.side === 'B', t: new Date(t.time).toTimeString().slice(0, 8) }); });
    P.trades = P.trades.slice(0, 30);
    if (curPage === 'perps' && $('#tradesView').style.display !== 'none') renderTrades();
  }
  function renderTrades() {
    var d = P.trades[0] ? dec(P.trades[0].p) : 2, sd = Math.min((cur() || {}).szDecimals || 2, 4);
    $('#tradeRows').innerHTML = P.trades.length ? P.trades.map(function (t) { return '<div class="row2 ' + (t.up ? 'b' : 'a') + '"><span>' + fmt(t.p, d) + '</span><span>' + fmt(t.q, sd) + '</span><span>' + t.t + '</span></div>'; }).join('') : '<div class="empty">Waiting for trades…</div>';
  }
  async function subscribeCoin() {
    P.subs.forEach(function (s) { try { s.unsubscribe(); } catch (e) {} }); P.subs = [];
    P.book = null; P.trades = []; $('#asks2').innerHTML = ''; $('#bids2').innerHTML = '<div class="empty">Loading order book…</div>'; renderTrades();
    var coin = P.coin, sc = hl().getSubs();
    try {
      P.subs.push(await sc.l2Book({ coin: coin }, onBook));
      P.subs.push(await sc.trades({ coin: coin }, onTrades));
      P.subs.push(await sc.candle({ coin: coin, interval: P.tf }, onCandle));
    } catch (e) {
      console.warn('websocket unavailable, polling', e);
      var poll = setInterval(async function () {
        if (coin !== P.coin) return clearInterval(poll);
        try { onBook(await hl().info.l2Book({ coin: coin })); } catch (er) {}
      }, 2500);
      P.subs.push({ unsubscribe: function () { clearInterval(poll); } });
    }
    hl().info.l2Book({ coin: coin }).then(onBook).catch(function () {});
    hl().info.recentTrades({ coin: coin }).then(function (t) { onTrades(t.slice().reverse()); }).catch(function () {});
  }

  /* ---------- account ---------- */
  async function loadUser() {
    var a = window.HWallet && HWallet.address;
    if (!a) { P.user = null; renderPos(); acct(); return; }
    try {
      var r = await Promise.all([hl().info.clearinghouseState({ user: a }), hl().info.frontendOpenOrders({ user: a }), hl().info.userFills({ user: a })]);
      if (a !== HWallet.address) return;
      P.user = { cs: r[0], orders: r[1], fills: r[2].slice(0, 40) };
    } catch (e) { console.warn(e); }
    renderPos(); acct(); summary();
  }
  function acct() {
    var u = P.user, box = $('#acctBox');
    if (!u) {
      $('#aEq').textContent = '—'; $('#aPnl').textContent = '—'; $('#aPnl').className = 'num'; $('#aUse').textContent = '—'; $('#aWd').textContent = '—'; $('#aUseBar').style.width = '0%';
      $('#availTx').textContent = '—'; box.classList.add('off'); return;
    }
    box.classList.remove('off');
    var ms = u.cs.marginSummary, eq = +ms.accountValue, used = +ms.totalMarginUsed, upnl = 0;
    u.cs.assetPositions.forEach(function (x) { upnl += +x.position.unrealizedPnl; });
    $('#aEq').textContent = usd(eq); $('#aPnl').textContent = (upnl >= 0 ? '+' : '') + usd(upnl); $('#aPnl').className = 'num ' + (upnl >= 0 ? 'up' : 'down');
    var pc = eq > 0 ? used / eq * 100 : 0; $('#aUse').textContent = pc.toFixed(1) + '%'; $('#aUseBar').style.width = clamp(pc, 0, 100) + '%';
    $('#aWd').textContent = usd(+u.cs.withdrawable);
    $('#availTx').textContent = usd(+u.cs.withdrawable);
  }
  function freeMargin() { return P.user ? +P.user.cs.withdrawable : 0; }
  function summary() {
    var m = cur(); if (!m) return;
    var size = num($('#szIn').value), lev = P.lev, long = P.side === 'long', px = pxOf(m);
    var entry = P.ot === 'market' ? px * (long ? 1.0003 : .9997) : num($('#limPx').value) || px, d = dec(entry);
    var liq = long ? entry * (1 - (1 / lev) * .9) : entry * (1 + (1 / lev) * .9);
    $('#sEntry').textContent = fmt(entry, d); $('#sQty').textContent = (entry ? fmt(size / entry, Math.min(m.szDecimals, 5)) : '0') + ' ' + m.name;
    $('#sMargin').textContent = usd(size / lev); $('#sLiq').textContent = size > 0 ? '≈ ' + fmt(liq, d) : '—'; $('#sFee').textContent = usd(size * (P.ot === 'limit' ? .00015 : .00045));
    var btn = $('#placeBtn'), W8 = window.HWallet;
    btn.className = 'btn ' + (long ? 'green' : ''); btn.style.background = long ? '' : '#FF9A90';
    if (!W8 || !W8.address) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; return; }
    if (P.tradingOn === false) { btn.disabled = false; btn.textContent = 'Enable trading'; btn.dataset.act = 'enable'; btn.className = 'btn'; btn.style.background = ''; return; }
    btn.dataset.act = 'order';
    var over = P.user && size / lev > freeMargin() + .01, small = size > 0 && size < 10;
    btn.disabled = P.busy || size <= 0 || over || small;
    btn.textContent = P.busy ? 'Signing…' : over ? 'Insufficient margin' : small ? 'Minimum order is $10' : (P.ot === 'market' ? '' : P.ot === 'limit' ? 'Limit ' : 'Stop ') + (long ? 'Long ' : 'Short ') + m.name;
  }
  function renderPos() {
    var tab = onTab($('#posTabs')).dataset.t, h = '', u = P.user;
    var pos = u ? u.cs.assetPositions.map(function (x) { return x.position; }).filter(function (p) { return +p.szi !== 0; }) : [];
    var ords = u ? u.orders : [], fills = u ? u.fills : [];
    $('#cPos').textContent = pos.length; $('#cOrd').textContent = ords.length; $('#cHist').textContent = fills.length;
    if (!u) h = '<div class="empty">' + (window.HWallet && HWallet.address ? 'Loading your Hyperliquid account…' : 'Connect a wallet to see your positions, orders and fills.') + '</div>';
    else if (tab === 'pos') {
      if (!pos.length) h = '<div class="empty">No open positions.</div>';
      else h = '<table class="t"><thead><tr><th>Market</th><th>Size</th><th>Entry</th><th>Mark</th><th>PnL (ROE)</th><th>Liq. price</th><th>Margin</th><th></th></tr></thead><tbody>' + pos.map(function (p) {
        var s = +p.szi, m = P.byName[p.coin], mark = m ? pxOf(m) : +p.entryPx, d = dec(mark), pnl = +p.unrealizedPnl, roe = +p.returnOnEquity * 100;
        return '<tr><td><span class="nm">' + ic(p.coin) + '<span>' + p.coin + '<small class="' + (s > 0 ? 'up' : 'down') + '">' + (s > 0 ? 'Long ' : 'Short ') + p.leverage.value + 'x ' + (p.leverage.type === 'cross' ? 'cross' : 'isolated') + '</small></span></span></td><td>' + fmt(Math.abs(s), Math.min(m ? m.szDecimals : 4, 5)) + ' ' + p.coin + '<small class="q" style="display:block">' + usd(+p.positionValue) + '</small></td><td>' + fmt(+p.entryPx, d) + '</td><td>' + fmt(mark, d) + '</td><td class="' + (pnl >= 0 ? 'up' : 'down') + '">' + (pnl >= 0 ? '+' : '') + usd(pnl) + '<small style="display:block">' + pct(roe) + '</small></td><td>' + (p.liquidationPx ? fmt(+p.liquidationPx, d) : '—') + '</td><td>' + usd(+p.marginUsed) + '</td><td><button class="sbtn r" data-close="' + p.coin + '" data-szi="' + p.szi + '">Close</button></td></tr>';
      }).join('') + '</tbody></table>';
    } else if (tab === 'ord') {
      if (!ords.length) h = '<div class="empty">No open orders.</div>';
      else h = '<table class="t"><thead><tr><th>Market</th><th>Type</th><th>Side</th><th>Price</th><th>Size</th><th>Trigger</th><th></th></tr></thead><tbody>' + ords.map(function (o) {
        var buy = o.side === 'B';
        return '<tr><td><span class="nm">' + ic(o.coin) + o.coin + '</span></td><td>' + (o.orderType || 'Limit') + (o.reduceOnly ? ' <span class="tag mu">reduce</span>' : '') + '</td><td class="' + (buy ? 'up' : 'down') + '">' + (buy ? 'Buy' : 'Sell') + '</td><td>' + fmt(+o.limitPx, dec(+o.limitPx)) + '</td><td>' + o.sz + '</td><td>' + (o.isTrigger ? o.triggerCondition : '—') + '</td><td><button class="sbtn" data-cancel="' + o.oid + '" data-coin="' + o.coin + '">Cancel</button></td></tr>';
      }).join('') + '</tbody></table>';
    } else {
      if (!fills.length) h = '<div class="empty">No fills yet.</div>';
      else h = '<table class="t"><thead><tr><th>Time</th><th>Market</th><th>Direction</th><th>Price</th><th>Size</th><th>Fee</th><th>Closed PnL</th></tr></thead><tbody>' + fills.map(function (f) {
        var pnl = +f.closedPnl;
        return '<tr><td class="q">' + new Date(f.time).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td>' + f.coin + '</td><td>' + f.dir + '</td><td>' + fmt(+f.px, dec(+f.px)) + '</td><td>' + f.sz + '</td><td>' + usd(+f.fee, 4) + '</td><td class="' + (pnl > 0 ? 'up' : pnl < 0 ? 'down' : 'q') + '">' + (pnl ? (pnl > 0 ? '+' : '') + usd(pnl) : '—') + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    $('#posView').innerHTML = h;
  }

  /* ---------- markets ---------- */
  function renderMkts() {
    var top = P.mkts.slice(0, 40);
    $('#mktTbl').innerHTML = '<thead><tr><th>Market</th><th>Price</th><th>24h change</th><th>24h volume</th><th>Open interest</th><th>Funding (1h)</th><th>Max leverage</th><th></th></tr></thead><tbody>' + top.map(function (m) {
      var p = pxOf(m), ch = chOf(m), f = +m.funding * 100;
      return '<tr><td><span class="nm">' + ic(m.name) + '<span>' + m.name + '-USD<small>Up to ' + m.maxLeverage + 'x</small></span></span></td><td>' + fmt(p, dec(p)) + '</td><td class="' + (ch >= 0 ? 'up' : 'down') + '">' + pct(ch) + '</td><td>' + compact(+m.dayNtlVlm) + '</td><td>' + compact(+m.openInterest * p) + '</td><td class="' + (f >= 0 ? 'up' : 'down') + '">' + (f >= 0 ? '+' : '') + f.toFixed(4) + '%</td><td>' + m.maxLeverage + 'x</td><td><button class="sbtn gd" data-trade="' + m.name + '">Trade</button></td></tr>';
    }).join('') + '</tbody>';
    renderPairs();
  }
  function renderPairs() {
    var q = ($('#pairSearch').value || '').toUpperCase();
    $('#pairTbl').innerHTML = '<thead><tr><th>Market</th><th>Price</th><th>24h</th><th>Volume</th></tr></thead><tbody>' + P.mkts.filter(function (m) { return m.name.toUpperCase().indexOf(q) > -1; }).slice(0, 60).map(function (m) {
      var p = pxOf(m), ch = chOf(m);
      return '<tr data-pick="' + m.name + '" style="cursor:pointer"><td><span class="nm">' + ic(m.name, 'sm') + m.name + '-USD <span class="tag mu">' + m.maxLeverage + 'x</span></span></td><td>' + fmt(p, dec(p)) + '</td><td class="' + (ch >= 0 ? 'up' : 'down') + '">' + pct(ch) + '</td><td>' + compact(+m.dayNtlVlm) + '</td></tr>';
    }).join('') + '</tbody>';
  }
  function header() {
    var m = cur(); if (!m) return;
    var p = pxOf(m), d = dec(p), ch = chOf(m), el = $('#pPx'), f = +m.funding * 100;
    var prev = num(el.textContent); el.textContent = fmt(p, d);
    if (prev && prev !== num(el.textContent)) { el.style.color = num(el.textContent) > prev ? '#7FDDB0' : '#FF9A90'; setTimeout(function () { el.style.color = ''; }, 500); }
    $('#pairNm').textContent = m.name + '-USD'; $('#pairIc').innerHTML = ic(m.name);
    $('#pCh').textContent = pct(ch); $('#pCh').className = ch >= 0 ? 'up' : 'down';
    $('#pMark').textContent = fmt(+m.markPx, d); $('#pOracle').textContent = fmt(+m.oraclePx, d);
    $('#pVol').textContent = compact(+m.dayNtlVlm); $('#pOi').textContent = compact(+m.openInterest * p);
    $('#pFund').textContent = (f >= 0 ? '+' : '') + f.toFixed(4) + '%'; $('#pFund').className = f >= 0 ? 'up' : 'down';
    var mx = m.maxLeverage; $('#levIn').max = mx; if (P.lev > mx) { P.lev = mx; $('#levIn').value = mx; }
    $('#levTx').textContent = P.lev + 'x'; rangeFill($('#levIn'));
    $$('.mk-ticks', $('#pg-perps'))[1].innerHTML = [1, .2, .4, .6, .8, 1].map(function (f2, i) { return '<span>' + (i ? Math.max(1, Math.round(mx * f2)) : 1) + 'x</span>'; }).join('');
    if (curPage === 'perps') document.title = fmt(p, d) + ' ' + m.name + '-USD · Halcyon';
  }
  async function fundingChart() {
    try {
      var h = await hl().info.fundingHistory({ coin: P.coin, startTime: Date.now() - 864e5 });
      var vals = h.slice(-24).map(function (x) { return +x.fundingRate * 100; });
      P.fund = vals; drawFund();
    } catch (e) {}
  }
  function drawFund() {
    var v = P.fund || []; if (!v.length) return;
    bars($('#fundChart'), v, { col: function (x) { return x >= 0 ? '#7FDDB0' : '#FF9A90'; }, labels: v.map(function (x, i) { return i % 6 === 0 ? '-' + (v.length - i) + 'h' : ''; }) });
    $('#fundCoin').textContent = P.coin + ', last 24 hours';
  }
  function selectMarket(s) {
    if (!P.byName[s]) return;
    P.coin = s; P.cs = []; header(); drawCandles(); summary();
    $('#pairList').classList.remove('on');
    $('#limPx').value = String(pxOf(cur()));
    subscribeCoin(); loadCandles(); fundingChart();
    try { localStorage.setItem('halcyon.coin', s); } catch (e) {}
  }

  /* ---------- trading ---------- */
  async function checkTrading() {
    if (!window.HWallet || !HWallet.address) { P.tradingOn = null; summary(); return; }
    try { P.tradingOn = await hl().isTradingEnabled(); } catch (e) { P.tradingOn = false; }
    summary();
  }
  async function act(fn, okMsg) {
    if (P.busy) return;
    P.busy = true; summary();
    try { await fn(); if (okMsg) toast(okMsg); }
    catch (e) { console.error(e); toast(errMsg(e)); }
    finally { P.busy = false; summary(); setTimeout(loadUser, 600); }
  }
  async function placeOrder() {
    var m = cur(), size = num($('#szIn').value), long = P.side === 'long', px = pxOf(m);
    var price = P.ot === 'market' ? px : num($('#limPx').value);
    if (!price) throw new Error('Enter a price.');
    if (P.levSet[m.name] !== P.lev) { await hl().setLeverage(m.name, P.lev, true); P.levSet[m.name] = P.lev; }
    var tpOn = $('#tpslSw').classList.contains('on');
    await hl().placeOrder({
      coin: m.name, isBuy: long, size: size / price, type: P.ot, price: price, trigger: price,
      reduceOnly: $('#roSw').classList.contains('on'),
      tp: tpOn ? num($('#tpIn').value) || null : null, sl: tpOn ? num($('#slIn').value) || null : null,
    });
  }
  function initPerps() {
    try { var saved = localStorage.getItem('halcyon.coin'); if (saved) P.coin = saved; } catch (e) {}
    drawCandles(); renderPos(); acct();
    tabs($('#tfTabs'), function (b) { P.tf = b.dataset.tf; P.cs = []; drawCandles(); loadCandles(); subscribeCoin(); });
    tabs($('#bookTabs'), function (b) { var t = b.dataset.b === 'trades'; $('#bookView').style.display = t ? 'none' : ''; $('#tradesView').style.display = t ? '' : 'none'; if (t) renderTrades(); });
    $$('.tk2 .sd').forEach(function (b) { b.addEventListener('click', function () { $$('.tk2 .sd').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); P.side = b.dataset.sd; summary(); }); });
    tabs($('#otype'), function (b) { P.ot = b.dataset.o; $('#limWrap').style.display = P.ot === 'market' ? 'none' : ''; $('#limLb').textContent = P.ot === 'limit' ? 'Limit price' : 'Trigger price'; if (cur()) $('#limPx').value = String(pxOf(cur())); summary(); });
    $('#useMid').addEventListener('click', function () { if (cur()) $('#limPx').value = String(pxOf(cur())); summary(); });
    var syncPct = function () { var mxs = freeMargin() * P.lev; $('#szPct').value = mxs ? clamp(num($('#szIn').value) / mxs * 100, 0, 100) : 0; rangeFill($('#szPct')); };
    $('#szIn').addEventListener('input', function () { syncPct(); summary(); });
    $('#szPct').addEventListener('input', function () { $('#szIn').value = Math.floor(freeMargin() * P.lev * this.value / 100 * .98); rangeFill(this); summary(); });
    $('#levIn').addEventListener('input', function () { P.lev = +this.value; $('#levTx').textContent = P.lev + 'x'; rangeFill(this); syncPct(); summary(); });
    $('#limPx').addEventListener('input', summary);
    $('#tpslSw').addEventListener('click', function () { this.classList.toggle('on'); $('#tpslBox').style.display = this.classList.contains('on') ? '' : 'none'; });
    $('#roSw').addEventListener('click', function () { this.classList.toggle('on'); });
    $('#placeBtn').addEventListener('click', function () {
      var a = this.dataset.act;
      if (a === 'connect') return connectWallet();
      if (a === 'enable') return act(async function () { await hl().enableTrading(); P.tradingOn = true; }, 'Trading enabled for this browser');
      var m = cur();
      act(placeOrder, (P.ot === 'market' ? 'Order sent: ' : 'Order placed: ') + (P.side === 'long' ? 'Long ' : 'Short ') + m.name);
    });
    tabs($('#posTabs'), renderPos);
    $('#posView').addEventListener('click', function (e) {
      var c = e.target.dataset.close, k = e.target.dataset.cancel;
      if (c) act(function () { return hl().closePosition(c, e.target.dataset.szi); }, 'Close order sent: ' + c);
      if (k) act(function () { return hl().cancel(e.target.dataset.coin, +k); }, 'Order cancelled');
    });
    $('#pairBtn').addEventListener('click', function (e) { e.stopPropagation(); $('#pairList').classList.toggle('on'); $('#pairSearch').focus(); });
    $('#pairSearch').addEventListener('input', renderPairs);
    $('#pairTbl').addEventListener('click', function (e) { var tr = e.target.closest('[data-pick]'); if (tr) selectMarket(tr.dataset.pick); });
    $('#mktTbl').addEventListener('click', function (e) { var s = e.target.dataset.trade; if (s) { selectMarket(s); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
    $('#asks2').parentNode.addEventListener('click', function (e) { var r = e.target.closest('[data-p]'); if (!r) return; $$('#otype button').forEach(function (x) { x.classList.toggle('on', x.dataset.o === 'limit'); }); P.ot = 'limit'; $('#limWrap').style.display = ''; $('#limLb').textContent = 'Limit price'; $('#limPx').value = r.dataset.p; summary(); });
    rangeFill($('#levIn')); rangeFill($('#szPct'));
    drawers.perps = function () { drawCandles(); drawFund(); };
    setInterval(function () { var n = new Date(), s = 3600 - n.getMinutes() * 60 - n.getSeconds(); $('#pCd').textContent = '00:' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);

    whenHL(async function () {
      try { await loadMarkets(); } catch (e) { toast('Could not reach Hyperliquid. Retrying…'); setTimeout(initPerps2, 4000); return; }
      initPerps2();
    });
  }
  async function initPerps2() {
    if (!P.mkts.length) { try { await loadMarkets(); } catch (e) { setTimeout(initPerps2, 5000); return; } }
    if (!P.byName[P.coin]) P.coin = 'BTC';
    header(); renderMkts(); selectMarket(P.coin);
    try { (await hl().getSubs().allMids({}, function (d) { P.mids = d.mids || d; if (curPage === 'perps') { header(); if (P.user) renderPos(); } })); } catch (e) {}
    setInterval(async function () { try { await loadMarkets(); if (curPage === 'perps') { header(); renderMkts(); } } catch (e) {} }, 15000);
    setInterval(function () { if (curPage === 'perps' && $('#pairList').classList.contains('on')) renderPairs(); }, 3000);
    setInterval(function () { if (window.HWallet && HWallet.address) loadUser(); }, 6000);
    if (window.HWallet) HWallet.on(function () { loadUser(); checkTrading(); });
  }
