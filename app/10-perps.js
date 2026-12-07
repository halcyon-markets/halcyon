/* app/10-perps.js: Perps on Hyperliquid: markets, chart, book, ticket, account, dialogs. */
  /* =====================================================================
     PERPS — live on Hyperliquid
     ===================================================================== */
  var TF_MS = { '1m': 6e4, '5m': 3e5, '15m': 9e5, '1h': 36e5, '4h': 144e5, '1d': 864e5 };
  var P = { coin: 'BTC', mkts: [], byName: {}, mids: {}, cs: [], tf: '15m', side: 'long', ot: 'market', lev: 10, book: null, trades: [], user: null, subs: [], levSet: {}, busy: false, tradingOn: null, mm: 'cross', twaps: [], fillSub: null, fillAddr: null };
  function hl() { return window.HL; }
  // the Hyperliquid account being traded: the main one, or a sub-account picked in the account switcher
  function hlUser() { var a = window.HWallet && HWallet.address; if (!a) return null; var s = window.HL && HL.account && HL.account(); return s || a; }
  function whenHL(cb) { if (window.HL) return cb(); window.addEventListener('hwallet-ready', function once() { window.removeEventListener('hwallet-ready', once); cb(); }); }
  function cur() { return P.byName[P.coin]; }
  function pxOf(m) { var mid = P.mids[m.name]; return mid ? +mid : +(m.midPx || m.markPx); }
  function chOf(m) { var p = pxOf(m), o = +m.prevDayPx; return o ? (p / o - 1) * 100 : 0; }
  // turn library and API errors into something a person can act on
  var ERRS = [
    [/user (rejected|denied)|rejected the request|denied transaction|cancelled|canceled/i, 'You cancelled it in your wallet.'],
    [/must deposit before performing actions/i, 'Your Hyperliquid account has no USDC yet. Deposit on Hyperliquid first, then come back.'],
    [/minimum value of \$?10/i, 'Hyperliquid\'s minimum order is $10. Make it a bit bigger.'],
    [/insufficient margin/i, 'Not enough free margin for that size. Lower the size or the leverage.'],
    [/reduce only order would increase position/i, 'Reduce-only is on, but this order would make the position bigger.'],
    [/price too far from oracle|badalopx|post only order would have immediately matched/i, 'That price would cross the book. Move it away from the mid, or turn off post-only.'],
    [/insufficient funds for gas|exceeds the balance|insufficient funds/i, 'Not enough of the native token to pay for gas.'],
    [/no route|no available quotes|none of the available routes/i, 'No route for this pair and size. Try a different amount, or another chain.'],
    [/failed to fetch|networkerror|timeout|timed out|load failed/i, 'Couldn\'t reach the server. Check your connection and try again.'],
    [/chain.*not (added|configured|supported)|unrecognized chain/i, 'Your wallet doesn\'t know this network yet. Approve adding it and try again.']
  ];
  function errMsg(e) {
    if (e && e.simulated) return e.message;
    var s = (e && (e.shortMessage || e.message)) || String(e);
    for (var i = 0; i < ERRS.length; i++) if (ERRS[i][0].test(s)) return ERRS[i][1];
    return s.replace(/^.*?Error:\s*/, '').slice(0, 180);
  }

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
  function drawCandles() { candleChart($('#pChart'), P.cs, P.tf, '#ohlc'); }
  function candleChart(box, cs, tf, ohlcSel) {
    if (!box || !box.clientWidth) return;
    var m = mount(box), W = m.W, H = m.H, n = cs.length;
    if (!n) { m.s.innerHTML = '<text x="' + W / 2 + '" y="' + H / 2 + '" fill="#8E9AA1" font-size="13" text-anchor="middle">Loading chart…</text>'; return; }
    var padR = 76, volH = 56, d = dec(cs[n - 1].c);
    var mn = Infinity, mx = -Infinity, vmx = 0; cs.forEach(function (c) { mn = Math.min(mn, c.l); mx = Math.max(mx, c.h); vmx = Math.max(vmx, c.v); });
    var spn = (mx - mn) || mx * .01; mn -= spn * .06; mx += spn * .06;
    var ph = H - volH - 30, y = function (v) { return 10 + (mx - v) / (mx - mn) * ph; };
    var step = (W - padR - 10) / n, bw = Math.max(2, step * .62), out = '';
    for (var k = 0; k < 5; k++) { var gv = mn + (mx - mn) * (k + .5) / 5; out += '<line x1="0" x2="' + (W - padR) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" stroke="rgba(211,216,218,.06)"/><text x="' + (W - padR + 8) + '" y="' + (y(gv) + 4) + '" fill="#8E9AA1" font-size="11">' + fmt(gv, d) + '</text>'; }
    var every = Math.max(1, Math.round(n / (W < 500 ? 3 : 5)));
    for (k = 0; k < n; k += every) { var t = new Date(cs[k].t); out += '<text x="' + (8 + k * step) + '" y="' + (H - 8) + '" fill="#8E9AA1" font-size="11">' + (tf === '1d' || tf === '4h' ? t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : t.toTimeString().slice(0, 5)) + '</text>'; }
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
    var setOhlc = function (c) { $(ohlcSel).innerHTML = 'O <b>' + fmt(c.o, d) + '</b> H <b>' + fmt(c.h, d) + '</b> L <b>' + fmt(c.l, d) + '</b> C <b class="' + (c.c >= c.o ? 'up' : 'down') + '">' + fmt(c.c, d) + '</b>'; };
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
    P.book = b; if (curPage === 'perps') { bookRows(); grpRender($('#pGrp'), b, P.grp); }
  }
  function bookRows() {
    var b = P.book; if (!b) return;
    var bids = b.levels[0].slice(0, 11), asks = b.levels[1].slice(0, 11);
    if (!bids.length || !asks.length) return;
    var d = P.grp ? P.grp.d : dec(+asks[0].px), szd = (cur() || {}).szDecimals || 2, ta = 0, tb = 0, a = [], bb = [];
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
  // the book has its own subscription so a change of price grouping doesn't restart trades and candles
  async function subBook() {
    if (P.bookSub) { try { P.bookSub.unsubscribe(); } catch (e) {} P.bookSub = null; }
    var coin = P.coin, s = await hl().getSubs().l2Book(grpQuery({ coin: coin }, P.grp), onBook);
    if (coin !== P.coin) { try { s.unsubscribe(); } catch (e) {} return; }
    P.bookSub = s;
  }
  async function subscribeCoin() {
    P.subs.forEach(function (s) { try { s.unsubscribe(); } catch (e) {} }); P.subs = [];
    if (P.bookSub) { try { P.bookSub.unsubscribe(); } catch (e) {} P.bookSub = null; }
    P.book = null; P.trades = []; $('#asks2').innerHTML = ''; $('#bids2').innerHTML = '<div class="empty">Loading order book…</div>'; renderTrades();
    var coin = P.coin, sc = hl().getSubs();
    try {
      await subBook();
      P.subs.push(await sc.trades({ coin: coin }, onTrades));
      P.subs.push(await sc.candle({ coin: coin, interval: P.tf }, onCandle));
    } catch (e) {
      console.warn('websocket unavailable, polling', e);
      var poll = setInterval(async function () {
        if (coin !== P.coin) return clearInterval(poll);
        try { onBook(await hl().info.l2Book(grpQuery({ coin: coin }, P.grp))); } catch (er) {}
      }, 2500);
      P.subs.push({ unsubscribe: function () { clearInterval(poll); } });
    }
    hl().info.l2Book(grpQuery({ coin: coin }, P.grp)).then(onBook).catch(function () {});
    hl().info.recentTrades({ coin: coin }).then(function (t) { onTrades(t.slice().reverse()); }).catch(function () {});
  }

  /* ---------- account ---------- */
  async function loadUser() {
    var a = hlUser();
    if (!a) { P.user = null; renderPos(); acct(); return; }
    try {
      var r = await Promise.all([hl().info.clearinghouseState({ user: a }), hl().info.frontendOpenOrders({ user: a }), hl().info.userFills({ user: a }), hl().twaps(a).catch(function () { return []; })]);
      if (a !== hlUser()) return;
      P.user = { cs: r[0], orders: r[1].filter(function (o) { return o.coin[0] !== '@' && o.coin.indexOf('/') < 0; }), fills: r[2].filter(function (f) { return f.coin[0] !== '@' && f.coin.indexOf('/') < 0; }).slice(0, 40), twaps: r[3] };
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
    var sf = num($('#scFrom').value), st = num($('#scTo').value), sn = Math.round(num($('#scN').value));
    var entry = P.ot === 'market' || P.ot === 'twap' ? px * (long ? 1.0003 : .9997) : P.ot === 'scale' ? (sf && st ? (sf + st) / 2 : px) : num($('#limPx').value) || px, d = dec(entry);
    $('#scEach').textContent = P.ot === 'scale' && sn > 0 ? usd(size / sn) + ' each' : '';
    var liq = long ? entry * (1 - (1 / lev) * .9) : entry * (1 + (1 / lev) * .9);
    $('#sEntry').textContent = fmt(entry, d); $('#sQty').textContent = (entry ? fmt(size / entry, Math.min(m.szDecimals, 5)) : '0') + ' ' + m.name;
    $('#sMargin').textContent = usd(size / lev); $('#sLiq').textContent = size > 0 ? '≈ ' + fmt(liq, d) : '—'; $('#sFee').textContent = usd(size * (P.ot === 'limit' || P.ot === 'scale' ? .00015 : .00045));
    var btn = $('#placeBtn'), W8 = window.HWallet;
    btn.className = 'btn ' + (long ? 'green' : ''); btn.style.background = long ? '' : '#FF9A90';
    if (!W8 || !W8.address) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; return; }
    if (P.tradingOn === false) { btn.disabled = false; btn.textContent = 'Enable trading'; btn.dataset.act = 'enable'; btn.className = 'btn'; btn.style.background = ''; return; }
    btn.dataset.act = 'order';
    var over = P.user && size / lev > freeMargin() + .01, small = size > 0 && size < 10;
    var bad = '';
    if (P.ot === 'scale') { if (!sf || !st) bad = 'Set both prices'; else if (sn < 2 || sn > 20) bad = 'Between 2 and 20 orders'; else if (size / sn < 10) bad = 'Each order must be $10 or more'; }
    if (P.ot === 'twap') { var mins = num($('#twMin').value); if (mins < 5 || mins > 1440) bad = 'Run for 5 to 1440 minutes'; }
    btn.disabled = P.busy || size <= 0 || over || small || !!bad;
    btn.textContent = P.busy ? 'Signing…' : over ? 'Insufficient margin' : small ? 'Minimum order is $10' : bad ? bad : ({ market: '', limit: 'Limit ', stop: 'Stop ', twap: 'TWAP ', scale: 'Scale ' })[P.ot] + (long ? 'Long ' : 'Short ') + m.name;
  }
  function renderPos() {
    var tab = onTab($('#posTabs')).dataset.t, h = '', u = P.user;
    var pos = u ? u.cs.assetPositions.map(function (x) { return x.position; }).filter(function (p) { return +p.szi !== 0; }) : [];
    var ords = u ? u.orders : [], fills = u ? u.fills : [];
    $('#cPos').textContent = pos.length; $('#cOrd').textContent = ords.length; $('#cHist').textContent = fills.length; var tws = u ? u.twaps || [] : []; $('#cTw').textContent = tws.length;
    if (!u) h = '<div class="empty">' + (window.HWallet && HWallet.address ? 'Loading your Hyperliquid account…' : 'Connect a wallet to see your positions, orders and fills.') + '</div>';
    else if (tab === 'pos') {
      if (!pos.length) h = '<div class="empty">No open positions.</div>';
      else h = '<table class="t"><thead><tr><th>Market</th><th>Size</th><th>Entry</th><th>Mark</th><th>PnL (ROE)</th><th>Liq. price</th><th>Margin</th><th></th></tr></thead><tbody>' + pos.map(function (p) {
        var s = +p.szi, m = P.byName[p.coin], mark = m ? pxOf(m) : +p.entryPx, d = dec(mark), pnl = +p.unrealizedPnl, roe = +p.returnOnEquity * 100;
        return '<tr><td><span class="nm">' + ic(p.coin) + '<span>' + p.coin + '<small class="' + (s > 0 ? 'up' : 'down') + '">' + (s > 0 ? 'Long ' : 'Short ') + p.leverage.value + 'x ' + (p.leverage.type === 'cross' ? 'cross' : 'isolated') + '</small></span></span></td><td>' + fmt(Math.abs(s), Math.min(m ? m.szDecimals : 4, 5)) + ' ' + p.coin + '<small class="q" style="display:block">' + usd(+p.positionValue) + '</small></td><td>' + fmt(+p.entryPx, d) + '</td><td>' + fmt(mark, d) + '</td><td class="' + (pnl >= 0 ? 'up' : 'down') + '">' + (pnl >= 0 ? '+' : '') + usd(pnl) + '<small style="display:block">' + pct(roe) + '</small></td><td>' + (p.liquidationPx ? fmt(+p.liquidationPx, d) : '—') + '</td><td>' + usd(+p.marginUsed) + '</td><td><span class="acts"><button class="sbtn" data-tpsl="' + p.coin + '" data-szi="' + p.szi + '">TP/SL</button>' + (p.leverage.type === 'isolated' ? '<button class="sbtn" data-mg="' + p.coin + '" data-szi="' + p.szi + '">Margin</button>' : '') + '<button class="sbtn r" data-close="' + p.coin + '" data-szi="' + p.szi + '">Close</button></span></td></tr>';
      }).join('') + '</tbody></table>';
    } else if (tab === 'ord') {
      if (!ords.length) h = '<div class="empty">No open orders.</div>';
      else h = '<table class="t"><thead><tr><th>Market</th><th>Type</th><th>Side</th><th>Price</th><th>Size</th><th>Trigger</th><th></th></tr></thead><tbody>' + ords.map(function (o) {
        var buy = o.side === 'B';
        return '<tr><td><span class="nm">' + ic(o.coin) + o.coin + '</span></td><td>' + (o.orderType || 'Limit') + (o.reduceOnly ? ' <span class="tag mu">reduce</span>' : '') + '</td><td class="' + (buy ? 'up' : 'down') + '">' + (buy ? 'Buy' : 'Sell') + '</td><td>' + fmt(+o.limitPx, dec(+o.limitPx)) + '</td><td>' + o.sz + '</td><td>' + (o.isTrigger ? o.triggerCondition : '—') + '</td><td><span class="acts">' + (!o.isTrigger && /limit/i.test(o.orderType || 'Limit') ? '<button class="sbtn" data-edit="' + o.oid + '">Edit</button>' : '') + '<button class="sbtn" data-cancel="' + o.oid + '" data-coin="' + o.coin + '">Cancel</button></span></td></tr>';
      }).join('') + '</tbody></table>';
    } else if (tab === 'twap') {
      if (!tws.length) h = '<div class="empty">No TWAP running.</div>';
      else h = '<table class="t"><thead><tr><th>Market</th><th>Side</th><th>Done</th><th>Average price</th><th>Runs for</th><th>Started</th><th></th></tr></thead><tbody>' + tws.map(function (t) {
        var s = t.state, done = +s.sz ? +s.executedSz / +s.sz * 100 : 0, avg = +s.executedSz ? +s.executedNtl / +s.executedSz : 0;
        return '<tr><td><span class="nm">' + ic(s.coin) + s.coin + '</span></td><td class="' + (s.side === 'B' ? 'up' : 'down') + '">' + (s.side === 'B' ? 'Buy' : 'Sell') + '</td><td>' + s.executedSz + ' / ' + s.sz + '<small class="q" style="display:block">' + done.toFixed(0) + '%</small></td><td>' + (avg ? fmt(avg, dec(avg)) : '—') + '</td><td>' + s.minutes + ' min</td><td class="q">' + new Date(s.timestamp || t.time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</td><td><button class="sbtn" data-twcx="' + t.twapId + '" data-coin="' + s.coin + '">Stop</button></td></tr>';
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
    el.textContent = fmt(p, d); if (window.HFlash) HFlash(el, +p);
    $('#pairNm').textContent = m.name + '-USD'; $('#pairIc').innerHTML = ic(m.name);
    $('#pCh').textContent = pct(ch); $('#pCh').className = ch >= 0 ? 'up' : 'down';
    $('#pMark').textContent = fmt(+m.markPx, d); if (window.HFlash) HFlash($('#pMark'), +m.markPx); $('#pOracle').textContent = fmt(+m.oraclePx, d);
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
    P.coin = s; P.cs = []; P.grp = null; if ($('#pGrp')) $('#pGrp').dataset.e = 'x'; header(); drawCandles(); summary();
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
  /* ---------- dialogs: TP/SL, margin, edit, withdraw ---------- */
  function field(id, label, val, sx) { return '<label class="inp s"><span class="lb">' + label + '</span><span class="rw"><input id="' + id + '" inputmode="decimal" value="' + (val == null ? '' : val) + '">' + (sx ? '<span class="sx">' + sx + '</span>' : '') + '</span></label>'; }
  function posOf(coin) { var p = P.user && P.user.cs.assetPositions.map(function (x) { return x.position; }).filter(function (x) { return x.coin === coin; })[0]; return p || null; }
  function tpslDlg(coin, szi) {
    var p = posOf(coin); if (!p) return;
    var long = +szi > 0, e = +p.entryPx, d = dec(e);
    var b = modal('TP/SL for ' + coin, '<div class="fm"><p>' + (long ? 'Long' : 'Short') + ' ' + Math.abs(+szi) + ' ' + coin + ' from ' + fmt(e, d) + '. These follow the whole position: if it grows or shrinks, they still close all of it.</p>' +
      '<div class="row2">' + field('ptTp', 'Take profit', '', 'USD') + field('ptSl', 'Stop loss', '', 'USD') + '</div><p class="hint" id="ptHint"></p>' +
      '<button class="btn" id="ptGo">Set TP/SL</button></div>');
    function hint() {
      var tp = num($('#ptTp').value), sl = num($('#ptSl').value), q = Math.abs(+szi), t = [];
      if (tp) { var a = (tp - e) * (long ? 1 : -1) * q; t.push('At ' + fmt(tp, d) + ': ' + (a >= 0 ? '+' : '') + usd(a)); }
      if (sl) { var c = (sl - e) * (long ? 1 : -1) * q; t.push('At ' + fmt(sl, d) + ': ' + (c >= 0 ? '+' : '') + usd(c)); }
      $('#ptHint').textContent = t.join(' · ');
    }
    $('#ptTp', b).addEventListener('input', hint); $('#ptSl', b).addEventListener('input', hint);
    $('#ptGo', b).addEventListener('click', function () {
      var tp = num($('#ptTp').value) || null, sl = num($('#ptSl').value) || null;
      if (!tp && !sl) return toast('Enter a take profit or a stop loss price.');
      closeModal(); act(function () { return hl().positionTpsl(coin, szi, tp, sl); }, 'TP/SL set on ' + coin);
    });
  }
  function marginDlg(coin, szi) {
    var p = posOf(coin); if (!p) return;
    var b = modal('Isolated margin, ' + coin, '<div class="fm"><p>Margin in this position: ' + usd(+p.marginUsed) + '. Liquidation price: ' + (p.liquidationPx ? fmt(+p.liquidationPx, dec(+p.liquidationPx)) : '—') + '. Adding margin moves it further away.</p>' +
      field('mgAmt', 'Amount', '', 'USD') + '<div class="row2"><button class="btn" id="mgAdd">Add</button><button class="btn dark" id="mgRm">Remove</button></div></div>');
    function go(sign) { var v = num($('#mgAmt').value); if (!v) return; closeModal(); act(function () { return hl().isolatedMargin(coin, +szi > 0, sign * v); }, (sign > 0 ? 'Added ' : 'Removed ') + usd(v) + ' margin'); }
    $('#mgAdd', b).addEventListener('click', function () { go(1); }); $('#mgRm', b).addEventListener('click', function () { go(-1); });
  }
  function editDlg(oid) {
    var o = P.user && P.user.orders.filter(function (x) { return x.oid === oid; })[0]; if (!o) return;
    var b = modal('Edit order', '<div class="fm"><p>' + (o.side === 'B' ? 'Buy' : 'Sell') + ' ' + o.coin + ', limit. Saving a change can move it to the back of the queue.</p>' +
      '<div class="row2">' + field('edPx', 'Price', o.limitPx, 'USD') + field('edSz', 'Size', o.sz, o.coin) + '</div><button class="btn" id="edGo">Save</button></div>');
    $('#edGo', b).addEventListener('click', function () {
      var px = num($('#edPx').value), sz = num($('#edSz').value); if (!px || !sz) return;
      closeModal(); act(function () { return hl().modifyOrder(o.coin, oid, o.side === 'B', px, sz, o.reduceOnly); }, 'Order updated');
    });
  }
  function withdrawDlg() {
    if (!window.HWallet || !HWallet.address) return connectWallet();
    var wd = P.user ? +P.user.cs.withdrawable : 0;
    var b = modal('Withdraw USDC', '<div class="fm"><p>Sends USDC from your Hyperliquid account to ' + HWallet.address.slice(0, 6) + '…' + HWallet.address.slice(-4) + ' on Arbitrum. Hyperliquid charges $1, and it usually arrives within a few minutes. Your wallet asks you to sign this one; the trading key can\'t.</p>' +
      field('wdAmt', '<span>Amount</span><span>Available ' + usd(wd) + '</span>', '', 'USDC') + '<button class="btn" id="wdGo">Withdraw</button></div>');
    $('#wdGo', b).addEventListener('click', function () {
      var v = num($('#wdAmt').value);
      if (!(v > 1)) return toast('Withdraw more than $1, the fee.');
      if (v > wd + 1e-6) return toast('That\'s more than you can withdraw right now.');
      closeModal(); act(function () { return hl().withdraw(v); }, 'Withdrawal sent. It should reach Arbitrum in a few minutes.');
    });
  }
  /* deposits: LI.FI bridges USDC from another chain straight into the Hyperliquid perps balance */
  var HL_CHAIN = 1337, HL_USDC = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';
  function depositDlg() {
    if (!window.HWallet || !HWallet.address) return connectWallet();
    var D = { chain: 42161, tok: null, bal: null, q: null, seq: 0, busy: null }, a = HWallet.address;
    var src = CHAINS;
    var b = modal('Deposit to Hyperliquid', '<div class="fm"><p>LI.FI moves USDC from another chain into your Hyperliquid perps balance, at the same address. One transaction from your wallet; the bridge then takes a few minutes.</p>' +
      '<div class="chips" id="dpCh">' + src.map(function (c) { return '<button class="chip2' + (c.id === D.chain ? ' on' : '') + '" data-c="' + c.id + '">' + c.n + '</button>'; }).join('') + '</div>' +
      field('dpAmt', '<span>Amount</span><span class="lnk" id="dpBal">Wallet —</span>', '', 'USDC') +
      '<div class="kv2"><div class="r"><span>Arrives as</span><b class="num" id="dpOut">—</b></div><div class="r"><span>Fees</span><b class="num" id="dpFee">—</b></div><div class="r"><span>Takes about</span><b class="num" id="dpTime">—</b></div><div class="r"><span>Route</span><b id="dpRoute">—</b></div></div>' +
      '<button class="btn" id="dpGo" disabled>Enter an amount</button><p class="hint">' + (hl() && hl().account() ? 'Deposits land in the main account; move them to the sub-account afterwards. ' : '') + 'At least $10. Prefer Hyperliquid&#39;s own bridge? <a href="https://app.hyperliquid.xyz/portfolio" target="_blank" rel="noopener">Deposit there</a> instead.</p></div>');
    function ch() { return CHAINS.filter(function (c) { return c.id === D.chain; })[0]; }
    function sumUsd(l) { return (l || []).reduce(function (s, f) { return s + (+f.amountUSD || 0); }, 0); }
    function draw(msg) {
      var v = num($('#dpAmt').value), q = D.q, go = $('#dpGo');
      if (!go) return;
      $('#dpBal').textContent = 'Wallet ' + (D.bal != null && D.tok ? fmt(fromUnits(D.bal, D.tok.decimals), 2) : '—');
      $('#dpOut').textContent = q ? fmt(fromUnits(q.estimate.toAmount, 6), 2) + ' USDC' : '—';
      $('#dpFee').textContent = q ? usd(sumUsd(q.estimate.feeCosts)) + ' + gas ' + usd(sumUsd(q.estimate.gasCosts)) : '—';
      $('#dpTime').textContent = q ? Math.max(1, Math.round((q.estimate.executionDuration || 60) / 60)) + ' min' : '—';
      $('#dpRoute').textContent = q ? stepTools(q).join(' → ') : '—';
      var units = D.tok ? toUnits($('#dpAmt').value, D.tok.decimals) : 0n, bad = msg || '';
      if (!bad) bad = !v ? 'Enter an amount' : v < 10 ? 'Minimum is $10' : D.bal != null && units > D.bal ? 'Not enough USDC on ' + ch().n : !q ? 'Finding a route…' : '';
      go.disabled = !!bad || !!D.busy; go.textContent = D.busy || bad || 'Deposit ' + fmt(v, 2) + ' USDC from ' + ch().n;
    }
    var t;
    function quote() {
      clearTimeout(t); D.q = null; draw();
      t = setTimeout(async function () {
        var v = num($('#dpAmt').value); if (!D.tok || v < 10) return;
        var my = ++D.seq, units = toUnits($('#dpAmt').value, D.tok.decimals);
        try {
          var q = await (await fetch(LIFI + '/quote?fromChain=' + D.chain + '&toChain=' + HL_CHAIN + '&fromToken=' + D.tok.address + '&toToken=' + HL_USDC + '&fromAmount=' + units + '&fromAddress=' + a + '&slippage=0.005&integrator=halcyon')).json();
          if (my !== D.seq) return;
          if (!q.estimate) return draw('No route for this amount');
          D.q = q; D.q.amt = units; D.q.at = Date.now(); draw();
        } catch (e) { if (my === D.seq) draw('Could not reach LI.FI'); }
      }, 450);
    }
    async function setCh(id) {
      D.chain = id; D.tok = null; D.bal = null; D.q = null; draw();
      try { await loadTokens(ch()); } catch (e) { return draw('Could not load tokens'); }
      var l = S.tokens[id] || [];
      // the token is the chain's real USDC, by address: a look-alike called USDC in a token list must not be picked
      D.tok = l.filter(function (x) { return PF_USDC[id] && x.address.toLowerCase() === PF_USDC[id].toLowerCase(); })[0] || null;
      if (!D.tok) return draw('No USDC on ' + ch().n);
      try { D.bal = await balanceOf(ch(), D.tok, a); } catch (e) {}
      draw(); quote();
    }
    $('#dpCh', b).addEventListener('click', function (e) { var x = e.target.closest('[data-c]'); if (!x) return; $$('#dpCh button').forEach(function (y) { y.classList.toggle('on', y === x); }); setCh(+x.dataset.c); });
    $('#dpAmt', b).addEventListener('input', quote);
    $('#dpBal', b).addEventListener('click', function (e) { e.preventDefault(); if (D.bal != null && D.tok) { $('#dpAmt').value = String(fromUnits(D.bal, D.tok.decimals)); quote(); } });
    $('#dpGo', b).addEventListener('click', async function () {
      var q = D.q, c = ch(), tok = D.tok; if (!q) return;
      try {
        // the account may have changed while the dialog was open: the quote must be for this one
        if (!HWallet.address || HWallet.address.toLowerCase() !== a.toLowerCase()) { closeModal(); return toast('Your wallet changed. Open Deposit again.'); }
        lifiCheck(q, { fromChain: c.id, toChain: HL_CHAIN, fromToken: tok.address, toToken: HL_USDC, amount: q.amt, from: a });
        if (Date.now() - q.at > 25000) { quote(); return toast('The quote was old, so it was refreshed. Check it and press again.'); }
        if (q.estimate.approvalAddress && (await allowance(c, tok, a, q.estimate.approvalAddress)) < q.amt) {
          D.busy = 'Approve USDC in your wallet…'; draw();
          var ah = await HWallet.sendTx({ chainId: c.id, to: tok.address, data: '0x095ea7b3' + pad(q.estimate.approvalAddress) + q.amt.toString(16).padStart(64, '0') });
          D.busy = 'Waiting for the approval…'; draw(); await HWallet.waitTx(ah);
        }
        D.busy = 'Confirm the deposit in your wallet…'; draw();
        var tx = q.transactionRequest;
        var h = await HWallet.sendTx({ chainId: c.id, to: tx.to, data: tx.data, value: tx.value || '0x0', gasLimit: tx.gasLimit });
        var rec = { t: Date.now(), c: c.n + ' → Hyperliquid', fc: c.id, tc: HL_CHAIN, x: 1, a: fmt(fromUnits(q.amt, tok.decimals), 2) + ' USDC', b: fmt(fromUnits(q.estimate.toAmount, 6), 2) + ' USDC (perps)', r: stepTools(q).join(' → '), s: 'Pending', h: h };
        saveSwap(rec); closeModal(); toast('Deposit sent. It shows up in your perps balance in a few minutes.');
        try { await HWallet.waitTx(h); rec.s = 'Bridging'; saveSwap(rec); trackBridge(rec); } catch (e) { rec.s = 'Failed'; saveSwap(rec); toast(errMsg(e)); }
      } catch (e) { console.error(e); D.busy = null; draw(); toast(errMsg(e)); }
    });
    setCh(D.chain);
  }
  /* ---------- fills: a toast, and a system notification when the tab is in the background ---------- */
  async function watchFills() {
    var a = hlUser();
    if (a === P.fillAddr) return;
    if (P.fillSub) { try { P.fillSub.unsubscribe(); } catch (e) {} P.fillSub = null; }
    P.fillAddr = a; if (!a) return;
    try {
      P.fillSub = await hl().watchFills(a, function (fills) {
        fills.forEach(function (f) {
          var msg = 'Filled: ' + f.dir + ' ' + f.sz + ' ' + f.coin + ' at ' + fmt(+f.px, dec(+f.px));
          toast(msg);
          if (document.hidden && 'Notification' in window && Notification.permission === 'granted') try { new Notification('Halcyon', { body: msg, tag: 'fill-' + f.tid }); } catch (e) {}
        });
        loadUser();
      });
    } catch (e) { console.warn('fill feed unavailable', e); }
  }
  async function placeOrder() {
    var m = cur(), size = num($('#szIn').value), long = P.side === 'long', px = pxOf(m);
    var price = P.ot === 'market' || P.ot === 'twap' || P.ot === 'scale' ? px : num($('#limPx').value);
    if (!price) throw new Error('Enter a price.');
    var lk = P.lev + P.mm;
    if (P.levSet[m.name] !== lk) { await hl().setLeverage(m.name, P.lev, P.mm === 'cross'); P.levSet[m.name] = lk; }
    var ro = $('#roSw').classList.contains('on');
    if (P.ot === 'twap') return hl().twap(m.name, long, size / price, num($('#twMin').value), $('#twRnd').classList.contains('on'), ro);
    if (P.ot === 'scale') {
      var a = num($('#scFrom').value), b = num($('#scTo').value);
      return hl().scale(m.name, long, size / ((a + b) / 2), a, b, Math.round(num($('#scN').value)), false, ro);
    }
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
    $('#pGrp').addEventListener('change', function () { P.grp = grpParse(this); P.book = null; subBook().catch(function () {}); hl().info.l2Book(grpQuery({ coin: P.coin }, P.grp)).then(onBook).catch(function () {}); });
    tabs($('#tfTabs'), function (b) { P.tf = b.dataset.tf; P.cs = []; drawCandles(); loadCandles(); subscribeCoin(); });
    tabs($('#bookTabs'), function (b) { var t = b.dataset.b === 'trades'; $('#bookView').style.display = t ? 'none' : ''; $('#tradesView').style.display = t ? '' : 'none'; if (t) renderTrades(); });
    $$('.tk2 .sd').forEach(function (b) { b.addEventListener('click', function () { $$('.tk2 .sd').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); P.side = b.dataset.sd; summary(); }); });
    // keyboard: B/S side, M/L/T order type, / size, Esc leaves a field
    document.addEventListener('keydown', function (e) {
      var pg = $('#pg-perps'); if (!pg || !pg.classList.contains('on') || pg.offsetParent === null) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (e.key === 'Escape') { if (typing) t.blur(); return; }
      if (typing) return;
      var k = e.key.toLowerCase(), b = null;
      if (k === 'b') b = $('[data-sd="long"]'); else if (k === 's') b = $('[data-sd="short"]');
      else if (k === 'm' || k === 'l' || k === 't') b = $('#otype [data-o="' + ({ m: 'market', l: 'limit', t: 'stop' })[k] + '"]');
      else if (k === '/') { e.preventDefault(); $('#szIn').focus(); $('#szIn').select(); return; }
      if (b) { e.preventDefault(); b.click(); }
    });
    tabs($('#otype'), function (b) {
      P.ot = b.dataset.o;
      $('#limWrap').style.display = P.ot === 'limit' || P.ot === 'stop' ? '' : 'none';
      $('#twapBox').style.display = P.ot === 'twap' ? '' : 'none';
      $('#scaleBox').style.display = P.ot === 'scale' ? '' : 'none';
      var tp = P.ot === 'twap' || P.ot === 'scale';
      $('#tpslRow').style.display = tp ? 'none' : ''; if (tp) { $('#tpslSw').classList.remove('on'); $('#tpslBox').style.display = 'none'; }
      $('#limLb').textContent = P.ot === 'limit' ? 'Limit price' : 'Trigger price';
      var m = cur();
      if (m) {
        var p0 = pxOf(m), d0 = dec(p0); $('#limPx').value = String(p0);
        if (P.ot === 'scale' && !num($('#scFrom').value)) { var lo = P.side === 'long'; $('#scFrom').value = (p0 * (lo ? .995 : 1.005)).toFixed(d0); $('#scTo').value = (p0 * (lo ? .97 : 1.03)).toFixed(d0); }
      }
      summary();
    });
    tabs($('#mmode'), function (b) { P.mm = b.dataset.m; summary(); });
    ['#twMin', '#scFrom', '#scTo', '#scN'].forEach(function (s) { $(s).addEventListener('input', summary); });
    $('#twRnd').addEventListener('click', function () { this.classList.toggle('on'); });
    $('#wdBtn').addEventListener('click', withdrawDlg);
    $('#dpBtn').addEventListener('click', depositDlg);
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
      act(placeOrder, (P.ot === 'market' ? 'Order sent: ' : P.ot === 'twap' ? 'TWAP started: ' : 'Order placed: ') + (P.side === 'long' ? 'Long ' : 'Short ') + m.name);
      if ('Notification' in window && Notification.permission === 'default') try { Notification.requestPermission(); } catch (er) {}
    });
    tabs($('#posTabs'), renderPos);
    $('#posView').addEventListener('click', function (e) {
      var c = e.target.dataset.close, k = e.target.dataset.cancel;
      if (c) act(function () { return hl().closePosition(c, e.target.dataset.szi); }, 'Close order sent: ' + c);
      if (k) act(function () { return hl().cancel(e.target.dataset.coin, +k); }, 'Order cancelled');
      var ds = e.target.dataset;
      if (ds.tpsl) tpslDlg(ds.tpsl, ds.szi);
      if (ds.mg) marginDlg(ds.mg, ds.szi);
      if (ds.edit) editDlg(+ds.edit);
      if (ds.twcx) act(function () { return hl().twapCancel(ds.coin, +ds.twcx); }, 'TWAP stopped');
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
    if (window.HWallet) HWallet.on(function () { loadUser(); checkTrading(); watchFills(); });
  }
