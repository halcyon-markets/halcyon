/* Halcyon — horizon scene, scroll states and interactive mockups */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var HPX = function () { return (window.HPRICE && window.HPRICE.HYPE && window.HPRICE.HYPE.p) || 62.49; };
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var coarse = mq('(pointer: coarse)');
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };

  /* ================= horizon shader ================= */
  var FRAG = [
    'precision highp float;',
    'uniform vec2 R;uniform float T,HZ,SX,EL,U,DAY,DEPTH,FADE,GAIN;',
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y)*2.-1.;}',
    'float band(float a,float b,float t){return clamp((t-a)/(b-a),0.,1.);}',
    'void main(){',
    ' vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);',
    ' vec2 q=px/U*2.;float hz=HZ/U*2.;float dx=q.x-SX/U*2.;',
    ' float rad=54.;float el=EL+.05*sin(T*.45);',
    ' float vis=smoothstep(-1.25,.15,el);float pulse=1.+.07*sin(T*.62);',
    ' vec3 c;',
    ' if(px.y<HZ){',
    '  float t=px.y/HZ;',
    '  c=vec3(.247,.290,.325);',
    '  c=mix(c,vec3(.373,.420,.455),band(0.,.30,t));',
    '  c=mix(c,vec3(.545,.592,.620),band(.30,.58,t));',
    '  c=mix(c,vec3(.725,.753,.753),band(.58,.80,t));',
    '  c=mix(c,vec3(.867,.855,.776),band(.80,.93,t));',
    '  c=mix(c,vec3(.949,.918,.796),band(.93,1.,t));',
    /* soft cloud banks drifting sideways */
    '  float n=0.,a=1.,f=1.;',
    '  for(int o=0;o<4;o++){n+=noise(vec2(q.x/740.*f+float(o)*29.+T*.02,q.y/46.*f+float(o)*11.))*a;a*=.55;f*=2.;}',
    '  c*=1.+n*.5*(.03+.085*t*t*t);',
    /* wide atmospheric glow */
    '  float gy=q.y-(hz-clamp(el,-1.,3.)*rad*.7);',
    '  float g=exp(-pow(dx*dx/360000.+gy*gy/40000.,.72))*pulse;',
    '  c=mix(c,vec3(1.,.973,.863),min(.66*g*mix(.5,1.,vis),1.));',
    /* the sun and its bloom */
    '  float d=length(vec2(dx,q.y-(hz-el*rad)));float e=max(d-rad,0.);',
    '  float bl=(.9*exp(-pow(e/26.,1.3))+.5*exp(-e/90.))*pulse;',
    '  c=mix(c,vec3(1.,.988,.922),clamp(bl,0.,1.)*.85);',
    '  c=mix(c,vec3(1.,.996,.965),smoothstep(rad+1.5,rad-1.5,d));',
    '  c=mix(c,c*1.1+vec3(.05,.045,.02),DAY);',
    ' }else{',
    '  float r=q.y-hz;float t=r/DEPTH;float tc=min(t,1.);',
    '  c=vec3(.812,.808,.733);',
    '  c=mix(c,vec3(.663,.686,.671),band(0.,.035,t));',
    '  c=mix(c,vec3(.506,.553,.576),band(.035,.11,t));',
    '  c=mix(c,vec3(.361,.416,.451),band(.11,.28,t));',
    '  c=mix(c,vec3(.243,.290,.322),band(.28,.58,t));',
    '  c=mix(c,vec3(.137,.165,.188),band(.58,1.,t));',
    /* perspective water: stretch the noise toward the horizon */
    '  float z=620./(r+120.);float u=dx*z/1500.;float v=z*8.2+T*.2;',
    '  float lam=(r+120.)*(r+120.)/5141.4*U*.5;',
    '  float sw=0.,rg=0.,a=1.,f=1.;',
    '  for(int o=0;o<7;o++){',
    '   float w=clamp((lam/f-2.6)/3.6,0.,1.);',
    '   float nz=noise(vec2(u*f+13.7*float(o)+T*.028,v*f+7.3*float(o)));',
    '   if(o<4)sw+=w*a*nz; if(o>1)rg+=w*a*(1.-2.*abs(nz));',
    '   a*=.66;f*=2.;',
    '  }',
    '  sw/=2.383;rg/=1.1206;',
    '  float amp=.30+.70*tc;c*=1.+.22*sw*amp+.08*rg*amp;',
    /* the glitter path under the sun */
    '  float cw=36.+.62*r;float path=exp(-dx*dx/(cw*cw));',
    '  float ss=cw*2.4+120.;float soft=exp(-dx*dx/(ss*ss))*exp(-t*2.4);',
    '  vec3 gc=vec3(1.,.969,.847);',
    '  c=mix(c,vec3(.937,.894,.741),min(.46*(.76+.24*GAIN),.7)*soft*mix(.5,1.,vis)*pulse);',
    '  float glint=pow(clamp((rg-.07)/.40,0.,1.),1.5);',
    '  c=mix(c,gc,clamp(glint*path*(.95-.42*tc)*1.35*GAIN,0.,1.)*vis*exp(-t*FADE));',
    '  c=mix(c,gc,min(.34*GAIN,.6)*path*exp(-t*5.)*vis);',
    '  float sh=noise(vec2(q.x/170.+T*.07,r/3.2))*.6+noise(vec2(q.x/70.+9.-T*.05,r/2.1+3.))*.4;',
    '  sh=pow(clamp((sh-.05)/.5,0.,1.),1.4);',
    '  float near=exp(-dx*dx/(cw*cw*1.5625))*pow(clamp(1.-t/.42,0.,1.),1.2);',
    '  c=mix(c,gc,clamp(sh*near*.85*GAIN,0.,1.)*vis);',
    '  c=mix(c,c*1.08+vec3(.03,.03,.02),DAY*.6);',
    ' }',
    ' vec2 nn=px/R*2.-1.;c*=1.-.20*pow(nn.x*nn.x*.65+nn.y*nn.y*.35,1.4);',
    ' c+=(h21(px+7.)-.5)*.022;',
    ' gl_FragColor=vec4(c,1.);',
    '}'
  ].join('\n');
  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

  var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  // last scroll or pointer move: the sky draws at full rate while something moves, slower when it's still
  var moved = 0;
  var heroP = 0, accP = 0;

  function makeScene(host, cfg) {
    var cv = $('canvas', host), sky = $('.sc-sky', host);
    if (!cv || !sky) return null;
    var gl;
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl) return null;
    // no GPU (driver blocklisted, a VM, a software renderer): each frame of this shader then costs the
    // main thread hundreds of ms, so draw the finished scene once and leave it still
    var still = reduce;
    try { var dbg = gl.getExtension('WEBGL_debug_renderer_info'); if (dbg && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))) still = true; } catch (e) {}
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    'R T HZ SX EL U DAY DEPTH FADE GAIN'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var s = { elev: -1.7, day: 0, shift: 0, run: false, raf: 0, last: 0, t0: performance.now(), hz: 0, sx: 0, unit: 1, fade: .5, gain: 1 };

    function size() {
      var r = host.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      var dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
      dpr = Math.max(.6, Math.min(dpr, Math.sqrt((coarse ? 9e5 : 2.1e6) / (r.width * r.height))));
      dpr = Math.max(.45, dpr * (s.q || 1)); // lowered on devices that can't keep up
      var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      var narrow = r.width < 760;
      s.hz = Math.round(sky.getBoundingClientRect().height * dpr);
      s.sx = w * (cfg.hero ? (narrow ? .72 : .68) : .5);
      s.unit = dpr * clamp(r.width / 960, narrow ? .96 : .85, 1.5);
      s.fade = narrow ? cfg.fadeN : cfg.fadeW;
      s.gain = narrow ? cfg.gainN : 1;
    }
    function draw(now) {
      var t = still ? 14 : (now - s.t0) / 1000;
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t);
      gl.uniform1f(U.HZ, s.hz); gl.uniform1f(U.SX, s.sx + s.shift * cv.width);
      gl.uniform1f(U.EL, s.elev); gl.uniform1f(U.U, s.unit); gl.uniform1f(U.DAY, s.day);
      gl.uniform1f(U.DEPTH, cfg.depth); gl.uniform1f(U.FADE, s.fade); gl.uniform1f(U.GAIN, s.gain);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function tick(now) {
      s.raf = 0;
      if (!s.run) return;
      // full rate for the sunrise and while scrolling or pointing; after that the water drifts slowly
      // enough that 15 fps (phones) or 30 fps is the same picture for far less GPU and battery
      var busy = now - s.t0 < 3500 || now - moved < 1200;
      if (now - s.last >= (busy ? (coarse ? 30 : 14) : (coarse ? 64 : 31))) {
        // a weak GPU shows up as long gaps between frames: render fewer pixels rather than stutter
        var gap = s.last ? now - s.last : 0;
        if (busy && gap && gap < 1000) { s.slow = (s.slow || 0) * .9 + (gap > (coarse ? 70 : 50) ? 1 : 0); if (s.slow > 6 && (s.q || 1) > .5) { s.q = (s.q || 1) * .75; s.slow = 0; size(); } }
        s.last = now; cfg.step(s, now); draw(now);
      }
      s.raf = requestAnimationFrame(tick);
    }
    var api = {
      frame: function () { var n = performance.now(); cfg.step(s, still ? n + 1e6 : n); draw(n); },
      start: function () { if (still) return api.frame(); if (s.run) return; s.run = true; s.raf = requestAnimationFrame(tick); },
      stop: function () { s.run = false; if (s.raf) cancelAnimationFrame(s.raf); s.raf = 0; },
      resize: function () { size(); if (!s.run) api.frame(); }
    };
    size(); api.frame(); host.classList.add('gl');
    return api;
  }

  var hero = $('.hero'), acc = $('.access');
  var heroScene = hero && makeScene($('.scene', hero), {
    hero: true, depth: 420, fadeW: .45, fadeN: .8, gainN: 2.1,
    step: function (s, now) {
      var ip = clamp((now - s.t0) / 3000, 0, 1), e = 1 - Math.pow(1 - ip, 3);   // 3s sunrise on load
      ptr.x += (ptr.tx - ptr.x) * .04; ptr.y += (ptr.ty - ptr.y) * .04;
      s.shift = ptr.x * .014;
      s.elev = -1.7 + 1.7 * e + 1.05 * heroP - ptr.y * .12;                       // rises as you scroll
      s.day = .14 * heroP;
    }
  });
  var accScene = acc && makeScene($('.scene', acc), {
    hero: false, depth: 470, fadeW: 3.2, fadeN: 3.6, gainN: 1.2,
    step: function (s) { s.elev = .15 + 2.25 * accP; s.day = .22 + .5 * accP; }
  });
  var scenes = [[hero, heroScene], [acc, accScene]].filter(function (p) { return p[0] && p[1]; });

  if (hero && !coarse && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      ptr.tx = clamp((e.clientX - r.left) / r.width - .5, -.5, .5);
      ptr.ty = clamp((e.clientY - r.top) / r.height - .5, -.5, .5); moved = performance.now();
    });
    hero.addEventListener('pointerleave', function () { ptr.tx = 0; ptr.ty = 0; });
  }

  /* ================= scroll-linked states ================= */
  var nav = $('.nav'), dawn = $('.dawn'), ticking = false;
  function update() {
    ticking = false;
    var H = window.innerHeight;
    if (hero) {
      var hr = hero.getBoundingClientRect();
      heroP = clamp(-hr.top / Math.max(1, hr.height), 0, 1);
      if (nav) nav.classList.toggle('solid', hr.top < -24);
    }
    if (dawn) {
      var dr = dawn.getBoundingClientRect();
      dawn.style.setProperty('--sw', clamp((.95 * H - dr.top) / (.6 * H), .08, 1).toFixed(3));
    }
    if (acc) {
      var ar = acc.getBoundingClientRect();
      accP = clamp((.98 * H - ar.top) / (.74 * H), 0, 1);
    }
    if (reduce) scenes.forEach(function (p) { p[1].frame(); });
  }
  function req() { moved = performance.now(); if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  document.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', function () { scenes.forEach(function (p) { p[1].resize(); }); req(); });

  /* mobile menu */
  var menu = $('.menu');
  if (menu) {
    menu.addEventListener('click', function () { nav.classList.toggle('open'); menu.setAttribute('aria-expanded', nav.classList.contains('open')); });
    $$('.links a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });
  }

  /* reveal on view */
  var hasIO = 'IntersectionObserver' in window;
  var marks = $$('.rv, .sec .top, .chart');
  if (hasIO && !reduce) {
    marks.forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight * .92) el.classList.add('pre'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .12 });
    marks.forEach(function (el) { io.observe(el); });
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { scenes.forEach(function (p) { if (p[0] === en.target) en.isIntersecting ? p[1].start() : p[1].stop(); }); });
    });
    scenes.forEach(function (p) { sio.observe(p[0]); });
  } else {
    marks.forEach(function (el) { el.classList.add('in'); });
    scenes.forEach(function (p) { p[1].start(); });
  }
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { scenes.forEach(function (p) { p[1].resize(); }); req(); });
    scenes.forEach(function (p) { ro.observe(p[0]); });
  }
  update();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { scenes.forEach(function (p) { p[1].resize(); }); update(); });

  /* ================= mockups ================= */
  var fmt = function (n, d) { return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };

  /* candle chart — drawn at the box's real pixel size so text never stretches */
  var chart = $('#candles');
  if (chart) {
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var p = 66.3, cs = [], N = 48;
    for (var i = 0; i < N; i++) {
      var o = p, c = o + (rnd() - .45) * .5, hi = Math.max(o, c) + rnd() * .2, lo = Math.min(o, c) - rnd() * .2;
      cs.push([o, hi, lo, c]); p = c;
    }
    var HP0 = HPX(), off = HP0 - p; cs.forEach(function (k) { for (var j = 0; j < 4; j++) k[j] += off; });
    var mn = Infinity, mx = -Infinity; cs.forEach(function (k) { mn = Math.min(mn, k[2]); mx = Math.max(mx, k[1]); });
    mn -= .15; mx += .1;
    var drawChart = function () {
      var W = chart.clientWidth, H = chart.clientHeight, axis = 64, plotW = W - axis - 12;
      var y = function (v) { return 16 + (mx - v) / (mx - mn) * (H - 58); };
      var svg = '', step = plotW / N, bw = Math.max(3, step * .55);
      for (var g = Math.ceil(mn); g <= Math.floor(mx); g++) svg += '<line x1="10" x2="' + (W - axis) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="rgba(211,216,218,.08)"/><text x="' + (W - axis + 10) + '" y="' + (y(g) + 4) + '" fill="#8E9AA1" font-size="12">' + g.toFixed(3) + '</text>';
      ['06:00', '09:00', '12:00', '15:00'].forEach(function (t, k) { svg += '<text x="' + (12 + plotW * (k + .5) / 4.2) + '" y="' + (H - 14) + '" fill="#8E9AA1" font-size="12">' + t + '</text>'; });
      cs.forEach(function (k, n) {
        var x = 12 + n * step, up = k[3] >= k[0], col = up ? '#7FDDB0' : '#FF9A90';
        svg += '<g class="cd" style="transition-delay:' + (n * 22) + 'ms"><line x1="' + (x + bw / 2) + '" x2="' + (x + bw / 2) + '" y1="' + y(k[1]) + '" y2="' + y(k[2]) + '" stroke="' + col + '"/><rect x="' + x + '" width="' + bw + '" y="' + y(Math.max(k[0], k[3])) + '" height="' + Math.max(1.5, Math.abs(y(k[0]) - y(k[3]))) + '" fill="' + col + '" rx="1"/></g>';
      });
      svg += '<line x1="10" x2="' + (W - axis) + '" y1="' + y(HP0) + '" y2="' + y(HP0) + '" stroke="#E6D38A" stroke-dasharray="3 4" opacity=".7"/><rect x="' + (W - axis + 4) + '" y="' + (y(HP0) - 10) + '" width="56" height="20" rx="4" fill="#E6D38A"/><text x="' + (W - axis + 10) + '" y="' + (y(HP0) + 4) + '" fill="#161B1F" font-size="12" font-weight="600">' + fmt(HP0, 3) + '</text>';
      chart.innerHTML = '<svg width="' + W + '" height="' + H + '">' + svg + '</svg>';
    };
    drawChart();
    window.HLIVE && window.HLIVE.then(function (ok) { if (!ok) return; var d = HPX() - HP0; HP0 += d; mn += d; mx += d; cs.forEach(function (k) { for (var j = 0; j < 4; j++) k[j] += d; }); drawChart(); });
    var cw = chart.clientWidth;
    window.addEventListener('resize', function () { if (chart.clientWidth !== cw) { cw = chart.clientWidth; drawChart(); } });
  }

  /* numbers that follow real prices */
  function landFill() {
    var X = window.HPRICE || {}, hp = HPX(), q = 5000 / hp * .9985, set = function (id, t) { var e = document.getElementById(id); if (e) e.textContent = t; };
    set('lsOut', fmt(q, 4)); set('lsOut2', fmt(q, 4) + ' HYPE'); set('lsRate', '1 USDC = ' + fmt(1 / hp, 5) + ' HYPE');
    set('lsMin', fmt(q * .995, 4) + ' HYPE');
    set('lv1', fmt(q * .73, 4)); set('lv2', fmt(q * .252, 4)); set('lv3', fmt(q * .018, 4));
    if (X.ETH) { var kp = X.ETH.p; set('lkM', fmt(kp, 1)); set('lkP', fmt(kp * 1.03, 1)); }
    var tb = document.getElementById('lpos');
    if (tb && X.ETH && X.BTC) {
      tb.innerHTML = [['ETH', 5, 4000, .9912, 1.075, .96], ['BTC', 3, 5000, .9934, 0, 0]].map(function (r) {
        var p = X[r[0]].p, e = p * r[3], qty = r[2] / p, pnl = (p - e) * qty, roe = pnl / (qty * e / r[1]) * 100, liq = e * (1 - 1 / r[1] * .92), d = p > 10000 ? 0 : 1;
        return '<tr><td>' + r[0] + '<small class="up">Long ' + r[1] + 'x</small></td><td>' + fmt(qty, r[0] === 'BTC' ? 3 : 2) + ' ' + r[0] + '<small>$' + fmt(qty * p, 2) + '</small></td><td>' + fmt(e, d) + '</td><td>' + fmt(p, d) + '</td><td class="up">+$' + fmt(pnl, 2) + '<small class="up">+' + roe.toFixed(2) + '%</small></td><td>' + fmt(liq, d) + '</td><td>' + (r[4] ? fmt(e * r[4], d) + ' / ' + fmt(e * r[5], d) : '– / –') + '</td></tr>';
      }).join('');
    }
  }
  landFill();
  window.HLIVE && window.HLIVE.then(function (ok) { if (ok) { landFill(); price = HPX(); if ($('#ltv')) loan(); } });

  /* living order book + price */
  var asks = $$('#ob .a'), bids = $$('#ob .b'), mid = $('#obmid'), pxEls = $$('[data-px]');
  var price = HPX();
  function paintBook() {
    asks.forEach(function (li, k) {
      var pr = price + (asks.length - k) * .0137, sz = 220 + Math.abs(Math.sin(k * 1.7 + Date.now() / 3000)) * 1400;
      li.children[1].textContent = fmt(pr, 3); li.children[2].textContent = fmt(sz, 2);
      li.children[0].style.width = clamp(sz / 1700 * 100, 8, 100) + '%';
    });
    bids.forEach(function (li, k) {
      var pr = price - (k + 1) * .0137, sz = 260 + Math.abs(Math.cos(k * 1.3 + Date.now() / 2800)) * 1400;
      li.children[1].textContent = fmt(pr, 3); li.children[2].textContent = fmt(sz, 2);
      li.children[0].style.width = clamp(sz / 1700 * 100, 8, 100) + '%';
    });
    if (mid) mid.textContent = fmt(price, 3);
    pxEls.forEach(function (e) { e.textContent = fmt(price, 3); });
  }
  if (asks.length) {
    paintBook();
    if (!reduce) setInterval(function () {
      price = clamp(price + (Math.random() - .5) * .02, HPX() * .997, HPX() * 1.003);
      paintBook();
      if (mid) { mid.parentNode.classList.remove('flash'); void mid.offsetWidth; mid.parentNode.classList.add('flash'); }
    }, 1600);
  }

  /* order ticket */
  var sideBtns = $$('.side'), size = $('#size'), sizeOut = $('#sizeOut'), go = $('#goTrade');
  function ticket() {
    var pct = +size.value, avail = 6124.93, lev = 10, val = Math.round(avail * lev * pct / 100 / 10) * 10;
    size.style.setProperty('--p', pct + '%');
    sizeOut.textContent = fmt(val, 0);
    $('#oval').textContent = '$' + fmt(val, 2);
    $('#marg').textContent = '$' + fmt(val / lev, 2);
    $('#fee1').textContent = '$' + fmt(val * .00045, 2);
    $('#fee2').textContent = '$0.00';
  }
  if (size) {
    size.addEventListener('input', ticket); ticket();
    sideBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        sideBtns.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
        var long = b.classList.contains('l');
        go.textContent = (long ? 'Long' : 'Short') + ' HYPE';
        go.classList.toggle('green', long); go.style.background = long ? '' : '#FF9A90';
      });
    });
  }

  /* borrow calculator */
  var term = $$('#term button'), ltv = $('#ltv');
  function loan() {
    var days = +($('#term .on') || {}).dataset.d || 30, l = +ltv.value, coll = 250 * HPX(), amt = Math.round(coll * l / 100 / 10) * 10;
    ltv.style.setProperty('--p', (l / 75 * 100) + '%');
    $('#ltvOut').textContent = l.toFixed(1) + '%';
    $('#bAmt').textContent = fmt(amt, 0);
    var fi = amt * .0654 * days / 365, xi = amt * .082 * days / 365, liq = amt / (250 * .8);
    $$('.bAmt2').forEach(function (e) { e.textContent = fmt(amt, 0); });
    $('#fInt').textContent = 'about $' + fmt(fi, 2);
    $('#fInt2').textContent = '$' + fmt(fi, 2) + ' ';
    $('#fKeep').textContent = '$' + fmt(fi * .1, 2);
    $('#xInt').textContent = '$' + fmt(xi, 2);
    $('#xKeep').textContent = '$' + fmt(xi * .1, 2);
    $('#xRepay').textContent = fmt(amt + xi, 2) + ' USDC';
    $$('.dlbl').forEach(function (e) { e.textContent = days; });
    $$('.liq').forEach(function (e) { e.textContent = '$' + fmt(liq, 3); });
    var room = (1 - liq / HPX()) * 100;
    $('#room').textContent = room.toFixed(1) + '% room';
    $('#roomBox').style.top = (40 + 6) + 'px';
    var end = new Date(Date.now() + days * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    $$('.endd').forEach(function (e) { e.textContent = end; });
  }
  if (ltv) {
    ltv.addEventListener('input', loan);
    term.forEach(function (b) { b.addEventListener('click', function () { term.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); loan(); }); });
    loan();
  }

  /* landing buttons open the matching app page */
  $$('[data-demo]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var sec = b.closest('section[id]'), id = sec ? sec.id : 'perps';
      if (id === 'positions' || id === 'perps') { try { localStorage.setItem('halcyon.coin', 'HYPE'); } catch (er) {} id = 'perps'; }
      location.hash = '#/app/' + (['perps', 'swap', 'otc', 'borrow', 'earn', 'rewards'].indexOf(id) > -1 ? id : 'perps');
    });
  });

  /* swap flip */
  var flip = $('#flip');
  if (flip) flip.addEventListener('click', function () {
    var a = $('#sellTok'), b = $('#buyTok'), t = a.innerHTML; a.innerHTML = b.innerHTML; b.innerHTML = t;
  });
})();
