/* ============ Halcyon app: Perps (Hyperliquid) and Swap (LI.FI) live; OTC, Borrow, Earn, Rewards in preview ============ */
(function () {
  'use strict';
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var fmt = function (n, d) { if (!isFinite(n)) n = 0; return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var usd = function (n, d) { return (n < 0 ? '−$' : '$') + fmt(Math.abs(n), d == null ? 2 : d); };
  var compact = function (n) { return n >= 1e9 ? '$' + (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? '$' + (n / 1e3).toFixed(1) + 'K' : '$' + n.toFixed(0); };
  var pct = function (n, d) { return (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(d == null ? 2 : d) + '%'; };
  var dec = function (p) { return p >= 1000 ? 1 : p >= 100 ? 2 : p >= 1 ? 3 : p >= .1 ? 4 : p >= .01 ? 5 : 6; };
  var num = function (v) { var n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : 0; };
  var seedRng = function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
  var addr = function (r) { var h = '0123456789abcdef', a = '0x'; for (var i = 0; i < 4; i++) a += h[Math.floor(r() * 16)]; a += '…'; for (i = 0; i < 4; i++) a += h[Math.floor(r() * 16)]; return a; };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tokens & wallet ---------- */
  var HP = window.HPRICE;
  var T = {
    USDC: { n: 'USD Coin', c: '#2775CA', l: '$', bal: 12480 },
    HYPE: { n: 'Hyperliquid', c: '#0F3B33', l: 'H', bal: 750 },
    ETH: { n: 'Ether', c: '#3B4458', l: 'E', bal: 4.2 },
    BTC: { n: 'Bitcoin', c: '#7A5418', l: 'B', bal: .15 },
    SOL: { n: 'Solana', c: '#4B3A78', l: 'S', bal: 160 },
    KITE: { n: 'Kite', c: '#4A3B6B', l: 'K', bal: 120000 },
    ARB: { n: 'Arbitrum', c: '#28405E', l: 'A', bal: 54000 },
    DRIFT: { n: 'Drift', c: '#5A3A4A', l: 'D', bal: 900000 },
    PURR: { n: 'Purr', c: '#3A5A50', l: 'P', bal: 400000 }
  };
  function syncT() { Object.keys(T).forEach(function (k) { if (HP[k]) { T[k].p = k === 'USDC' ? 1 : HP[k].p; T[k].ch = HP[k].ch || 0; T[k].v = HP[k].v || 0; } }); }
  syncT();
  function ic(sym, cls) {
    var k = sym === 'HYPE-PERP' ? 'HYPE' : sym, t = T[k] || { c: '#38434B', l: sym[0] };
    if (HP[k]) return '<span class="ic tkl lg-' + k + ' ' + (cls || '') + '" role="img" aria-label="' + k + '"></span>';
    if (/^[A-Za-z0-9]{1,12}$/.test(k)) return '<span class="ic icw ' + (cls || '') + '" data-l="' + k[0].toUpperCase() + '"><img src="https://app.hyperliquid.xyz/coins/' + k + '.svg" alt="" loading="lazy" onerror="this.remove()"></span>';
    return '<span class="ic ' + (cls || '') + '" style="background:' + t.c + '">' + (t.l || sym[0]) + '</span>';
  }
  window.HIC = ic;

  var toastTimer;
  function toast(msg) {
    $('#toastT').textContent = msg; $('#toast').classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { $('#toast').classList.remove('on'); }, 2600);
  }
  function modal(title, html) { $('#mdlT').textContent = title; $('#mdlB').innerHTML = html; $('#mdl').classList.add('on'); return $('#mdlB'); }
  var ackOpen = false;
  function closeModal() {
    $('#mdl').classList.remove('on');
    if (ackOpen) { ackOpen = false; location.hash = '#/'; }
  }
  // first visit to the app: say plainly what this is before anyone signs anything
  function acked() { try { return localStorage.getItem('halcyon.ack.v1') === '1'; } catch (e) { return true; } }
  function askAck() {
    if (acked() || ackOpen) return;
    var b = modal('Before you start',
      '<div class="ack"><p>Halcyon sends real orders to Hyperliquid mainnet and real swaps through LI.FI. Losses are real too, and transactions can\'t be undone.</p>' +
      '<ul><li>I am not in the United States, Ontario, or a sanctioned country or region.</li>' +
      '<li>I understand leveraged trading can lose all of my margin.</li>' +
      '<li>I have read and accept the <a href="/terms.html" target="_blank" rel="noopener">Terms</a> and <a href="/privacy.html" target="_blank" rel="noopener">Privacy</a> notes.</li></ul>' +
      '<div class="ack-b"><button class="btn" id="ackYes">I agree</button><a class="lnk" href="#/" id="ackNo">Take me back</a></div></div>');
    ackOpen = true;
    b.querySelector('#ackYes').addEventListener('click', function () {
      try { localStorage.setItem('halcyon.ack.v1', '1'); } catch (e) {}
      ackOpen = false; $('#mdl').classList.remove('on');
    });
    b.querySelector('#ackNo').addEventListener('click', function () { ackOpen = false; $('#mdl').classList.remove('on'); });
  }
  $('#mdlX').addEventListener('click', closeModal);
  $('#mdl').addEventListener('click', function (e) { if (e.target.id === 'mdl') closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); $$('.pop.on,.ddl.on').forEach(function (p) { p.classList.remove('on'); }); } });
  document.addEventListener('click', function (e) {
    $$('.pop.on,.ddl.on').forEach(function (p) { if (!p.parentNode.contains(e.target)) p.classList.remove('on'); });
  });
  function tabs(el, cb) {
    $$('button', el).forEach(function (b) {
      b.addEventListener('click', function () { $$('button', el).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); cb(b); });
    });
  }
  function onTab(el) { return $('button.on', el); }
  function rangeFill(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }

  function short(a) { return a ? a.slice(0, 6) + '…' + a.slice(-4) : ''; }
  function connectWallet() {
    if (!window.HWallet) { toast('Wallet is still loading…'); return; }
    HWallet.connect().catch(function (e) { toast(errMsg(e)); });
  }
  function paintWallet() {
    var b = $('#walletBtn'), W8 = window.HWallet, on = !!(W8 && W8.address);
    b.classList.toggle('on', on);
    b.innerHTML = on ? '<i class="wdot"></i>' + short(W8.address) : 'Connect wallet';
    $('#wmAddr') && ($('#wmAddr').textContent = on ? W8.address : '');
    $('#wmKind') && ($('#wmKind').textContent = on ? (W8.label || 'Wallet') + (W8.mode === 'privy' ? ' · Privy' : '') : '');
  }
  $('#walletBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    if (window.HWallet && HWallet.address) { $('#wMenu').classList.toggle('on'); return; }
    connectWallet();
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('#wMenu')) $('#wMenu').classList.remove('on'); });
  $('#wmCopy').addEventListener('click', function () { navigator.clipboard && navigator.clipboard.writeText(HWallet.address); toast('Address copied'); });
  $('#wmOut').addEventListener('click', function () { $('#wMenu').classList.remove('on'); HWallet.disconnect(); });
  $('#wmForget').addEventListener('click', function () { $('#wMenu').classList.remove('on'); if (window.HL) { HL.forgetAgent(); toast('Trading key removed from this browser'); HWallet._emit && HWallet._emit(); } });
  function hookWallet() { if (window.HWallet) { HWallet.on(paintWallet); } else window.addEventListener('hwallet-ready', function () { HWallet.on(paintWallet); }); }
  hookWallet();

  function mount(box) {
    var old = $('svg', box); if (old) old.remove();
    var W = box.clientWidth, H = box.clientHeight;
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', W); s.setAttribute('height', H);
    box.insertBefore(s, box.firstChild);
    return { s: s, W: W, H: H };
  }
  function tipAt(tip, box, x, y, html) {
    if (!tip) return; tip.innerHTML = html; tip.classList.add('on');
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    tip.style.left = clamp(x + 14, 0, box.clientWidth - tw) + 'px';
    tip.style.top = clamp(y - th - 10, 0, box.clientHeight - th) + 'px';
  }
  function area(box, vals, o) {
    if (!box.clientWidth) return;
    o = o || {}; var m = mount(box), W = m.W, H = m.H, pad = o.pad || { l: 8, r: 58, t: 12, b: 26 };
    var mn = Math.min.apply(0, vals), mx = Math.max.apply(0, vals), sp = (mx - mn) || 1; mn -= sp * .12; mx += sp * .12;
    var x = function (i) { return pad.l + i / (vals.length - 1) * (W - pad.l - pad.r); };
    var y = function (v) { return pad.t + (mx - v) / (mx - mn) * (H - pad.t - pad.b); };
    var col = o.color || '#E6D38A', id = 'g' + Math.random().toString(36).slice(2, 8), d = '';
    vals.forEach(function (v, i) { d += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); });
    var g = '';
    for (var k = 0; k <= 3; k++) {
      var gv = mn + (mx - mn) * (k + .5) / 4;
      g += '<line x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" stroke="rgba(211,216,218,.06)"/><text x="' + (W - pad.r + 8) + '" y="' + (y(gv) + 4) + '" fill="#8E9AA1" font-size="11">' + (o.fy ? o.fy(gv) : gv.toFixed(2)) + '</text>';
    }
    (o.labels || []).forEach(function (l) { g += '<text x="' + x(l[0]) + '" y="' + (H - 6) + '" fill="#8E9AA1" font-size="11" text-anchor="' + (l === o.labels[0] ? 'start' : 'middle') + '">' + l[1] + '</text>'; });
    m.s.innerHTML = '<defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".28"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>' + g +
      '<path d="' + d + 'L' + x(vals.length - 1) + ' ' + (H - pad.b) + 'L' + pad.l + ' ' + (H - pad.b) + 'Z" fill="url(#' + id + ')"/>' +
      '<path class="aln" d="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<circle cx="' + x(vals.length - 1) + '" cy="' + y(vals[vals.length - 1]) + '" r="3.5" fill="' + col + '"><animate attributeName="r" values="3.5;6;3.5" dur="2s" repeatCount="indefinite"/></circle>' +
      '<g class="hv" style="display:none"><line y1="' + pad.t + '" y2="' + (H - pad.b) + '" stroke="rgba(238,240,238,.25)" stroke-dasharray="3 3"/><circle r="4" fill="' + col + '" stroke="#161B1F" stroke-width="2"/></g>';
    var ln = $('.aln', m.s), L = ln.getTotalLength ? ln.getTotalLength() : 0;
    if (L && !reduce && o.draw !== false) { ln.style.strokeDasharray = L; ln.style.strokeDashoffset = L; ln.getBoundingClientRect(); ln.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)'; ln.style.strokeDashoffset = 0; }
    var hv = $('.hv', m.s), tip = $('.tip', box);
    m.s.onmousemove = function (e) {
      var r = m.s.getBoundingClientRect(), i = clamp(Math.round((e.clientX - r.left - pad.l) / (W - pad.l - pad.r) * (vals.length - 1)), 0, vals.length - 1);
      hv.style.display = ''; $('line', hv).setAttribute('x1', x(i)); $('line', hv).setAttribute('x2', x(i));
      $('circle', hv).setAttribute('cx', x(i)); $('circle', hv).setAttribute('cy', y(vals[i]));
      tipAt(tip, box, x(i), y(vals[i]), o.tip ? o.tip(i, vals[i]) : vals[i].toFixed(2));
    };
    m.s.onmouseleave = function () { hv.style.display = 'none'; if (tip) tip.classList.remove('on'); };
  }
  function bars(box, vals, o) {
    if (!box.clientWidth) return;
    o = o || {}; var m = mount(box), W = m.W, H = m.H, pb = 24, pt = 10;
    var mx = Math.max.apply(0, vals.map(Math.abs)) * 1.12, mnv = Math.min.apply(0, vals), hasNeg = mnv < 0;
    var zero = hasNeg ? pt + (H - pt - pb) / 2 : H - pb, scale = hasNeg ? (H - pt - pb) / 2 / mx : (H - pt - pb) / mx;
    var bw = (W - 10) / vals.length, out = '<line x1="0" x2="' + W + '" y1="' + zero + '" y2="' + zero + '" stroke="rgba(211,216,218,.12)"/>';
    vals.forEach(function (v, i) {
      var h = Math.abs(v) * scale, x = 5 + i * bw + bw * .18, w = bw * .64, col = o.col ? o.col(v, i) : '#E6D38A';
      out += '<rect data-i="' + i + '" x="' + x + '" y="' + (v >= 0 ? zero - h : zero) + '" width="' + w + '" height="' + Math.max(1, h) + '" rx="3" fill="' + col + '" style="transform-origin:' + (x + w / 2) + 'px ' + zero + 'px;transform:scaleY(' + (reduce ? 1 : 0) + ');transition:transform .8s cubic-bezier(.2,.8,.2,1) ' + (i * 40) + 'ms"/>';
      if (o.labels && o.labels[i]) out += '<text x="' + (x + w / 2) + '" y="' + (H - 6) + '" fill="#8E9AA1" font-size="11" text-anchor="middle">' + o.labels[i] + '</text>';
    });
    m.s.innerHTML = out;
    requestAnimationFrame(function () { $$('rect', m.s).forEach(function (r) { r.style.transform = 'scaleY(1)'; }); });
    var tip = $('.tip', box);
    $$('rect', m.s).forEach(function (r) {
      r.addEventListener('mouseenter', function () { r.setAttribute('opacity', '.75'); var i = +r.dataset.i; tipAt(tip, box, +r.getAttribute('x'), +r.getAttribute('y'), o.tip ? o.tip(i, vals[i]) : vals[i]); });
      r.addEventListener('mouseleave', function () { r.removeAttribute('opacity'); if (tip) tip.classList.remove('on'); });
    });
  }
  function spark(vals, up) {
    var mn = Math.min.apply(0, vals), mx = Math.max.apply(0, vals), d = '';
    vals.forEach(function (v, i) { d += (i ? 'L' : 'M') + (i / (vals.length - 1) * 100).toFixed(1) + ' ' + (3 + (mx - v) / ((mx - mn) || 1) * 24).toFixed(1); });
    return '<svg width="100" height="30" viewBox="0 0 100 30"><path d="' + d + '" fill="none" stroke="' + (up ? '#7FDDB0' : '#FF9A90') + '" stroke-width="1.5"/></svg>';
  }
  function walk(r, n, start, vol, drift) { var a = [start]; for (var i = 1; i < n; i++) a.push(a[i - 1] * (1 + (r() - .5 + (drift || 0)) * vol)); return a; }

  var drawers = {};   // page -> redraw fn
  var inited = {};

  /* =====================================================================
     PERPS — live on Hyperliquid
     ===================================================================== */
  var TF_MS = { '1m': 6e4, '5m': 3e5, '15m': 9e5, '1h': 36e5, '4h': 144e5, '1d': 864e5 };
  var P = { coin: 'BTC', mkts: [], byName: {}, mids: {}, cs: [], tf: '15m', side: 'long', ot: 'market', lev: 10, book: null, trades: [], user: null, subs: [], levSet: {}, busy: false, tradingOn: null, mm: 'cross', twaps: [], fillSub: null, fillAddr: null };
  function hl() { return window.HL; }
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
      var r = await Promise.all([hl().info.clearinghouseState({ user: a }), hl().info.frontendOpenOrders({ user: a }), hl().info.userFills({ user: a }), hl().twaps(a).catch(function () { return []; })]);
      if (a !== HWallet.address) return;
      P.user = { cs: r[0], orders: r[1], fills: r[2].slice(0, 40), twaps: r[3] };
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
  /* ---------- fills: a toast, and a system notification when the tab is in the background ---------- */
  async function watchFills() {
    var a = window.HWallet && HWallet.address;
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

  /* =====================================================================
     SWAP — live, routed by LI.FI, signed in the user's wallet
     ===================================================================== */
  var LIFI = 'https://li.quest/v1';
  var CHAINS = [
    { id: 42161, n: 'Arbitrum', rpc: 'https://arb1.arbitrum.io/rpc', def: ['USDC', 'ETH'] },
    { id: 8453, n: 'Base', rpc: 'https://base-rpc.publicnode.com', def: ['USDC', 'ETH'] },
    { id: 1, n: 'Ethereum', rpc: 'https://ethereum-rpc.publicnode.com', def: ['USDC', 'ETH'] },
    { id: 10, n: 'Optimism', rpc: 'https://optimism-rpc.publicnode.com', def: ['USDC', 'ETH'] },
    { id: 999, n: 'HyperEVM', rpc: 'https://rpc.hyperliquid.xyz/evm', def: ['USDT0', 'HYPE'] }
  ];
  var POPULAR = ['ETH', 'WETH', 'USDC', 'USDT', 'USDT0', 'WBTC', 'cbBTC', 'DAI', 'ARB', 'OP', 'HYPE', 'WHYPE', 'LINK', 'UNI', 'AAVE', 'USDe', 'PENDLE', 'GMX', 'AERO', 'DEGEN', 'cbETH', 'wstETH', 'weETH', 'LDO', 'CRV', 'ENA', 'MKR', 'PEPE'];
  var HL_MAP = { WETH: 'ETH', ETH: 'ETH', WBTC: 'BTC', cbBTC: 'BTC', tBTC: 'BTC', WHYPE: 'HYPE', HYPE: 'HYPE', cbETH: 'ETH', wstETH: 'ETH', weETH: 'ETH' };
  var STABLE = /^(USDC|USDT|USDT0|DAI|USDe|USDS|USDC\.e|FRAX|PYUSD|USDbC|USDH)$/;
  var NATIVE = '0x0000000000000000000000000000000000000000';
  var S = { chain: CHAINS[0], tokens: {}, tin: null, tout: null, slip: .5, range: '1d', dchain: null, q: null, routes: [], bal: {}, busy: false, seq: 0, err: null };

  function chainTokens() { return S.tokens[S.chain.id] || []; }
  function toUnits(str, d) {
    str = String(str).replace(/,/g, '').trim(); if (!/^\d*\.?\d*$/.test(str) || !str || str === '.') return 0n;
    var p = str.split('.'), w = p[0] || '0', f = (p[1] || '').slice(0, d).padEnd(d, '0');
    return BigInt(w) * (10n ** BigInt(d)) + BigInt(f || '0');
  }
  function fromUnits(v, d) { v = BigInt(v); var s = v.toString().padStart(d + 1, '0'); return parseFloat(s.slice(0, -d) + '.' + s.slice(-d)); }
  function tkIcon(t, cls) {
    if (!t) return '';
    if (HP[t.symbol]) return ic(t.symbol, cls);
    return '<span class="ic icw ' + (cls || '') + '" data-l="' + t.symbol[0] + '">' + (t.logoURI ? '<img src="' + t.logoURI + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</span>';
  }
  async function rpc(chain, method, params) {
    var r = await fetch(chain.rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: method, params: params }) });
    var j = await r.json(); if (j.error) throw new Error(j.error.message); return j.result;
  }
  function pad(a) { return a.toLowerCase().replace(/^0x/, '').padStart(64, '0'); }
  async function balanceOf(chain, token, owner) {
    if (token.address === NATIVE) return BigInt(await rpc(chain, 'eth_getBalance', [owner, 'latest']));
    return BigInt(await rpc(chain, 'eth_call', [{ to: token.address, data: '0x70a08231' + pad(owner) }, 'latest']) || '0x0');
  }
  async function allowance(chain, token, owner, spender) {
    return BigInt(await rpc(chain, 'eth_call', [{ to: token.address, data: '0xdd62ed3e' + pad(owner) + pad(spender) }, 'latest']) || '0x0');
  }
  async function loadTokens(chain) {
    if (S.tokens[chain.id]) return;
    var r = await fetch(LIFI + '/tokens?chains=' + chain.id); var j = await r.json();
    var list = (j.tokens && j.tokens[chain.id]) || [];
    list.forEach(function (t) { t.rank = POPULAR.indexOf(t.symbol); if (t.rank < 0) t.rank = 999; if (t.verificationStatus !== 'verified') t.rank += 500; });
    // one entry per popular symbol: the verified one with a USD price
    list.sort(function (a, b) { return a.rank - b.rank || (+b.priceUSD > 0) - (+a.priceUSD > 0); });
    S.tokens[chain.id] = list;
  }
  function outTokens() { return S.tokens[(S.dchain || S.chain).id] || []; }
  function isCross() { return S.dchain && S.dchain.id !== S.chain.id; }
  function findTokIn(l, sym) { for (var i = 0; i < l.length; i++) if (l[i].symbol === sym && l[i].verificationStatus === 'verified') return l[i]; for (i = 0; i < l.length; i++) if (l[i].symbol === sym) return l[i]; return l[0]; }
  function chainLabel() { $('#toChainBtn').innerHTML = (S.dchain || S.chain).n + ' <span class="cv">▼</span>'; }
  async function setDest(id) {
    var c = CHAINS.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    S.dchain = c; chainLabel(); S.q = null; S.routes = []; renderSwap();
    try { await loadTokens(c); } catch (e) { S.err = 'Could not load tokens for ' + c.n; renderSwap(); return; }
    var sym = S.tout && S.tout.symbol, l = outTokens(), t = sym && findTokIn(l, sym);
    S.tout = t && t.symbol === sym ? t : findTokIn(l, c.def[1]);
    loadBalances(); requote(true); swChart();
  }
  function findTok(sym) { var l = chainTokens(); for (var i = 0; i < l.length; i++) if (l[i].symbol === sym && l[i].verificationStatus === 'verified') return l[i]; for (i = 0; i < l.length; i++) if (l[i].symbol === sym) return l[i]; return l[0]; }
  async function setChain(id) {
    var follow = !S.dchain || S.dchain.id === S.chain.id;
    S.chain = CHAINS.filter(function (c) { return c.id === id; })[0] || CHAINS[0];
    if (follow) S.dchain = S.chain;
    $$('#swChains button').forEach(function (b) { b.classList.toggle('on', +b.dataset.c === S.chain.id); });
    S.q = null; S.routes = []; renderSwap();
    try { await loadTokens(S.chain); } catch (e) { S.err = 'Could not load tokens for ' + S.chain.n; renderSwap(); return; }
    S.tin = findTok(S.chain.def[0]);
    if (follow) S.tout = findTok(S.chain.def[1]);
    chainLabel(); loadBalances(); requote(); swChart();
  }
  async function loadBalances() {
    var a = window.HWallet && HWallet.address; S.bal = {};
    if (!a || !S.tin) { renderSwap(); return; }
    var ps = [[S.chain, S.tin, 'in'], [S.dchain || S.chain, S.tout, 'out']];
    await Promise.all(ps.map(async function (x) { if (!x[1]) return; try { S.bal[x[2]] = await balanceOf(x[0], x[1], a); } catch (e) {} }));
    renderSwap();
  }
  var rqTimer;
  function requote(now) { clearTimeout(rqTimer); rqTimer = setTimeout(getQuote, now ? 0 : 450); }
  async function getQuote() {
    var amt = S.tin ? toUnits($('#swIn').value, S.tin.decimals) : 0n, my = ++S.seq;
    S.err = null;
    var dc = (S.dchain || S.chain).id;
    if (!amt || !S.tin || !S.tout || (S.tin.address === S.tout.address && dc === S.chain.id)) { S.q = null; S.routes = []; renderSwap(); return; }
    S.loading = true; renderSwap();
    var from = (window.HWallet && HWallet.address) || '0x0000000000000000000000000000000000000001';
    var qs = 'fromChain=' + S.chain.id + '&toChain=' + dc + '&fromToken=' + S.tin.address + '&toToken=' + S.tout.address + '&fromAmount=' + amt + '&fromAddress=' + from + '&slippage=' + (S.slip / 100) + '&integrator=halcyon';
    var body = { fromChainId: S.chain.id, toChainId: dc, fromTokenAddress: S.tin.address, toTokenAddress: S.tout.address, fromAmount: String(amt), fromAddress: from, options: { slippage: S.slip / 100, order: 'CHEAPEST', integrator: 'halcyon', allowSwitchChain: false } };
    try {
      var res = await Promise.all([
        fetch(LIFI + '/quote?' + qs).then(function (r) { return r.json(); }),
        fetch(LIFI + '/advanced/routes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { routes: [] }; })
      ]);
      if (my !== S.seq) return;
      if (!res[0].estimate) throw new Error(res[0].message || 'No route found for this pair and size');
      S.q = res[0]; S.q.amt = amt; S.q.at = Date.now(); S.routes = (res[1].routes || []).slice(0, 5);
    } catch (e) { if (my !== S.seq) return; S.q = null; S.routes = []; S.err = errMsg(e); }
    S.loading = false; renderSwap();
  }
  function stepTools(q) {
    var st = (q.includedSteps || []).filter(function (s) { return s.type === 'swap' || s.type === 'cross'; });
    return st.length ? st.map(function (s) { return s.toolDetails ? s.toolDetails.name : s.tool; }) : [q.toolDetails ? q.toolDetails.name : q.tool];
  }
  function renderSwap() {
    var ti = S.tin, to = S.tout, q = S.q;
    $('#tokIn').innerHTML = ti ? tkIcon(ti) + ti.symbol + ' <span class="cv">▼</span>' : 'Select <span class="cv">▼</span>';
    $('#tokOut').innerHTML = to ? tkIcon(to) + to.symbol + ' <span class="cv">▼</span>' : 'Select <span class="cv">▼</span>';
    var conn = !!(window.HWallet && HWallet.address);
    var bi = ti && S.bal.in, bo = to && S.bal.out;
    $('#balIn').textContent = conn && bi != null ? fmt(fromUnits(bi, ti.decimals), 4) : '—';
    $('#balOut').textContent = conn && bo != null ? fmt(fromUnits(bo, to.decimals), 4) : '—';
    var a = ti ? num($('#swIn').value) : 0;
    $('#usdIn').textContent = ti && +ti.priceUSD ? '≈ ' + usd(a * ti.priceUSD) : '';
    var out = q ? fromUnits(q.estimate.toAmount, to.decimals) : 0, mn = q ? fromUnits(q.estimate.toAmountMin, to.decimals) : 0, dO = out > 1000 ? 2 : out > 1 ? 4 : 6;
    $('#swOut').value = q ? fmt(out, dO) : '';
    $('#usdOut').textContent = q ? '≈ ' + usd(+q.estimate.toAmountUSD || out * to.priceUSD) : (S.loading ? 'Finding the best route…' : '');
    if (q && a) { var r = out / a; $('#rateTx').innerHTML = (S.inv ? '1 ' + to.symbol + ' = ' + fmt(1 / r, dec(1 / r)) + ' ' + ti.symbol : '1 ' + ti.symbol + ' = ' + fmt(r, dec(r)) + ' ' + to.symbol) + ' <span class="q">⇄</span>'; }
    else $('#rateTx').innerHTML = S.err ? '<span class="down">' + S.err + '</span>' : '—';
    var inUsd = q ? +q.estimate.fromAmountUSD : 0, outUsd = q ? +q.estimate.toAmountUSD : 0, imp = inUsd && outUsd ? (1 - outUsd / inUsd) * 100 : 0;
    $('#impTx').innerHTML = q ? '<span class="' + (imp < .5 ? 'impact-ok' : imp < 2 ? 'impact-mid' : 'impact-hi') + '">' + (imp < .01 ? '<0.01' : imp.toFixed(2)) + '%</span>' : '—';
    $('#minTx').textContent = q ? fmt(mn, dO) + ' ' + to.symbol : '—';
    var gas = q ? (q.estimate.gasCosts || []).reduce(function (s, g) { return s + (+g.amountUSD || 0); }, 0) : 0;
    var fees = q ? (q.estimate.feeCosts || []).reduce(function (s, g) { return s + (+g.amountUSD || 0); }, 0) : 0;
    $('#feeTx').textContent = q ? (fees ? usd(fees) : '$0.00') : '—';
    $('#gasTx').textContent = q ? '≈ ' + usd(gas) : '—';
    var dur = q && q.estimate.executionDuration;
    $('#routeTx').textContent = q ? stepTools(q).join(' → ') + (isCross() && dur ? ' · about ' + Math.max(1, Math.round(dur / 60)) + ' min' : '') : '—';
    $('#slipTx').textContent = S.slip.toFixed(S.slip < 1 ? 2 : 1) + '%';
    var btn = $('#swBtn'), units = ti ? toUnits($('#swIn').value, ti.decimals) : 0n;
    if (!conn) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; }
    else {
      btn.dataset.act = 'swap';
      var low = bi != null && units > bi;
      btn.disabled = S.busy || !q || low;
      btn.textContent = S.busy ? S.busy : !units ? 'Enter an amount' : low ? 'Insufficient ' + ti.symbol + ' balance' : S.loading && !q ? 'Finding route…' : !q ? 'No route' : (isCross() ? 'Bridge ' : 'Swap ') + fmt(a, a < 1 ? 6 : 2) + ' ' + ti.symbol + ' for ' + to.symbol + (isCross() ? ' on ' + S.dchain.n : '');
    }
    renderRoutes();
  }
  function renderRoutes() {
    var to = S.tout, box = $('#routeViz'), rs = S.routes.length ? S.routes : (S.q ? [{ toAmount: S.q.estimate.toAmount, steps: [{ toolDetails: S.q.toolDetails }], gasCostUSD: 0 }] : []);
    $$('.tk', box).forEach(function (n) { n.remove(); });
    if (!box.clientWidth) return;
    var m = mount(box), W = m.W, H = m.H, out = '';
    if (!rs.length) { m.s.innerHTML = '<text x="' + W / 2 + '" y="' + H / 2 + '" fill="#8E9AA1" font-size="13" text-anchor="middle">' + (S.loading ? 'Comparing routes…' : 'Enter an amount to compare routes') + '</text>'; $('#venueTbl').innerHTML = ''; return; }
    var top = rs.slice(0, 3), x0 = 96, x1 = W - 96, ys = top.length === 1 ? [H / 2] : top.length === 2 ? [H * .3, H * .7] : [H * .2, H * .5, H * .8];
    var best = BigInt(rs[0].toAmount);
    top.forEach(function (r, i) {
      var y = ys[i], d = 'M' + x0 + ' ' + H / 2 + ' C ' + (x0 + 80) + ' ' + H / 2 + ', ' + (W / 2 - 90) + ' ' + y + ', ' + W / 2 + ' ' + y + ' S ' + (x1 - 80) + ' ' + H / 2 + ', ' + x1 + ' ' + H / 2;
      var nm = (r.steps[0].toolDetails || {}).name || 'Route';
      out += '<path d="' + d + '" fill="none" stroke="' + (i ? 'rgba(211,216,218,.28)' : '#E6D38A') + '" stroke-width="' + (i ? 2 : 4) + '" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#FFF7D6" stroke-width="1.6" stroke-dasharray="4 14" style="animation:dash ' + (1.2 + i * .5) + 's linear infinite" opacity="' + (i ? .45 : .9) + '"/>' +
        '<rect x="' + (W / 2 - 75) + '" y="' + (y - 13) + '" width="150" height="26" rx="13" fill="#20272C" stroke="' + (i ? 'rgba(211,216,218,.18)' : 'rgba(230,211,138,.6)') + '"/>' +
        '<text x="' + W / 2 + '" y="' + (y + 4) + '" text-anchor="middle" fill="' + (i ? '#C6CDD1' : '#E6D38A') + '" font-size="12" font-weight="600">' + (nm.length > 18 ? nm.slice(0, 17) + '…' : nm) + '</text>';
    });
    m.s.innerHTML = out;
    var mk2 = function (t, x) { return '<span class="tk" style="position:absolute;top:50%;transform:translateY(-50%);' + x + '">' + tkIcon(t) + t.symbol + '</span>'; };
    box.insertAdjacentHTML('beforeend', mk2(S.tin, 'left:0') + mk2(S.tout, 'right:0'));
    $('#venueTbl').innerHTML = '<thead><tr><th>Route</th><th>You receive</th><th>Network cost</th><th>vs best</th></tr></thead><tbody>' + rs.map(function (r, i) {
      var o = fromUnits(r.toAmount, to.decimals), diff = best ? Number(BigInt(r.toAmount) * 100000n / best) / 1000 - 100 : 0, td = r.steps[0].toolDetails || {};
      var path = r.steps.map(function (s) { return (s.toolDetails || {}).name || s.tool; }).join(' → ');
      return '<tr' + (i ? '' : ' class="me"') + '><td><span class="nm">' + (td.logoURI ? '<span class="ic icw sm" data-l="' + (td.name || '?')[0] + '"><img src="' + td.logoURI + '" alt="" onerror="this.remove()"></span>' : '') + path + '</span></td><td>' + fmt(o, o > 1000 ? 2 : o > 1 ? 4 : 6) + ' ' + to.symbol + '</td><td>' + (r.gasCostUSD ? usd(+r.gasCostUSD) : '—') + '</td><td>' + (!i ? '<span class="tag gd">Best</span>' : Math.abs(diff) < .001 ? '<span class="q">same</span>' : '<span class="' + (diff < 0 ? 'down' : 'up') + '">' + pct(diff, 3) + '</span>') + '</td></tr>';
    }).join('') + '</tbody>';
  }
  async function swChart() {
    if (!S.tin || !S.tout) return;
    var base = STABLE.test(S.tin.symbol) ? S.tout : S.tin, quoteT = base === S.tin ? S.tout : S.tin;
    var coin = HL_MAP[base.symbol] || base.symbol;
    $('#swPairTx').innerHTML = base.symbol + ' / ' + (STABLE.test(quoteT.symbol) ? 'USD' : quoteT.symbol);
    var box = $('#swChart');
    if (!window.HL) { whenHL(swChart); return; }
    var m = P.byName && P.byName[coin];
    if (!P.mkts.length) { try { await loadMarkets(); } catch (e) {} m = P.byName[coin]; }
    if (!m) { $('#swPairPx').innerHTML = (+base.priceUSD ? usd(+base.priceUSD, dec(+base.priceUSD)) : '') + ' <span class="q">· no chart for this token</span>'; box.innerHTML = '<div class="tip" id="swTip"></div>'; return; }
    var iv = { '1h': ['1m', 60, 6e4], '1d': ['15m', 96, 9e5], '1w': ['1h', 168, 36e5], '1m': ['4h', 180, 144e5] }[S.range];
    try {
      var raw = await hl().info.candleSnapshot({ coin: coin, interval: iv[0], startTime: Date.now() - iv[1] * iv[2], endTime: Date.now() });
      var vals = raw.map(function (c) { return +c.c; }), ts = raw.map(function (c) { return c.t; });
      if (!vals.length) return;
      var ch = (vals[vals.length - 1] / vals[0] - 1) * 100, p = vals[vals.length - 1];
      $('#swPairPx').innerHTML = usd(p, dec(p)) + ' <span class="' + (ch >= 0 ? 'up' : 'down') + '">' + pct(ch) + '</span> <span class="q">· Hyperliquid ' + coin + ' perp</span>';
      area(box, vals, { color: ch >= 0 ? '#7FDDB0' : '#FF9A90', fy: function (v) { return fmt(v, dec(v)); }, tip: function (i, v) { return '<b>' + usd(v, dec(v)) + '</b><br><span class="q">' + new Date(ts[i]).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span>'; } });
    } catch (e) {}
  }
  function tokenPicker(which) {
    var pc = which === 'out' ? (S.dchain || S.chain) : S.chain, toks = which === 'out' ? outTokens : chainTokens;
    var b = modal('Select a token on ' + pc.n, '<input class="srch" placeholder="Search symbol, name or paste address" id="tSearch"><div class="tlist" id="tList"></div>');
    var draw = function () {
      var q = ($('#tSearch').value || '').trim().toLowerCase(), l = toks();
      var res = q ? l.filter(function (t) { return t.symbol.toLowerCase().indexOf(q) > -1 || (t.name || '').toLowerCase().indexOf(q) > -1 || t.address.toLowerCase() === q; }) : l;
      $('#tList').innerHTML = res.slice(0, 60).map(function (t, i) {
        return '<button data-i="' + l.indexOf(t) + '">' + tkIcon(t, 'lg') + '<span class="nm2"><b>' + t.symbol + (t.verificationStatus === 'verified' ? '' : ' <span class="tag mu">unverified</span>') + '</b><small>' + (t.name || '') + ' · ' + t.address.slice(0, 6) + '…' + t.address.slice(-4) + '</small></span><span class="bal num">' + (+t.priceUSD ? usd(+t.priceUSD, dec(+t.priceUSD)) : '') + '</span></button>';
      }).join('') || '<div class="empty">No token found on ' + pc.n + '.</div>';
    };
    draw(); $('#tSearch').addEventListener('input', draw); setTimeout(function () { $('#tSearch').focus(); }, 50);
    b.addEventListener('click', function (e) {
      var t = e.target.closest('[data-i]'); if (!t) return;
      var k = toks()[+t.dataset.i], other = which === 'in' ? 'tout' : 'tin', mine = which === 'in' ? 'tin' : 'tout';
      if (!isCross() && S[other] && S[other].address === k.address) S[other] = S[mine];
      S[mine] = k; closeModal(); loadBalances(); requote(true); swChart();
    });
  }
  var HKEY = function () { return 'halcyon.swaps.' + ((window.HWallet && HWallet.address) || '').toLowerCase(); };
  function mySwaps() { try { return JSON.parse(localStorage.getItem(HKEY()) || '[]'); } catch (e) { return []; } }
  function renderRecent() {
    var list = mySwaps(), conn = !!(window.HWallet && HWallet.address);
    $('#swCount').textContent = conn ? list.length : '—';
    $('#recentSw').innerHTML = !conn ? '<tbody><tr><td class="q" style="text-align:left;padding:18px 0">Connect a wallet to see swaps made from this browser.</td></tr></tbody>' : !list.length ? '<tbody><tr><td class="q" style="text-align:left;padding:18px 0">No swaps yet. Your swaps appear here with a link to the transaction.</td></tr></tbody>' :
      '<thead><tr><th>Time</th><th>Chain</th><th>Sold</th><th>Received (est.)</th><th>Route</th><th>Status</th><th>Transaction</th></tr></thead><tbody>' + list.map(function (x) {
        return '<tr><td class="q">' + new Date(x.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td>' + x.c + '</td><td>' + x.a + '</td><td>' + x.b + '</td><td>' + x.r + '</td><td class="' + (x.s === 'Confirmed' ? 'up' : x.s === 'Failed' || x.s === 'Refunded' ? 'down' : 'gold') + '">' + x.s + '</td><td><a class="lnk" href="https://scan.li.fi/tx/' + x.h + '" target="_blank" rel="noopener">' + x.h.slice(0, 10) + '… ↗</a></td></tr>';
      }).join('') + '</tbody>';
  }
  function resumeBridges() { mySwaps().forEach(function (x) { if (x.x && (x.s === 'Bridging' || x.s === 'Pending') && Date.now() - x.t < 864e5) trackBridge(x); }); }
  function saveSwap(rec) { var l = mySwaps(), i = l.findIndex(function (x) { return x.h === rec.h; }); if (i > -1) l[i] = Object.assign(l[i], rec); else l.unshift(rec); localStorage.setItem(HKEY(), JSON.stringify(l.slice(0, 30))); renderRecent(); }
  /* bridges finish on the other chain later: ask LI.FI until it says done */
  var tracking = {};
  async function trackBridge(rec) {
    if (tracking[rec.h]) return; tracking[rec.h] = 1;
    for (var i = 0; i < 240; i++) {
      await new Promise(function (r) { setTimeout(r, 10000); });
      try {
        var s = await (await fetch(LIFI + '/status?txHash=' + rec.h + '&fromChain=' + rec.fc + '&toChain=' + rec.tc)).json();
        if (s.status === 'DONE') { rec.s = s.substatus === 'REFUNDED' ? 'Refunded' : s.substatus === 'PARTIAL' ? 'Done, other token' : 'Confirmed'; if (s.receiving && s.receiving.txHash) rec.rh = s.receiving.txHash; saveSwap(rec); toast(rec.s === 'Confirmed' ? 'Arrived on the other chain: ' + rec.b : 'Bridge finished: ' + rec.s.toLowerCase()); break; }
        if (s.status === 'FAILED') { rec.s = 'Failed'; saveSwap(rec); toast('The bridge failed. Check the transaction on LI.FI\'s explorer.'); break; }
      } catch (e) {}
    }
    delete tracking[rec.h];
  }
  async function doSwap() {
    var q = S.q, ti = S.tin, to = S.tout, a = HWallet.address, ch = S.chain;
    if (Date.now() - q.at > 25000) { await getQuote(); q = S.q; if (!q) throw new Error('Quote expired and no new route was found'); }
    if (ti.address !== NATIVE) {
      var spender = q.estimate.approvalAddress, al = await allowance(ch, ti, a, spender);
      if (al < q.amt) {
        S.busy = 'Approve ' + ti.symbol + ' in your wallet…'; renderSwap();
        var ah = await HWallet.sendTx({ chainId: ch.id, to: ti.address, data: '0x095ea7b3' + pad(spender) + q.amt.toString(16).padStart(64, '0') });
        S.busy = 'Waiting for approval…'; renderSwap();
        await HWallet.waitTx(ah);
      }
    }
    S.busy = 'Confirm the swap in your wallet…'; renderSwap();
    var tx = q.transactionRequest;
    var h = await HWallet.sendTx({ chainId: ch.id, to: tx.to, data: tx.data, value: tx.value || '0x0', gasLimit: tx.gasLimit });
    var out = fromUnits(q.estimate.toAmount, to.decimals), ain = fromUnits(q.amt, ti.decimals);
    var cross = isCross(), dch = S.dchain;
    var rec = { t: Date.now(), c: cross ? ch.n + ' → ' + dch.n : ch.n, fc: ch.id, tc: dch.id, x: cross ? 1 : 0, a: fmt(ain, ain < 1 ? 6 : 4) + ' ' + ti.symbol, b: fmt(out, out < 1 ? 6 : 4) + ' ' + to.symbol, r: stepTools(q).join(' → '), s: 'Pending', h: h };
    saveSwap(rec); toast('Swap submitted. Waiting for confirmation…');
    S.busy = 'Waiting for confirmation…'; renderSwap();
    try {
      await HWallet.waitTx(h);
      if (cross) { rec.s = 'Bridging'; saveSwap(rec); toast('Sent. LI.FI is bridging it to ' + dch.n + '.'); trackBridge(rec); }
      else { rec.s = 'Confirmed'; toast('Swap confirmed: ' + rec.b); }
    }
    catch (e) { rec.s = 'Failed'; throw e; }
    finally { saveSwap(rec); }
  }
  function initSwap() {
    $('#swChains').innerHTML = CHAINS.map(function (c) { return '<button data-c="' + c.id + '">' + c.n + '</button>'; }).join('');
    $('#swChains').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) setChain(+b.dataset.c); });
    fetch(LIFI + '/tools').then(function (r) { return r.json(); }).then(function (t) { $('#swVenues').textContent = t.exchanges.length; }).catch(function () {});
    $('#swIn').value = '100';
    $('#swIn').addEventListener('input', function () { renderSwap(); requote(); });
    $('#maxIn').addEventListener('click', function () { var b = S.tin && S.bal.in; if (b == null) return; var v = fromUnits(b, S.tin.decimals); if (S.tin.address === NATIVE) v = Math.max(0, v * .98); $('#swIn').value = String(+v.toFixed(Math.min(S.tin.decimals, 8))); renderSwap(); requote(true); });
    $('#swFlip').addEventListener('click', function () {
      var t = S.tin; S.tin = S.tout; S.tout = t;
      if (isCross()) { var c = S.chain; S.chain = S.dchain; S.dchain = c; $$('#swChains button').forEach(function (b) { b.classList.toggle('on', +b.dataset.c === S.chain.id); }); chainLabel(); } var o = num($('#swOut').value); if (o) $('#swIn').value = String(+o.toFixed(6)); loadBalances(); requote(true); swChart(); });
    $('#tokIn').addEventListener('click', function (e) { e.preventDefault(); tokenPicker('in'); });
    $('#tokOut').addEventListener('click', function (e) { e.preventDefault(); tokenPicker('out'); });
    $('#toChainBtn').addEventListener('click', function (e) {
      e.preventDefault();
      var b = modal('Receive on', '<div class="tlist">' + CHAINS.map(function (c) { return '<button data-dc="' + c.id + '"><span class="nm2"><b>' + c.n + '</b><small>' + (c.id === S.chain.id ? 'Same chain, a plain swap' : 'Bridged from ' + S.chain.n + ' by LI.FI') + '</small></span>' + (c.id === (S.dchain || S.chain).id ? '<span class="bal">✓</span>' : '') + '</button>'; }).join('') + '</div>');
      b.addEventListener('click', function (ev) { var x = ev.target.closest('[data-dc]'); if (!x) return; closeModal(); setDest(+x.dataset.dc); });
    });
    $('#rateTx').addEventListener('click', function () { S.inv = !S.inv; renderSwap(); });
    $('#slipBtn').addEventListener('click', function (e) { e.stopPropagation(); $('#slipPop').classList.toggle('on'); });
    $$('#slipChips button').forEach(function (b) { b.addEventListener('click', function () { $$('#slipChips button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); S.slip = +b.dataset.s; requote(true); }); });
    tabs($('#swRange'), function (b) { S.range = b.dataset.r; swChart(); });
    $('#swBtn').addEventListener('click', function () {
      if (this.dataset.act === 'connect') return connectWallet();
      if (!S.q || S.busy) return;
      S.busy = 'Preparing…'; renderSwap();
      doSwap().catch(function (e) { console.error(e); toast(errMsg(e)); })
        .finally(function () { S.busy = false; loadBalances(); requote(true); });
    });
    drawers.swap = function () { renderSwap(); swChart(); };
    setInterval(function () { if (curPage === 'swap' && !S.busy) requote(true); }, 20000);
    if (window.HWallet) HWallet.on(function () { loadBalances(); renderRecent(); requote(); resumeBridges(); }); else window.addEventListener('hwallet-ready', function () { HWallet.on(function () { loadBalances(); renderRecent(); requote(); resumeBridges(); }); });
    renderRecent(); setChain(42161);
  }

  /* OTC, Borrow, Earn and Rewards are static preview pages: nothing to initialise. */
  function noop() {}

  var curPage = null, INIT = { perps: initPerps, swap: initSwap, otc: noop, borrow: noop, earn: noop, rewards: noop };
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
    curPage = p; window.scrollTo(0, 0);
    document.title = p[0].toUpperCase() + p.slice(1) + ' · Halcyon';
    requestAnimationFrame(function () { drawers[p] && drawers[p](); });
  }
  function hide() { curPage = null; }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (curPage && drawers[curPage]) drawers[curPage](); }, 120); });
  function twFade() { $$('.app-page.on .tw').forEach(function (t) { t.classList.toggle('more', t.scrollWidth - t.clientWidth - t.scrollLeft > 4); }); }
  document.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('tw')) twFade(); }, true);
  setInterval(function () { if (curPage) twFade(); }, 1000);
  // preview pages: block anything that would move funds
  $$('.soonpg').forEach(function (pg) {
    pg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.closest('.tabs2,.chips,.ptabs,.acc,.dd .pop') || b.classList.contains('sw') || b.dataset.use != null || /copy/i.test(b.textContent)) return;
      if (b.classList.contains('btn') || b.dataset.fill != null || b.dataset.take != null || b.dataset.lend != null || b.dataset.repay != null || b.dataset.add != null || b.dataset.cx != null) {
        e.preventDefault(); e.stopImmediatePropagation();
        toast('Coming soon. Perps and Swap are live today.');
      }
    }, true);
  });
  window.HApp = { show: show, hide: hide };
})();
