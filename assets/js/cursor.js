// Custom cursor: a small dot that follows the pointer exactly and a ring that eases after it.
// Only on mouse/trackpad devices; touch screens and keyboard users keep the normal behaviour.
(function () {
  // Screen-height fix for zoomed big screens: browsers disagree on how 100svh behaves under html{zoom},
  // so compare it with an element pinned to the top and bottom of the window (same units in every browser).
  // Unzoomed screens, phones included, are left alone.
  var rootEl = document.documentElement;
  function vhFix() {
    var zoomed = parseFloat(getComputedStyle(rootEl).zoom) || 1, fix = 1;
    if (zoomed !== 1) {
      var css = 'position:fixed;top:0;left:0;width:1px;visibility:hidden;pointer-events:none;';
      var t = document.createElement('div'), full = document.createElement('div');
      t.style.cssText = css + 'height:100svh'; full.style.cssText = css + 'bottom:0';
      document.body.appendChild(t); document.body.appendChild(full);
      var h = t.getBoundingClientRect().height, f = full.getBoundingClientRect().height;
      t.remove(); full.remove();
      if (h > 0 && f > 0) fix = f / h;
    }
    rootEl.style.setProperty('--vh-fix', String(fix));
  }
  vhFix(); window.addEventListener('resize', vhFix);
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var dot = document.createElement('div'), ring = document.createElement('div'), label = document.createElement('span');
  dot.className = 'cursor-dot'; ring.className = 'cursor-ring';
  dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
  ring.appendChild(label);
  document.body.appendChild(ring); document.body.appendChild(dot);
  root.classList.add('has-cursor');

  // CSS zoom on <html> (big screens) scales fixed elements, so convert pointer px into zoomed px.
  function zoom() { var z = parseFloat(getComputedStyle(root).zoom); return z && z > 0 ? z : 1; }
  var z = zoom(); window.addEventListener('resize', function () { z = zoom(); });

  var mx = -100, my = -100, rx = -100, ry = -100, shown = false, scale = 1, targetScale = 1;
  var EASE = reduce ? 1 : 0.2;
  var LINK = 'a, button, summary, label, [role="button"], .cselect-btn';
  var FIELD = 'input, textarea, select, video, [contenteditable]';

  function labelFor(el) {
    var t = el.closest('[data-cursor]');
    if (t) return t.getAttribute('data-cursor');
    if (el.closest('.film-open')) return 'Play';
    if (el.closest('[data-lightbox], .view-link')) return 'View';
    return '';
  }

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX / z; my = e.clientY / z;
    if (!shown) { rx = mx; ry = my; shown = true; root.classList.add('cursor-on'); }
    dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
  }, { passive: true });

  document.addEventListener('mouseover', function (e) {
    var el = e.target;
    if (!(el instanceof Element)) return;
    var field = el.closest(FIELD);
    root.classList.toggle('cursor-field', !!field);
    var lab = field ? '' : labelFor(el);
    label.textContent = lab;
    root.classList.toggle('cursor-label', !!lab);
    root.classList.toggle('cursor-link', !lab && !field && !!el.closest(LINK));
  });

  document.addEventListener('mouseleave', function () { root.classList.remove('cursor-on'); shown = false; });
  document.addEventListener('mousedown', function () { targetScale = 0.82; });
  document.addEventListener('mouseup', function () { targetScale = 1; });

  function tick() {
    rx += (mx - rx) * EASE; ry += (my - ry) * EASE;
    scale += (targetScale - scale) * 0.3;
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) scale(' + scale + ')';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
