/* ============ Scroll animations for every view ============ */
(function () {
  if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var root = document.documentElement; root.classList.add('sa-on');
  // [selector, variant]
  var RULES = [
    ['.sec .top > *', 'up'], ['.sec .feat > div', 'up'], ['.sec .stage', 'zoom'], ['.sec .card', 'up'], ['.sec .lede', 'up'],
    ['.qa details', 'up'], ['.strip > a', 'up'], ['.foot .cols > *', 'up'],
    ['.dhero h1', 'left'], ['.doc section > *', 'up'], ['.toc', 'fade'],
    ['.app-page .ph > div', 'up'], ['.app-page .kpi', 'zoom'], ['.app-page .soon', 'fade'], ['.app-page .mbar', 'fade'],
    ['.app-page .tgrid > .pn', 'up'], ['.app-page .swwrap > *', 'up'], ['.app-page .swwrap > .g > .pn', 'up'],
    ['.app-page .otcgrid > *', 'up'], ['.app-page .bwrap > *', 'up'], ['.app-page .ewrap > *', 'up'],
    ['.app-page .g2 > .pn', 'up'], ['.app-page .g3 > .pn', 'up'], ['.app-page .rhero', 'zoom'],
    ['.app-page > .pn', 'up'], ['.app-page .blk > h2', 'left'], ['.app-page .blk > .lead', 'up'], ['.app-page .blk > .pn', 'up'],
    ['.app-page .steps > div', 'up'], ['.app-page .acc details', 'up'], ['.app-page .note2', 'fade']
  ];
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sa-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  function scan() {
    RULES.forEach(function (r) {
      document.querySelectorAll(r[0]).forEach(function (el) {
        if (el.classList.contains('sa') || el.classList.contains('rv')) return;
        el.classList.add('sa', 'sa-' + r[1]);
        var sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : 0;
        el.style.setProperty('--sd', Math.min(sib, 6) * 70 + 'ms');
        io.observe(el);
      });
    });
  }
  scan();
  window.addEventListener('hashchange', function () { setTimeout(scan, 60); });
  // anything already on screen at load animates in right away
  window.HAnimScan = scan;
})();
