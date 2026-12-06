/* Motion. Three things move on purpose: the sun (the WebGL scene), a horizon line
   between pages, and prices when they tick. Everything else only fades in once. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sky follows the visitor's clock a little: lower sun and more stars after dark
  var hr = new Date().getHours();
  window.HSKY = hr >= 20 || hr < 5 ? -0.35 : hr >= 17 ? -0.1 : 0.15;
  window.HSTAR = hr >= 20 || hr < 5 ? 0.35 : 0;

  if (reduce || !('IntersectionObserver' in window)) return;
  var root = document.documentElement; root.classList.add('sa-on');

  // section-level reveals only; data panels in the app stay put
  var SEL = [
    '.sec .top > *', '.sec .lede', '.sec .stage', '.sec .feat', '.sec .note', '.qa', '.strip',
    '.dhero h1', '.dhero p', '.doc section',
    '.app-page .blk > h2', '.app-page .blk > .lead', '.app-page .steps',
    '.pv-hd', '.pv-lede', '.pv-sub', '.pv-steps li', '.pv-notes', '.pv-now'
  ].join(',');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sa-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  function scan() {
    document.querySelectorAll(SEL).forEach(function (el) {
      if (el.classList.contains('sa') || el.classList.contains('rv')) return;
      el.classList.add('sa');
      if (el.matches('.pv-steps li')) el.style.setProperty('--sd', Math.min([].indexOf.call(el.parentNode.children, el), 3) * 60 + 'ms');
      io.observe(el);
    });
  }
  scan();
  window.HAnimScan = scan;

  // horizon line between pages
  var line = document.createElement('i'); line.className = 'hwipe'; document.body.appendChild(line);
  var last = location.hash.split('/')[1] || '';
  window.addEventListener('hashchange', function () {
    var cur = location.hash.split('/')[1] || '';
    var page = location.hash.indexOf('#/') === 0 ? location.hash : '';
    if (page && page !== last) {
      line.classList.remove('go'); void line.offsetWidth; line.classList.add('go');
      setTimeout(function () {
        var ap = document.querySelector('.app-page.on'), x = ap && ap.offsetParent !== null ? ap : document.querySelector('.view.on');
        if (x) { x.classList.remove('enter'); void x.offsetWidth; x.classList.add('enter'); }
      }, 0);
    }
    last = page || cur;
    setTimeout(scan, 60);
  });
})();

/* price ticks: the number glows for a moment in the direction it moved */
window.HFlash = function (el, now) {
  if (!el || now == null || isNaN(now)) return;
  var prev = parseFloat(el.dataset.v);
  el.dataset.v = now;
  if (isNaN(prev) || prev === now) return;
  el.classList.remove('tick-up', 'tick-dn'); void el.offsetWidth;
  el.classList.add(now > prev ? 'tick-up' : 'tick-dn');
};
