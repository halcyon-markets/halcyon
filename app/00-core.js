/* app/00-core.js: Shared helpers, token icons, wallet button, modals and toasts. Opens the closure that the other app/ files share; 99-boot.js closes it. */
/* ============ Halcyon app: Perps and Earn's vault on Hyperliquid, Swap on LI.FI, Borrow and Earn on Aave v3, OTC on CoW Protocol, Rewards from Hyperliquid referrals ============ */
(function () {
  'use strict';
  /* no inline handlers (the CSP allows only this script, by hash): fonts switch from preload to
     stylesheet here, and a token logo that fails to load is removed so its letter shows instead */
  // never run inside someone else's frame: a hidden Halcyon under a decoy page could turn clicks into trades.
  // GitHub Pages can't send frame-ancestors, so this is the only guard.
  if (window.top !== window.self) { document.documentElement.style.display = 'none'; try { window.top.location = window.location.href; } catch (e) {} return; }
  document.querySelectorAll('link[data-font]').forEach(function (l) { l.rel = 'stylesheet'; });
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('icw')) t.remove(); }, true);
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
  // the same look-alike swap as wallet/src/clean.js, for data fetched here (LI.FI) and old saved history
  var SAFE_CH = { '<': '\u2039', '>': '\u203a', '"': '\u201d', "'": '\u2019', '`': '\u02cb', '&': '\uff06' };
  function clean(s) { return s == null ? '' : String(s).replace(/[<>"'`&]/g, function (c) { return SAFE_CH[c]; }); }
  function safeUrl(u) { return typeof u === 'string' && /^https:\/\/[^\s"'<>`\\]+$/.test(u) ? u : ''; }
  // one CSV line; a text cell that a spreadsheet would run as a formula gets a leading apostrophe
  function csvCell(v) {
    if (v == null) return '';
    if (typeof v !== 'number') { v = String(v); if (/^[=+@\t\r]/.test(v) || (/^-/.test(v) && isNaN(+v))) v = "'" + v; }
    else v = String(v);
    return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function csvRow(r) { return r.map(csvCell).join(','); }
  function isAddr(a) { return typeof a === 'string' && /^0x[0-9a-fA-F]{40}$/.test(a); }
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
    if (/^[A-Za-z0-9]{1,12}$/.test(k)) return '<span class="ic icw ' + (cls || '') + '" data-l="' + k[0].toUpperCase() + '"><img src="https://app.hyperliquid.xyz/coins/' + k + '.svg" alt="" loading="lazy"></span>';
    return '<span class="ic ' + (cls || '') + '" style="background:' + t.c + '">' + (t.l || sym[0]) + '</span>';
  }
  window.HIC = ic;

  var toastTimer;
  function toast(msg, ms) {
    $('#toastT').textContent = msg; $('#toast').classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { $('#toast').classList.remove('on'); }, ms || 2600);
  }
  // the wallet bundle has simulated a transaction and priced its gas: say so before the wallet pops up
  window.addEventListener('hwallet-fee', function (e) {
    var f = e.detail || {}, n = f.native || 0, amt = n ? (n < 0.0001 ? '<0.0001' : n.toFixed(n < 0.01 ? 5 : 4)) + ' ' + f.sym : '';
    var u = f.usd == null ? '' : f.usd < 0.01 ? 'under $0.01' : 'about $' + f.usd.toFixed(f.usd < 1 ? 2 : 2);
    if (amt) toast('Network fee ' + (u ? u + ' (' + amt + ')' : amt) + '. Confirm in your wallet.', 9000);
  });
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
      '<div class="ack"><p>Everything here is real: orders and vault deposits on Hyperliquid, swaps through LI.FI, loans on Aave, limit orders on CoW Protocol. Losses are real too, and transactions can\'t be undone.</p>' +
      '<ul><li>I am not in the United States, Ontario, or a sanctioned country or region.</li>' +
      '<li>I understand that leverage and borrowing can lose me everything I put in.</li>' +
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
