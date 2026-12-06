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
  function closeModal() { $('#mdl').classList.remove('on'); }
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
  var S = { chain: CHAINS[0], tokens: {}, tin: null, tout: null, slip: .5, range: '1d', q: null, routes: [], bal: {}, busy: false, seq: 0, err: null };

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
  function findTok(sym) { var l = chainTokens(); for (var i = 0; i < l.length; i++) if (l[i].symbol === sym && l[i].verificationStatus === 'verified') return l[i]; for (i = 0; i < l.length; i++) if (l[i].symbol === sym) return l[i]; return l[0]; }
  async function setChain(id) {
    S.chain = CHAINS.filter(function (c) { return c.id === id; })[0] || CHAINS[0];
    $$('#swChains button').forEach(function (b) { b.classList.toggle('on', +b.dataset.c === S.chain.id); });
    S.q = null; S.routes = []; renderSwap();
    try { await loadTokens(S.chain); } catch (e) { S.err = 'Could not load tokens for ' + S.chain.n; renderSwap(); return; }
    S.tin = findTok(S.chain.def[0]); S.tout = findTok(S.chain.def[1]);
    loadBalances(); requote(); swChart();
  }
  async function loadBalances() {
    var a = window.HWallet && HWallet.address; S.bal = {};
    if (!a || !S.tin) { renderSwap(); return; }
    var ch = S.chain, ts = [S.tin, S.tout];
    await Promise.all(ts.map(async function (t) { try { S.bal[t.address] = await balanceOf(ch, t, a); } catch (e) {} }));
    renderSwap();
  }
  var rqTimer;
  function requote(now) { clearTimeout(rqTimer); rqTimer = setTimeout(getQuote, now ? 0 : 450); }
  async function getQuote() {
    var amt = S.tin ? toUnits($('#swIn').value, S.tin.decimals) : 0n, my = ++S.seq;
    S.err = null;
    if (!amt || !S.tin || !S.tout || S.tin.address === S.tout.address) { S.q = null; S.routes = []; renderSwap(); return; }
    S.loading = true; renderSwap();
    var from = (window.HWallet && HWallet.address) || '0x0000000000000000000000000000000000000001';
    var qs = 'fromChain=' + S.chain.id + '&toChain=' + S.chain.id + '&fromToken=' + S.tin.address + '&toToken=' + S.tout.address + '&fromAmount=' + amt + '&fromAddress=' + from + '&slippage=' + (S.slip / 100) + '&integrator=halcyon';
    var body = { fromChainId: S.chain.id, toChainId: S.chain.id, fromTokenAddress: S.tin.address, toTokenAddress: S.tout.address, fromAmount: String(amt), fromAddress: from, options: { slippage: S.slip / 100, order: 'CHEAPEST', integrator: 'halcyon', allowSwitchChain: false } };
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
    var bi = ti && S.bal[ti.address], bo = to && S.bal[to.address];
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
    $('#routeTx').textContent = q ? stepTools(q).join(' → ') : '—';
    $('#slipTx').textContent = S.slip.toFixed(S.slip < 1 ? 2 : 1) + '%';
    var btn = $('#swBtn'), units = ti ? toUnits($('#swIn').value, ti.decimals) : 0n;
    if (!conn) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; }
    else {
      btn.dataset.act = 'swap';
      var low = bi != null && units > bi;
      btn.disabled = S.busy || !q || low;
      btn.textContent = S.busy ? S.busy : !units ? 'Enter an amount' : low ? 'Insufficient ' + ti.symbol + ' balance' : S.loading && !q ? 'Finding route…' : !q ? 'No route' : 'Swap ' + fmt(a, a < 1 ? 6 : 2) + ' ' + ti.symbol + ' for ' + to.symbol;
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
    var b = modal('Select a token on ' + S.chain.n, '<input class="srch" placeholder="Search symbol, name or paste address" id="tSearch"><div class="tlist" id="tList"></div>');
    var draw = function () {
      var q = ($('#tSearch').value || '').trim().toLowerCase(), l = chainTokens();
      var res = q ? l.filter(function (t) { return t.symbol.toLowerCase().indexOf(q) > -1 || (t.name || '').toLowerCase().indexOf(q) > -1 || t.address.toLowerCase() === q; }) : l;
      $('#tList').innerHTML = res.slice(0, 60).map(function (t, i) {
        return '<button data-i="' + l.indexOf(t) + '">' + tkIcon(t, 'lg') + '<span class="nm2"><b>' + t.symbol + (t.verificationStatus === 'verified' ? '' : ' <span class="tag mu">unverified</span>') + '</b><small>' + (t.name || '') + ' · ' + t.address.slice(0, 6) + '…' + t.address.slice(-4) + '</small></span><span class="bal num">' + (+t.priceUSD ? usd(+t.priceUSD, dec(+t.priceUSD)) : '') + '</span></button>';
      }).join('') || '<div class="empty">No token found on ' + S.chain.n + '.</div>';
    };
    draw(); $('#tSearch').addEventListener('input', draw); setTimeout(function () { $('#tSearch').focus(); }, 50);
    b.addEventListener('click', function (e) {
      var t = e.target.closest('[data-i]'); if (!t) return;
      var k = chainTokens()[+t.dataset.i], other = which === 'in' ? 'tout' : 'tin', mine = which === 'in' ? 'tin' : 'tout';
      if (S[other] && S[other].address === k.address) S[other] = S[mine];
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
        return '<tr><td class="q">' + new Date(x.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td>' + x.c + '</td><td>' + x.a + '</td><td>' + x.b + '</td><td>' + x.r + '</td><td class="' + (x.s === 'Confirmed' ? 'up' : x.s === 'Failed' ? 'down' : 'gold') + '">' + x.s + '</td><td><a class="lnk" href="https://scan.li.fi/tx/' + x.h + '" target="_blank" rel="noopener">' + x.h.slice(0, 10) + '… ↗</a></td></tr>';
      }).join('') + '</tbody>';
  }
  function saveSwap(rec) { var l = mySwaps(), i = l.findIndex(function (x) { return x.h === rec.h; }); if (i > -1) l[i] = rec; else l.unshift(rec); localStorage.setItem(HKEY(), JSON.stringify(l.slice(0, 30))); renderRecent(); }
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
    var rec = { t: Date.now(), c: ch.n, a: fmt(ain, ain < 1 ? 6 : 4) + ' ' + ti.symbol, b: fmt(out, out < 1 ? 6 : 4) + ' ' + to.symbol, r: stepTools(q).join(' → '), s: 'Pending', h: h };
    saveSwap(rec); toast('Swap submitted. Waiting for confirmation…');
    S.busy = 'Waiting for confirmation…'; renderSwap();
    try { await HWallet.waitTx(h); rec.s = 'Confirmed'; toast('Swap confirmed: ' + rec.b); }
    catch (e) { rec.s = 'Failed'; throw e; }
    finally { saveSwap(rec); }
  }
  function initSwap() {
    $('#swChains').innerHTML = CHAINS.map(function (c) { return '<button data-c="' + c.id + '">' + c.n + '</button>'; }).join('');
    $('#swChains').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) setChain(+b.dataset.c); });
    fetch(LIFI + '/tools').then(function (r) { return r.json(); }).then(function (t) { $('#swVenues').textContent = t.exchanges.length; }).catch(function () {});
    $('#swIn').value = '100';
    $('#swIn').addEventListener('input', function () { renderSwap(); requote(); });
    $('#maxIn').addEventListener('click', function () { var b = S.tin && S.bal[S.tin.address]; if (b == null) return; var v = fromUnits(b, S.tin.decimals); if (S.tin.address === NATIVE) v = Math.max(0, v * .98); $('#swIn').value = String(+v.toFixed(Math.min(S.tin.decimals, 8))); renderSwap(); requote(true); });
    $('#swFlip').addEventListener('click', function () { var t = S.tin; S.tin = S.tout; S.tout = t; var o = num($('#swOut').value); if (o) $('#swIn').value = String(+o.toFixed(6)); loadBalances(); requote(true); swChart(); });
    $('#tokIn').addEventListener('click', function (e) { e.preventDefault(); tokenPicker('in'); });
    $('#tokOut').addEventListener('click', function (e) { e.preventDefault(); tokenPicker('out'); });
    $('#rateTx').addEventListener('click', function () { S.inv = !S.inv; renderSwap(); });
    $('#slipBtn').addEventListener('click', function (e) { e.stopPropagation(); $('#slipPop').classList.toggle('on'); });
    $$('#slipChips button').forEach(function (b) { b.addEventListener('click', function () { $$('#slipChips button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); S.slip = +b.dataset.s; requote(true); }); });
    tabs($('#swRange'), function (b) { S.range = b.dataset.r; swChart(); });
    $('#swBtn').addEventListener('click', function () {
      if (this.dataset.act === 'connect') return connectWallet();
      if (!S.q || S.busy) return;
      S.busy = 'Preparing…'; renderSwap();
      doSwap().catch(function (e) { console.error(e); toast(/denied|rejected/i.test(errMsg(e)) ? 'Cancelled in wallet' : errMsg(e)); })
        .finally(function () { S.busy = false; loadBalances(); requote(true); });
    });
    drawers.swap = function () { renderSwap(); swChart(); };
    setInterval(function () { if (curPage === 'swap' && !S.busy) requote(true); }, 20000);
    if (window.HWallet) HWallet.on(function () { loadBalances(); renderRecent(); requote(); }); else window.addEventListener('hwallet-ready', function () { HWallet.on(function () { loadBalances(); renderRecent(); requote(); }); });
    renderRecent(); setChain(42161);
  }

  /* =====================================================================
     OTC
     ===================================================================== */
  var OT = ['KITE', 'HYPE', 'ETH', 'DRIFT', 'SOL', 'PURR'];
  var O = { tok: 'All', side: 'sell', offers: [], mine: [], fills: [], ofSide: 'sell', exp: 7 };
  function initOtcData() {
    var r = seedRng(303), id = 1;
    OT.forEach(function (t) {
      for (var i = 0; i < 6; i++) { var prem = 1 + r() * 11, usdv = 800 + Math.pow(r(), 2) * 90000; O.offers.push({ id: id++, t: t, side: 'sell', px: T[t].p * (1 + prem / 100), amt: usdv / T[t].p, filled: Math.floor(r() * 4) * 15, exp: 1 + Math.floor(r() * 29), mk: addr(r), part: r() > .2 }); }
      for (i = 0; i < 4; i++) { prem = 1 + r() * 9; usdv = 500 + Math.pow(r(), 2) * 60000; O.offers.push({ id: id++, t: t, side: 'buy', px: T[t].p * (1 - prem / 100), amt: usdv / T[t].p, filled: Math.floor(r() * 3) * 10, exp: 1 + Math.floor(r() * 29), mk: addr(r), part: true }); }
    });
    for (var k = 0; k < 8; k++) { var t = OT[Math.floor(r() * OT.length)], s = r() > .4 ? 'sell' : 'buy', pr = (s === 'sell' ? 1 : -1) * (1 + r() * 8), a = (300 + r() * 20000) / T[t].p; O.fills.push({ ago: 3 + k * 11, t: t, s: s, a: a, px: T[t].p * (1 + pr / 100) }); }
  }
  function otcTable() {
    var list = O.offers.filter(function (o) { return o.side === O.side && (O.tok === 'All' || o.t === O.tok) && o.amt > 0; });
    list.sort(function (a, b) { return O.side === 'sell' ? (a.px / T[a.t].p) - (b.px / T[b.t].p) : (b.px / T[b.t].p) - (a.px / T[a.t].p); });
    $('#otcTbl').innerHTML = '<thead><tr><th>Token</th><th>Available</th><th>Price</th><th>vs market</th><th>Value</th><th>Filled</th><th>Expires</th><th>Maker</th><th></th></tr></thead><tbody>' + list.slice(0, 14).map(function (o) {
      var pm = (o.px / T[o.t].p - 1) * 100;
      return '<tr><td><span class="nm">' + ic(o.t) + o.t + '</span></td><td>' + fmt(o.amt, o.amt < 10 ? 3 : 0) + '</td><td>' + fmt(o.px, dec(o.px)) + '</td><td><span class="tag ' + (pm >= 0 ? 'gd' : 'up') + '">' + pct(pm, 1) + '</span></td><td>' + usd(o.amt * o.px, 0) + '</td><td><span class="fillbar"><i style="width:' + o.filled + '%"></i></span><span class="q">' + o.filled + '%</span></td><td class="q">' + o.exp + 'd</td><td class="q">' + o.mk + '</td><td><button class="sbtn gd" data-fill="' + o.id + '">' + (o.side === 'sell' ? 'Buy' : 'Sell') + '</button></td></tr>';
    }).join('') + '</tbody>';
    if (!list.length) $('#otcTbl').innerHTML = '<tr><td class="empty">No offers for this token yet. Be the first to post one.</td></tr>';
    $('#otcOpen').textContent = O.offers.filter(function (o) { return o.amt > 0; }).length;
  }
  function ladder() {
    var t = O.tok === 'All' ? 'KITE' : O.tok, box = $('#ladder'); if (!box.clientWidth) return;
    $('#ladderTx').textContent = t + ' offers by price vs market';
    var bins = []; for (var i = -12; i <= 12; i++) bins.push({ k: i, s: 0, b: 0 });
    O.offers.forEach(function (o) { if (o.t !== t || o.amt <= 0) return; var pm = Math.round((o.px / T[t].p - 1) * 100); var b = bins[clamp(pm + 12, 0, 24)]; b[o.side === 'sell' ? 's' : 'b'] += o.amt * o.px; });
    var m = mount(box), W = m.W, H = m.H, mx = 1; bins.forEach(function (b) { mx = Math.max(mx, b.s, b.b); });
    var bw = (W - 20) / bins.length, out = '', base = H - 26;
    bins.forEach(function (b, i) {
      var v = b.s || b.b, h = v / mx * (base - 14), x = 10 + i * bw + bw * .15, col = b.s ? '#D3D8DA' : '#7FDDB0';
      if (v) out += '<rect data-i="' + i + '" x="' + x + '" y="' + (base - h) + '" width="' + bw * .7 + '" height="' + h + '" rx="3" fill="' + col + '" opacity=".75" style="transform-origin:' + x + 'px ' + base + 'px;transform:scaleY(0);transition:transform .7s cubic-bezier(.2,.8,.2,1) ' + (i * 25) + 'ms"/>';
      if (b.k % 4 === 0) out += '<text x="' + (x + bw * .35) + '" y="' + (H - 8) + '" fill="#8E9AA1" font-size="11" text-anchor="middle">' + (b.k > 0 ? '+' : '') + b.k + '%</text>';
    });
    var mxp = 10 + 12 * bw + bw / 2;
    out += '<line x1="' + mxp + '" x2="' + mxp + '" y1="4" y2="' + base + '" stroke="#E6D38A" stroke-width="2"/><text x="' + (mxp + 6) + '" y="14" fill="#E6D38A" font-size="11">Market ' + fmt(T[t].p, dec(T[t].p)) + '</text>';
    m.s.innerHTML = out;
    requestAnimationFrame(function () { $$('rect', m.s).forEach(function (r) { r.style.transform = 'scaleY(1)'; }); });
    $$('rect', m.s).forEach(function (r) { r.addEventListener('mouseenter', function () { var b = bins[r.dataset.i]; tipAt($('#ladTip'), box, +r.getAttribute('x'), +r.getAttribute('y'), '<b>' + (b.k > 0 ? '+' : '') + b.k + '% vs market</b><br>' + (b.s ? 'Sell ' + usd(b.s, 0) : 'Buy ' + usd(b.b, 0))); }); r.addEventListener('mouseleave', function () { $('#ladTip').classList.remove('on'); }); });
  }
  function ofCalc() {
    var t = $('#ofTok').value, a = num($('#ofAmt').value), px = num($('#ofPx').value), sell = O.ofSide === 'sell';
    $('#ofMkt').textContent = fmt(T[t].p, dec(T[t].p)); $('#ofBal').textContent = sell ? fmt(T[t].bal, 2) + ' ' + t : fmt(T.USDC.bal, 2) + ' USDC';
    var pm = (px / T[t].p - 1) * 100; $('#ofPrem').textContent = px ? pct(pm, 1) + ' vs market' : '—';
    $('#ofTot').textContent = usd(a * px); $('#ofFee').textContent = usd(a * px * .001);
    $('#ofRecL').textContent = sell ? 'You receive' : 'You receive'; $('#ofRec').textContent = sell ? usd(a * px * .999) + ' USDC' : fmt(a * .999, 2) + ' ' + t;
    var bad = !a || !px || (sell ? a > T[t].bal : a * px > T.USDC.bal);
    $('#ofPost').disabled = bad; $('#ofPost').textContent = bad && a && px ? 'Insufficient balance' : (sell ? 'Post sell offer' : 'Post buy request');
  }
  function setPrem(p) { var t = $('#ofTok').value, s = O.ofSide === 'sell' ? 1 : -1; $('#ofPx').value = (T[t].p * (1 + s * p / 100)).toFixed(dec(T[t].p)); ofCalc(); }
  function myOffers() {
    if (!O.mine.length) { $('#myOffers').innerHTML = '<div class="empty">You have no open offers. Create one with the form above.</div>'; return; }
    $('#myOffers').innerHTML = '<table class="t"><thead><tr><th>Token</th><th>Side</th><th>Amount</th><th>Price</th><th>Filled</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>' + O.mine.map(function (o, i) {
      return '<tr' + (o.n ? ' class="new"' : '') + '><td><span class="nm">' + ic(o.t) + o.t + '</span></td><td class="' + (o.side === 'sell' ? 'down' : 'up') + '">' + (o.side === 'sell' ? 'Sell' : 'Buy') + '</td><td>' + fmt(o.amt0, 2) + '</td><td>' + fmt(o.px, dec(o.px)) + '</td><td><span class="fillbar"><i style="width:' + o.filled + '%"></i></span>' + o.filled + '%</td><td class="q">' + o.exp + 'd</td><td><span class="tag ' + (o.filled >= 100 ? 'up' : o.cancel ? 'mu' : 'gd') + '">' + (o.filled >= 100 ? 'Filled' : o.cancel ? 'Cancelled' : 'Open') + '</span></td><td>' + (o.filled < 100 && !o.cancel ? '<button class="sbtn" data-cx="' + i + '">Cancel</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>';
    O.mine.forEach(function (o) { o.n = false; });
  }
  function fillsTbl() {
    $('#otcFills').innerHTML = '<thead><tr><th>Time</th><th>Token</th><th>Side</th><th>Amount</th><th>Price</th><th>vs market</th><th>Value</th></tr></thead><tbody>' + O.fills.slice(0, 10).map(function (f) {
      var pm = (f.px / T[f.t].p - 1) * 100;
      return '<tr' + (f.n ? ' class="new"' : '') + '><td class="q">' + (f.ago ? f.ago + 'm ago' : 'just now') + '</td><td><span class="nm">' + ic(f.t, 'sm') + f.t + '</span></td><td class="' + (f.s === 'sell' ? 'down' : 'up') + '">' + (f.s === 'sell' ? 'Sold' : 'Bought') + '</td><td>' + fmt(f.a, f.a < 10 ? 3 : 0) + '</td><td>' + fmt(f.px, dec(f.px)) + '</td><td>' + pct(pm, 1) + '</td><td>' + usd(f.a * f.px, 0) + '</td></tr>';
    }).join('') + '</tbody>';
    O.fills.forEach(function (f) { f.n = false; });
  }
  function initOtc() {
    initOtcData();
    $('#otcTok').innerHTML = ['All'].concat(OT).map(function (t, i) { return '<button class="chip2' + (i ? '' : ' on') + '" data-t="' + t + '">' + t + '</button>'; }).join('');
    $$('#otcTok button').forEach(function (b) { b.addEventListener('click', function () { $$('#otcTok button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); O.tok = b.dataset.t; otcTable(); ladder(); if (O.tok !== 'All') { $('#ofTok').value = O.tok; setPrem(5); } }); });
    tabs($('#otcSide'), function (b) { O.side = b.dataset.s; otcTable(); });
    $('#ofTok').innerHTML = OT.map(function (t) { return '<option>' + t + '</option>'; }).join('');
    tabs($('#ofSide'), function (b) { O.ofSide = b.dataset.s; setPrem(+onTab($('#premChips')).dataset.p || 0); });
    $$('#premChips button').forEach(function (b) { b.addEventListener('click', function () { $$('#premChips button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); setPrem(+b.dataset.p); }); });
    tabs($('#ofExp'), function (b) { O.exp = +b.dataset.e; });
    $('#ofPart').addEventListener('click', function () { this.classList.toggle('on'); });
    $('#ofTok').addEventListener('change', function () { setPrem(+onTab($('#premChips')).dataset.p); });
    $('#ofAmt').addEventListener('input', ofCalc); $('#ofPx').addEventListener('input', function () { $$('#premChips button').forEach(function (x) { x.classList.remove('on'); }); ofCalc(); });
    setPrem(5);
    $('#ofPost').addEventListener('click', function () {
      var t = $('#ofTok').value, a = num($('#ofAmt').value), px = num($('#ofPx').value), sell = O.ofSide === 'sell';
      if (sell) T[t].bal -= a; else T.USDC.bal -= a * px;
      var o = { t: t, side: O.ofSide, amt0: a, px: px, filled: 0, exp: O.exp, n: true };
      O.mine.unshift(o); O.offers.push({ id: Date.now(), t: t, side: O.ofSide, px: px, amt: a, filled: 0, exp: O.exp, mk: '0x7a3f…c91e', part: $('#ofPart').classList.contains('on') });
      toast((sell ? 'Sell offer' : 'Buy request') + ' posted. ' + fmt(a, 2) + ' ' + t + ' in escrow'); myOffers(); otcTable(); ladder(); ofCalc();
      setTimeout(function () { if (o.cancel) return; o.filled = 35; toast('Your ' + t + ' offer was 35% filled'); myOffers(); }, 6000);
      setTimeout(function () { if (o.cancel) return; o.filled = 100; toast('Your ' + t + ' offer is fully filled'); myOffers(); }, 14000);
    });
    $('#myOffers').addEventListener('click', function (e) { var i = e.target.dataset.cx; if (i == null) return; var o = O.mine[i]; o.cancel = true; var left = o.amt0 * (1 - o.filled / 100); if (o.side === 'sell') T[o.t].bal += left; else T.USDC.bal += left * o.px; toast('Offer cancelled. Remaining tokens returned'); myOffers(); ofCalc(); });
    $('#otcTbl').addEventListener('click', function (e) {
      var id = e.target.dataset.fill; if (!id) return;
      var o = O.offers.filter(function (x) { return x.id == id; })[0], buy = o.side === 'sell';
      var b = modal((buy ? 'Buy ' : 'Sell ') + o.t + ' OTC', '<div class="kv2" style="margin-bottom:14px"><div class="r"><span>Price</span><b>' + fmt(o.px, dec(o.px)) + ' USDC</b></div><div class="r"><span>vs market</span><b>' + pct((o.px / T[o.t].p - 1) * 100, 1) + '</b></div><div class="r"><span>Available</span><b>' + fmt(o.amt, 2) + ' ' + o.t + '</b></div><div class="r"><span>Maker</span><b>' + o.mk + '</b></div></div>' +
        (o.part ? '<div class="levrow"><span>Amount</span><b id="fAmtTx">100%</b></div><input type="range" id="fAmt" min="5" max="100" value="100">' : '<p class="q" style="font-size:13px">This offer must be filled whole.</p>') +
        '<div class="kv2" style="margin:14px 0"><div class="r"><span>' + (buy ? 'You pay' : 'You receive') + '</span><b id="fPay">—</b></div><div class="r"><span>' + (buy ? 'You receive' : 'You send') + '</span><b id="fGet">—</b></div><div class="r"><span>Fee (0.10%)</span><b id="fFee">—</b></div></div><button class="btn" id="fGo">Confirm</button>');
      var calc = function () { var p = o.part ? +$('#fAmt', b).value : 100, a = o.amt * p / 100; if (o.part) { $('#fAmtTx', b).textContent = p + '% · ' + fmt(a, 2) + ' ' + o.t; rangeFill($('#fAmt', b)); } $('#fPay', b).textContent = usd(a * o.px); $('#fGet', b).textContent = fmt(a, 2) + ' ' + o.t; $('#fFee', b).textContent = usd(a * o.px * .001); return a; };
      calc(); if (o.part) $('#fAmt', b).addEventListener('input', calc);
      $('#fGo', b).addEventListener('click', function () {
        var a = calc(); o.amt -= a; o.filled = Math.min(100, o.filled + Math.round(a / (a + o.amt) * (100 - o.filled)));
        if (buy) { T[o.t].bal += a; T.USDC.bal -= a * o.px; } else { T[o.t].bal -= a; T.USDC.bal += a * o.px; }
        O.fills.unshift({ ago: 0, t: o.t, s: buy ? 'buy' : 'sell', a: a, px: o.px, n: true });
        closeModal(); toast('Settled: ' + fmt(a, 2) + ' ' + o.t + ' at ' + fmt(o.px, dec(o.px))); otcTable(); fillsTbl(); ladder(); ofCalc();
      });
    });
    otcTable(); myOffers(); fillsTbl();
    drawers.otc = ladder;
  }

  /* =====================================================================
     BORROW
     ===================================================================== */
  var C = {
    HYPE: { maxL: 75, th: 80, rate: 6.54, pool: 860e3, util: 71 },
    ETH: { maxL: 80, th: 85, rate: 5.2, pool: 310e3, util: 64 },
    BTC: { maxL: 80, th: 86, rate: 4.9, pool: 120e3, util: 58 },
    KITE: { maxL: 55, th: 65, rate: 8.1, pool: 54e3, util: 83 },
    SOL: { maxL: 70, th: 78, rate: 6.1, pool: 26e3, util: 49 },
    'HYPE-PERP': { maxL: 50, th: 60, rate: 7.2, pool: 0, util: 0, perp: true }
  };
  var B = { mode: 'flex', term: 30, loans: [{ c: 'HYPE', q: 300, debt: 7000, rate: 6.54, type: 'Flexible' }] };
  var cpx = function (k) { return k === 'HYPE-PERP' ? T.HYPE.p : T[k].p; };
  var cbal = function (k) { return k === 'HYPE-PERP' ? 10 : T[k].bal; };
  function fixedRate(d) { return { 7: 7.6, 30: 8.2, 90: 8.9 }[d]; }
  function bCalc(from) {
    var k = $('#bTok').value, c = C[k], q = num($('#bColl').value), px = cpx(k), cu = q * px;
    $('#bLtv').max = c.maxL; $('#bMaxLtv').textContent = 'Max ' + c.maxL + '%';
    if (from === 'amt') { var a = num($('#bAmt2').value); $('#bLtv').value = cu ? clamp(a / cu * 100, 1, c.maxL) : 1; }
    var ltv = +$('#bLtv').value, debt = from === 'amt' ? num($('#bAmt2').value) : cu * ltv / 100;
    if (from !== 'amt') $('#bAmt2').value = Math.floor(debt);
    rangeFill($('#bLtv')); $('#bLtvTx').textContent = ltv.toFixed(1) + '%';
    $('#bBal').textContent = fmt(cbal(k), 2) + (k === 'HYPE-PERP' ? ' HYPE long' : ''); $('#bCollUsd').textContent = '≈ ' + usd(cu); $('#bColPx').textContent = k + ' ' + usd(px, dec(px));
    $('#bMaxB').textContent = usd(cu * c.maxL / 100, 0);
    var rate = B.mode === 'flex' ? c.rate : fixedRate(B.term), hf = debt ? cu * c.th / 100 / debt : 9.99, liq = debt ? debt / (q * c.th / 100) : 0;
    $('#bRate').textContent = rate.toFixed(2) + '% APR ' + (B.mode === 'flex' ? 'variable' : 'fixed ' + B.term + 'd');
    $('#bInt').textContent = usd(debt * rate / 100 * 30 / 365); $('#bLiq').textContent = debt ? usd(liq, dec(liq)) : '—';
    $('#bPx').textContent = usd(px, dec(px)); $('#bRoom').textContent = debt ? '−' + ((1 - liq / px) * 100).toFixed(1) + '%' : '—';
    var go = $('#bGo'), over = q > cbal(k) || ltv > c.maxL + .01;
    go.disabled = !debt || over; go.textContent = over ? 'Not enough collateral' : 'Borrow ' + usd(debt, 0).replace('$', '') + ' USDC' + (B.mode === 'fixed' ? ' for ' + B.term + ' days' : '');
    gauge(hf); stress(q, px, debt, c);
  }
  function gauge(hf) {
    var g = $('#bGauge'), cx = 130, cy = 130, R = 110, f = clamp((hf - .8) / 2.2, 0, 1);
    var arc = function (a0, a1, col) { var p0 = [cx - R * Math.cos(a0 * Math.PI), cy - R * Math.sin(a0 * Math.PI)], p1 = [cx - R * Math.cos(a1 * Math.PI), cy - R * Math.sin(a1 * Math.PI)]; return '<path d="M' + p0 + ' A' + R + ' ' + R + ' 0 0 1 ' + p1 + '" fill="none" stroke="' + col + '" stroke-width="14" stroke-linecap="round"/>'; };
    if (!g.dataset.on) {
      g.innerHTML = arc(0, .09, '#FF9A90') + arc(.12, .32, '#E6D38A') + arc(.35, 1, '#7FDDB0') + '<g id="ndl" style="transform-origin:130px 130px;transition:transform .7s cubic-bezier(.2,.8,.2,1)"><line x1="130" y1="130" x2="40" y2="130" stroke="#EEF0EE" stroke-width="3" stroke-linecap="round"/></g><circle cx="130" cy="130" r="7" fill="#EEF0EE"/>';
      g.dataset.on = 1;
    }
    $('#ndl').style.transform = 'rotate(' + (f * 180) + 'deg)';
    $('#bHv').textContent = hf > 9 ? '∞' : hf.toFixed(2);
    var tag = $('#bHealthTag'); tag.textContent = hf >= 1.6 ? 'Healthy' : hf >= 1.2 ? 'Moderate' : 'At risk'; tag.className = 'tag ' + (hf >= 1.6 ? 'up' : hf >= 1.2 ? 'gd' : 'down');
  }
  function stress(q, px, debt, c) {
    var box = $('#bStress'); if (!box.clientWidth || !debt) return;
    var steps = []; for (var i = -60; i <= 40; i += 2) steps.push(i);
    var hfs = steps.map(function (s) { return q * px * (1 + s / 100) * c.th / 100 / debt; });
    var m = mount(box), W = m.W, H = m.H, pl = 8, pr = 50, pt = 10, pb = 24, mx = Math.max(3, hfs[hfs.length - 1] * 1.05);
    var x = function (i) { return pl + i / (steps.length - 1) * (W - pl - pr); }, y = function (v) { return pt + (mx - clamp(v, 0, mx)) / mx * (H - pt - pb); };
    var d = ''; hfs.forEach(function (v, i) { d += (i ? 'L' : 'M') + x(i) + ' ' + y(v); });
    var out = '<rect x="' + pl + '" y="' + y(1) + '" width="' + (W - pl - pr) + '" height="' + (H - pb - y(1)) + '" fill="rgba(255,154,144,.08)"/>';
    [1, 1.5, 2, 3].forEach(function (v) { out += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (v === 1 ? 'rgba(255,154,144,.6)' : 'rgba(211,216,218,.07)') + '" ' + (v === 1 ? 'stroke-dasharray="4 4"' : '') + '/><text x="' + (W - pr + 8) + '" y="' + (y(v) + 4) + '" fill="' + (v === 1 ? '#FF9A90' : '#8E9AA1') + '" font-size="11">' + v.toFixed(1) + '</text>'; });
    [-60, -40, -20, 0, 20, 40].forEach(function (s) { out += '<text x="' + x(steps.indexOf(s)) + '" y="' + (H - 6) + '" fill="#8E9AA1" font-size="11" text-anchor="' + (s === -60 ? 'start' : 'middle') + '">' + (s > 0 ? '+' : '') + s + '%</text>'; });
    var i0 = steps.indexOf(0);
    out += '<path d="' + d + '" fill="none" stroke="#E6D38A" stroke-width="2"/><circle cx="' + x(i0) + '" cy="' + y(hfs[i0]) + '" r="5" fill="#E6D38A" stroke="#161B1F" stroke-width="2"/><text x="' + (x(i0) + 8) + '" y="' + (y(hfs[i0]) - 8) + '" fill="#E6D38A" font-size="11">Now</text>';
    out += '<g class="hv" style="display:none"><line y1="' + pt + '" y2="' + (H - pb) + '" stroke="rgba(238,240,238,.25)" stroke-dasharray="3 3"/><circle r="4" fill="#EEF0EE"/></g>';
    m.s.innerHTML = out;
    var hv = $('.hv', m.s);
    m.s.onmousemove = function (e) { var r = m.s.getBoundingClientRect(), i = clamp(Math.round((e.clientX - r.left - pl) / (W - pl - pr) * (steps.length - 1)), 0, steps.length - 1); hv.style.display = ''; $('line', hv).setAttribute('x1', x(i)); $('line', hv).setAttribute('x2', x(i)); $('circle', hv).setAttribute('cx', x(i)); $('circle', hv).setAttribute('cy', y(hfs[i])); tipAt($('#bTip'), box, x(i), y(hfs[i]), 'Price ' + (steps[i] > 0 ? '+' : '') + steps[i] + '% → ' + usd(px * (1 + steps[i] / 100), dec(px)) + '<br>Health <b class="' + (hfs[i] < 1 ? 'down' : hfs[i] < 1.2 ? 'gold' : 'up') + '">' + hfs[i].toFixed(2) + '</b>' + (hfs[i] < 1 ? ' · liquidated' : '')); };
    m.s.onmouseleave = function () { hv.style.display = 'none'; $('#bTip').classList.remove('on'); };
  }
  function loansTbl() {
    if (!B.loans.length) { $('#myLoans').innerHTML = '<div class="empty">No open loans.</div>'; return; }
    $('#myLoans').innerHTML = '<table class="t"><thead><tr><th>Collateral</th><th>Debt</th><th>Rate</th><th>Health</th><th>Liq. price</th><th>Accrued (30d)</th><th></th></tr></thead><tbody>' + B.loans.map(function (l, i) {
      var c = C[l.c], px = cpx(l.c), hf = l.q * px * c.th / 100 / l.debt, liq = l.debt / (l.q * c.th / 100);
      return '<tr' + (l.n ? ' class="new"' : '') + '><td><span class="nm">' + ic(l.c === 'HYPE-PERP' ? 'HYPE' : l.c) + '<span>' + fmt(l.q, 2) + ' ' + l.c + '<small>' + usd(l.q * px, 0) + '</small></span></span></td><td>' + usd(l.debt) + ' USDC</td><td>' + l.rate.toFixed(2) + '%<small class="q" style="display:block">' + l.type + '</small></td><td><span class="meter ' + (hf >= 1.6 ? 'up' : '') + '" style="display:inline-block;width:70px;vertical-align:middle;margin-right:8px"><i style="width:' + clamp(hf / 3 * 100, 4, 100) + '%;' + (hf < 1.2 ? 'background:#FF9A90' : '') + '"></i></span>' + hf.toFixed(2) + '</td><td>' + usd(liq, dec(liq)) + '</td><td>' + usd(l.debt * l.rate / 100 * 30 / 365) + '</td><td style="display:flex;gap:6px;justify-content:flex-end"><button class="sbtn" data-add="' + i + '">Add</button><button class="sbtn gd" data-repay="' + i + '">Repay</button></td></tr>';
    }).join('') + '</tbody></table>';
    B.loans.forEach(function (l) { l.n = false; });
  }
  function initBorrow() {
    $('#bTok').innerHTML = Object.keys(C).map(function (k) { return '<option value="' + k + '">' + k + '</option>'; }).join('');
    tabs($('#bMode'), function (b) { B.mode = b.dataset.m; $('#bTermWrap').style.display = B.mode === 'fixed' ? '' : 'none'; bCalc(); });
    tabs($('#bTerm'), function (b) { B.term = +b.dataset.d; bCalc(); });
    $('#bTok').addEventListener('change', function () { $('#bColl').value = Math.floor(cbal(this.value) / 3 * 100) / 100; $('#bLtv').value = Math.min(40, C[this.value].maxL - 5); bCalc(); });
    $('#bColl').addEventListener('input', function () { bCalc(); }); $('#bLtv').addEventListener('input', function () { bCalc(); }); $('#bAmt2').addEventListener('input', function () { bCalc('amt'); });
    $('#bMax').addEventListener('click', function () { $('#bColl').value = cbal($('#bTok').value); bCalc(); });
    $('#bGo').addEventListener('click', function () {
      var k = $('#bTok').value, q = num($('#bColl').value), d = num($('#bAmt2').value);
      B.loans.unshift({ c: k, q: q, debt: d, rate: B.mode === 'flex' ? C[k].rate : fixedRate(B.term), type: B.mode === 'flex' ? 'Flexible' : 'Fixed · ' + B.term + 'd', n: true });
      if (k !== 'HYPE-PERP') T[k].bal -= q; T.USDC.bal += d;
      toast('Borrowed ' + usd(d, 0) + ' USDC against ' + fmt(q, 2) + ' ' + k); loansTbl(); bCalc();
    });
    $('#collTbl').innerHTML = '<thead><tr><th>Asset</th><th>Price</th><th>Max LTV</th><th>Liquidation at</th><th>Flexible APR</th><th>Pool available</th><th>Utilization</th><th></th></tr></thead><tbody>' + Object.keys(C).map(function (k) {
      var c = C[k], px = cpx(k);
      return '<tr><td><span class="nm">' + ic(k === 'HYPE-PERP' ? 'HYPE' : k) + '<span>' + k + '<small>' + (c.perp ? 'Open perp position' : T[k].n) + '</small></span></span></td><td>' + usd(px, dec(px)) + '</td><td>' + c.maxL + '%</td><td>' + c.th + '% LTV</td><td class="gold">' + c.rate.toFixed(2) + '%</td><td>' + (c.pool ? compact(c.pool) : 'Shared') + '</td><td>' + (c.util ? '<span class="meter" style="display:inline-block;width:70px;vertical-align:middle;margin-right:8px"><i style="width:' + c.util + '%"></i></span>' + c.util + '%' : '—') + '</td><td><button class="sbtn gd" data-use="' + k + '">Use</button></td></tr>';
    }).join('') + '</tbody>';
    $('#collTbl').addEventListener('click', function (e) { var k = e.target.dataset.use; if (!k) return; $('#bTok').value = k; $('#bTok').dispatchEvent(new Event('change')); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    var r = seedRng(55), offers = [];
    [[7.9, 3000, 7, 80], [8.1, 12000, 30, 80], [8.4, 7500, 30, 80], [8.6, 8000, 30, 85], [8.9, 25000, 90, 75], [9.1, 40000, 90, 70], [9.4, 15000, 30, 65]].forEach(function (o) { offers.push({ r: o[0], a: o[1], d: o[2], l: o[3], m: addr(r) }); });
    $('#lendTbl').innerHTML = '<thead><tr><th>Lender</th><th>Rate (fixed)</th><th>USDC available</th><th>Term</th><th>Liquidation level</th><th>Collateral</th><th></th></tr></thead><tbody>' + offers.map(function (o, i) {
      return '<tr><td class="q">' + o.m + '</td><td class="gold">' + o.r.toFixed(2) + '%</td><td>' + fmt(o.a, 0) + '</td><td>' + o.d + ' days</td><td>' + o.l + '% LTV</td><td><span class="nm">' + ic('HYPE', 'sm') + ic('ETH', 'sm') + ic('BTC', 'sm') + '</span></td><td><button class="sbtn gd" data-take="' + i + '">Take</button></td></tr>';
    }).join('') + '</tbody>';
    $('#lendTbl').addEventListener('click', function (e) {
      var i = e.target.dataset.take; if (i == null) return; var o = offers[i];
      var b = modal('Take fixed-rate offer', '<div class="kv2" style="margin-bottom:12px"><div class="r"><span>Rate</span><b class="gold">' + o.r.toFixed(2) + '% fixed</b></div><div class="r"><span>Term</span><b>' + o.d + ' days</b></div><div class="r"><span>Available</span><b>' + fmt(o.a, 0) + ' USDC</b></div></div><label class="inp s"><span class="lb">Borrow (USDC)</span><span class="rw"><input id="tkA" value="' + Math.min(o.a, 5000) + '"></span></label><label class="inp s" style="margin-top:8px"><span class="lb">Collateral (HYPE)</span><span class="rw"><input id="tkC" value="150"></span></label><div class="kv2" style="margin:14px 0"><div class="r"><span>You repay</span><b id="tkR">—</b></div><div class="r"><span>Health factor</span><b id="tkH">—</b></div></div><button class="btn" id="tkGo">Take offer</button>');
      var calc = function () { var a = num($('#tkA', b).value), c = num($('#tkC', b).value), hf = c * T.HYPE.p * C.HYPE.th / 100 / (a || 1); $('#tkR', b).textContent = usd(a * (1 + o.r / 100 * o.d / 365)) + ' on day ' + o.d; $('#tkH', b).innerHTML = '<span class="' + (hf >= 1.6 ? 'up' : hf >= 1.2 ? 'gold' : 'down') + '">' + hf.toFixed(2) + '</span>'; $('#tkGo', b).disabled = !a || a > o.a || hf < 1.1 || c > T.HYPE.bal; };
      calc(); $('#tkA', b).addEventListener('input', calc); $('#tkC', b).addEventListener('input', calc);
      $('#tkGo', b).addEventListener('click', function () { var a = num($('#tkA', b).value), c = num($('#tkC', b).value); B.loans.unshift({ c: 'HYPE', q: c, debt: a, rate: o.r, type: 'Fixed · ' + o.d + 'd', n: true }); T.HYPE.bal -= c; T.USDC.bal += a; closeModal(); toast('Fixed loan opened at ' + o.r.toFixed(2) + '%'); loansTbl(); bCalc(); });
    });
    $('#myLoans').addEventListener('click', function (e) {
      var ri = e.target.dataset.repay, ai = e.target.dataset.add;
      if (ri != null) {
        var l = B.loans[ri], b = modal('Repay loan', '<label class="inp s"><span class="lb"><span>Repay (USDC)</span><span>Debt ' + usd(l.debt) + '</span></span><span class="rw"><input id="rpA" value="' + l.debt.toFixed(2) + '"></span></label><div class="kv2" style="margin:14px 0"><div class="r"><span>Wallet USDC</span><b>' + usd(T.USDC.bal) + '</b></div><div class="r"><span>Debt after</span><b id="rpD">—</b></div></div><button class="btn" id="rpGo">Repay</button>');
        var c2 = function () { var a = num($('#rpA', b).value); $('#rpD', b).textContent = usd(Math.max(0, l.debt - a)); $('#rpGo', b).disabled = !a || a > T.USDC.bal || a > l.debt + .01; }; c2(); $('#rpA', b).addEventListener('input', c2);
        $('#rpGo', b).addEventListener('click', function () { var a = num($('#rpA', b).value); l.debt -= a; T.USDC.bal -= a; if (l.debt < .01) { if (l.c !== 'HYPE-PERP') T[l.c].bal += l.q; B.loans.splice(ri, 1); toast('Loan repaid. Collateral returned'); } else toast('Repaid ' + usd(a)); closeModal(); loansTbl(); bCalc(); });
      }
      if (ai != null) { var L = B.loans[ai], add = L.c === 'HYPE-PERP' ? 0 : Math.min(T[L.c].bal, L.q * .2); if (add > 0) { L.q += add; T[L.c].bal -= add; toast('Added ' + fmt(add, 2) + ' ' + L.c + ' collateral'); } else toast('No more ' + L.c + ' in wallet'); loansTbl(); }
    });
    loansTbl(); bCalc();
    drawers.borrow = function () { bCalc(); };
  }

  /* =====================================================================
     EARN
     ===================================================================== */
  var E = { metric: 'apy', side: 'dep', mine: 0 };
  var er = seedRng(808), apy = [], tvl = [], a0 = 3.9, t0 = 5.2e6;
  for (var ei = 0; ei < 90; ei++) { a0 = clamp(a0 + (er() - .48) * .18, 3.2, 5.2); apy.push(a0); t0 *= 1 + (er() - .42) * .006; tvl.push(t0); }
  apy[89] = 4.33; var tk = 6.21e6 / tvl[89]; tvl = tvl.map(function (v) { return v * tk; });
  function earnChart() {
    var v = E.metric === 'apy' ? apy : tvl;
    area($('#eChart'), v, { fy: E.metric === 'apy' ? function (x) { return x.toFixed(2) + '%'; } : function (x) { return compact(x); }, labels: [[0, '90d ago'], [30, '60d'], [60, '30d'], [89, 'Today']], tip: function (i, x) { return '<b>' + (E.metric === 'apy' ? x.toFixed(2) + '% APY' : compact(x) + ' deposits') + '</b><br><span class="q">' + (89 - i) + ' days ago</span>'; } });
  }
  function earnRender() {
    var a = num($('#eAmt').value), m = +$('#ePer').value, dep = E.side === 'dep';
    rangeFill($('#ePer')); $('#ePerTx').textContent = m + (m === 1 ? ' month' : ' months');
    var base = dep ? E.mine + a : Math.max(0, E.mine - a);
    var earn = (dep ? a : E.mine) * (Math.pow(1.0433, m / 12) - 1);
    $('#eProj').textContent = usd(dep ? a * (Math.pow(1.0433, m / 12) - 1) : earn);
    $('#eBal').textContent = fmt(dep ? T.USDC.bal : E.mine, 2); $('#eMine').textContent = usd(E.mine); $('#eLb').textContent = dep ? 'Deposit' : 'Withdraw';
    var go = $('#eGo'), over = dep ? a > T.USDC.bal : a > E.mine;
    go.disabled = !a || over; go.textContent = !a ? 'Enter an amount' : over ? (dep ? 'Insufficient USDC' : 'More than your balance') : (dep ? 'Deposit ' : 'Withdraw ') + fmt(a, 2) + ' USDC';
    var pts = []; for (var i = 0; i <= m; i++) pts.push((dep ? a : E.mine) * Math.pow(1.0433, i / 12));
    if (pts.length < 2) pts.push(pts[0]);
    area($('#eProjCh'), pts, { pad: { l: 4, r: 4, t: 8, b: 6 }, fy: function () { return ''; } });
  }
  function initEarn() {
    tabs($('#eMetric'), function (b) { E.metric = b.dataset.m; earnChart(); });
    tabs($('#eSide'), function (b) { E.side = b.dataset.s; $('#eAmt').value = E.side === 'dep' ? 2000 : E.mine.toFixed(2); earnRender(); });
    $('#eAmt').addEventListener('input', earnRender); $('#ePer').addEventListener('input', earnRender);
    $('#eMax').addEventListener('click', function () { $('#eAmt').value = (E.side === 'dep' ? T.USDC.bal : E.mine).toFixed(2); earnRender(); });
    $('#eGo').addEventListener('click', function () { var a = num($('#eAmt').value); if (E.side === 'dep') { T.USDC.bal -= a; E.mine += a; toast('Deposited ' + usd(a) + ' into the Halcyon Vault'); } else { T.USDC.bal += a; E.mine -= a; toast('Withdrew ' + usd(a)); } earnRender(); });
    var parts = [['HYPE pool', 46, '#8FD3B8'], ['ETH pool', 17, '#9BB7E0'], ['KITE pool', 11, '#A9A2E0'], ['Idle', 26, '#3A444C']], acc = 0, svg = '';
    parts.forEach(function (p, i) {
      var r = 48, cf = 2 * Math.PI * r, len = p[1] / 100 * cf;
      svg += '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + p[2] + '" stroke-width="16" stroke-dasharray="' + (len - 2) + ' ' + cf + '" stroke-dashoffset="' + (-acc) + '" transform="rotate(-90 60 60)" style="transition:stroke-dasharray 1s ' + (i * .15) + 's"/>';
      acc += len;
    });
    $('#eDonut').innerHTML = svg + '<text x="60" y="58" text-anchor="middle" fill="#EEF0EE" font-size="16" font-family="Spectral,serif">74%</text><text x="60" y="74" text-anchor="middle" fill="#8E9AA1" font-size="9">lent out</text>';
    $('#eLegend').innerHTML = parts.map(function (p) { return '<li><i style="background:' + p[2] + '"></i>' + p[0] + '<b>' + p[1] + '%</b></li>'; }).join('');
    var r = seedRng(64), reqs = [];
    for (var i = 0; i < 7; i++) { var c = ['HYPE', 'ETH', 'BTC', 'KITE'][Math.floor(r() * 4)], amt = Math.round((1 + r() * 30)) * 500, rate = 7.5 + r() * 3.5, d = [7, 30, 30, 90][Math.floor(r() * 4)], cr = 140 + Math.floor(r() * 80); reqs.push({ b: addr(r), c: c, a: amt, r: rate, d: d, cr: cr }); }
    var reqTbl = function () {
      $('#reqTbl').innerHTML = '<thead><tr><th>Borrower</th><th>Collateral</th><th>Backed by</th><th>Amount</th><th>Rate</th><th>Term</th><th>You earn</th><th></th></tr></thead><tbody>' + reqs.map(function (q, i) {
        return '<tr' + (q.done ? ' style="opacity:.45"' : '') + '><td class="q">' + q.b + '</td><td><span class="nm">' + ic(q.c, 'sm') + q.c + '</span></td><td><span class="tag up">' + q.cr + '%</span></td><td>' + fmt(q.a, 0) + ' USDC</td><td class="gold">' + q.r.toFixed(2) + '%</td><td>' + q.d + ' days</td><td>' + usd(q.a * q.r / 100 * q.d / 365) + '</td><td>' + (q.done ? '<span class="tag mu">Filled</span>' : '<button class="sbtn gd" data-lend="' + i + '">Lend</button>') + '</td></tr>';
      }).join('') + '</tbody>';
    };
    reqTbl();
    $('#reqTbl').addEventListener('click', function (e) {
      var i = e.target.dataset.lend; if (i == null) return; var q = reqs[i];
      var b = modal('Lend ' + fmt(q.a, 0) + ' USDC', '<div class="kv2" style="margin-bottom:14px"><div class="r"><span>Borrower</span><b>' + q.b + '</b></div><div class="r"><span>Rate</span><b class="gold">' + q.r.toFixed(2) + '% fixed</b></div><div class="r"><span>Term</span><b>' + q.d + ' days</b></div><div class="r"><span>Collateral in escrow</span><b>' + q.c + ' worth ' + q.cr + '% of loan</b></div><div class="r"><span>You get back</span><b>' + usd(q.a * (1 + q.r / 100 * q.d / 365 * .9)) + '</b></div><div class="r"><span>Wallet USDC</span><b>' + usd(T.USDC.bal) + '</b></div></div><button class="btn" id="lgo"' + (q.a > T.USDC.bal ? ' disabled' : '') + '>' + (q.a > T.USDC.bal ? 'Insufficient USDC' : 'Confirm loan') + '</button>');
      $('#lgo', b).addEventListener('click', function () { T.USDC.bal -= q.a; q.done = true; closeModal(); toast('Loan funded. Earning ' + q.r.toFixed(2) + '% for ' + q.d + ' days'); reqTbl(); earnRender(); });
    });
    earnRender();
    drawers.earn = function () { earnChart(); earnRender(); };
  }

  /* =====================================================================
     REWARDS
     ===================================================================== */
  function initRewards() {
    var wk = [6200, 8900, 7400, 11800, 9800, 13600, 18200, 21400, 22900], wl = [];
    var labels = ['16 Oct', '23 Oct', '30 Oct', '6 Nov', '13 Nov', '20 Nov', '27 Nov', '4 Dec', 'Next'];
    wk = [4100, 5600].concat(wk).concat([24180]); labels = ['2 Oct', '9 Oct'].concat(labels.slice(0, 8)).concat(['11 Dec (est.)']);
    wk = wk.slice(-12); labels = labels.slice(-12);
    var brk = [['Perps', 52], ['Swap', 14], ['Borrow', 11], ['Earn', 9], ['OTC', 8], ['Referrals', 6]];
    $('#rBrk').innerHTML = brk.map(function (b) { return '<li><span>' + b[0] + '</span><span class="meter"><i style="width:0%" data-w="' + b[1] / 52 * 100 + '"></i></span><b>' + fmt(116050 * b[1] / 100, 0) + '</b></li>'; }).join('');
    var r = seedRng(21), fr = [];
    for (var i = 0; i < 8; i++) fr.push({ a: addr(r), j: Math.floor(3 + r() * 60) + 'd ago', v: 2000 + Math.pow(r(), 2) * 400000, p: Math.floor(1000 + r() * 30000) });
    fr.sort(function (a, b) { return b.v - a.v; });
    $('#friendsTbl').innerHTML = '<thead><tr><th>Friend</th><th>Joined</th><th>Volume (30d)</th><th>Their points</th><th>Your share</th></tr></thead><tbody>' + fr.map(function (f) { return '<tr><td>' + f.a + '</td><td class="q">' + f.j + '</td><td>' + compact(f.v) + '</td><td>' + fmt(f.p, 0) + '</td><td class="gold">+' + fmt(f.p * .15, 0) + ' pts</td></tr>'; }).join('') + '</tbody>';
    var lb = []; for (i = 0; i < 10; i++) lb.push({ r: i + 1, a: addr(r), p: Math.round(2.4e6 / Math.pow(i + 1, .9)), v: 9e7 / Math.pow(i + 1, 1.1), t: ['Dusk', 'Dusk', 'Dusk', 'Noon', 'Dusk', 'Noon', 'Noon', 'Dusk', 'Noon', 'Dawn'][i] });
    $('#lbTbl').innerHTML = '<thead><tr><th>Rank</th><th>Trader</th><th>Points</th><th>Volume</th><th>Tier</th></tr></thead><tbody>' + lb.map(function (x) {
      return '<tr><td>' + (x.r <= 3 ? '<span class="tag gd">' + ['🥇', '🥈', '🥉'][x.r - 1] + ' ' + x.r + '</span>' : x.r) + '</td><td>' + x.a + '</td><td>' + fmt(x.p, 0) + '</td><td>' + compact(x.v) + '</td><td><span class="tag mu">' + x.t + '</span></td></tr>';
    }).join('') + '<tr><td colspan="5" class="q" style="text-align:center;padding:6px">· · ·</td></tr><tr class="me"><td><b>37</b></td><td><b>You · 0x7a3f…c91e</b></td><td><b>116,050</b></td><td>$4.12M</td><td><span class="tag gd">Noon</span></td></tr></tbody>';
    var copy = function (t, msg) { try { navigator.clipboard.writeText(t).then(function () { toast(msg); }, function () { toast(msg); }); } catch (e) { toast(msg); } };
    $('#cpCode').addEventListener('click', function () { copy('KINGFISHER', 'Referral code copied'); });
    $('#cpLink').addEventListener('click', function () { copy('https://halcyon.app/join/KINGFISHER', 'Invite link copied'); });
    var cd = function () {
      var n = new Date(), t = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), 12));
      var add = (5 - n.getUTCDay() + 7) % 7; t.setUTCDate(t.getUTCDate() + add); if (t <= n) t.setUTCDate(t.getUTCDate() + 7);
      var s = Math.floor((t - n) / 1000), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      $$('#rCd b').forEach(function (b, i) { b.textContent = String(v[i]).padStart(2, '0'); });
    };
    cd(); setInterval(cd, 1000);
    drawers.rewards = function () {
      bars($('#rWeek'), wk, { labels: labels.map(function (l, i) { return i % 2 === 1 || i === wk.length - 1 ? l.replace(' (est.)', '') : ''; }), col: function (v, i) { return i === wk.length - 1 ? 'rgba(230,211,138,.35)' : '#E6D38A'; }, tip: function (i, v) { return '<b>+' + fmt(v, 0) + ' pts</b><br><span class="q">' + labels[i] + '</span>'; } });
      $$('#rBrk i').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
      if (!drawers._counted) {
        drawers._counted = 1; var el = $('#rPts'), t0 = performance.now(), end = 116050;
        var step = function (now) { var p = Math.min(1, (now - t0) / 1600), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(end * e, 0); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
    };
  }

  /* ---------- page switching ---------- */
  var curPage = null, INIT = { perps: initPerps, swap: initSwap, otc: initOtc, borrow: initBorrow, earn: initEarn, rewards: initRewards };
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
