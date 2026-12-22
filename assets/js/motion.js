/* Matt Leigh — motion layer. Progressive: does nothing unless <html class="mo">. */
(function () {
  "use strict";
  var root = document.documentElement;
  if (!root.classList.contains("mo")) return;
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }

  /* ---------- 1. Headline: wrap each line so it can rise out of a mask ---------- */
  $$("main h1").forEach(function (h) {
    var intro = h.closest(".hero, .page-hero") ? null : h.parentNode;
    if (intro) { intro.classList.add("mo-intro"); [].slice.call(intro.children).forEach(function (c, i) { if (c !== h) c.style.setProperty("--i", i); }); }
    var parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts.map(function (p, i) {
      return '<span class="mo-ln" style="--i:' + i + '"><span>' + p.trim() + "</span></span>";
    }).join("");
  });

  /* ---------- 2. Split text into words (keeps inline tags like <em>) ---------- */
  function splitWords(el, cls) {
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
            var o = document.createElement("span");
            if (cls === "mo-q") { o.className = "mo-q"; o.textContent = tok; }
            else { o.className = "mo-w"; o.style.setProperty("--i", i); var inner = document.createElement("span"); inner.textContent = tok; o.appendChild(inner); }
            i++; frag.appendChild(o);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") { walk(n); }
      });
    })(el);
  }
  var heads = $$("main h2").filter(function (h) { return !h.closest(".depth-item") && !h.closest(".hero") && !h.closest(".page-hero"); });
  heads.forEach(function (h) { h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim()); splitWords(h, "mo-w"); h.classList.add("mo-split"); });

  /* ---------- 3. Mark things to animate ---------- */
  $$(".split-media .view-link, .split-media, .proj, .portrait-strip figure, .contact-portrait, .film-open").forEach(function (el) {
    if (el.classList.contains("split-media") && el.querySelector(".view-link")) return; /* inner link carries it */
    if (el.querySelector(".tag") ) return;            /* tags overhang the frame: don't clip them */
    el.classList.add("mo-img");
  });
  /* photos with an overhanging tag: wipe the photo itself so the tag isn't clipped */
  $$(".split-media").forEach(function (el) { if (el.querySelector(".tag") && !el.querySelector(".mo-img")) el.classList.add("mo-tagged"); });
  /* lists, contact details and form fields arrive one after another */
  $$(".feature-list, .contact-info, .form").forEach(function (el) {
    el.classList.add("mo-stagger");
    var kids = el.classList.contains("contact-info") ? $$(".row, .contact-portrait, .socials", el) : [].slice.call(el.children);
    kids.forEach(function (k, i) { k.classList.add("mo-st"); k.style.setProperty("--i", i); });
  });
  $$(".mo-img").forEach(function (el) {
    var wo = document.createElement("span"), wi = document.createElement("span");
    wo.className = "mo-wo"; wi.className = "mo-wi";
    while (el.firstChild) wi.appendChild(el.firstChild);
    wo.appendChild(wi); el.appendChild(wo);
    if (!el.classList.contains("view-link")) {
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.classList.add("mo-abs");
    }
  });
  $$(".proj-grid .proj, .portrait-strip figure").forEach(function (el, i) { el.style.setProperty("--mo-d", (i % 3) * 0.09 + "s"); });
  $$(".card").forEach(function (c) { if (c.querySelector(".card-img")) c.classList.add("mo-card"); });
  $$(".badges .badge").forEach(function (b, i) { b.style.setProperty("--i", i); });
  $$(".nav a").forEach(function (a, i) { a.style.setProperty("--i", i); });
  $$(".mo-quote").forEach(function (q) { q.setAttribute("aria-label", q.textContent.replace(/\s+/g, " ").trim()); splitWords(q, "mo-q"); });

  /* ---------- 4. Reveal on scroll (replays) ----------
     Checked by position in the scroll loop (not IntersectionObserver): the photos start
     fully clipped, which some browsers treat as "not visible". Each item resets once it has
     fully left the screen, so the motion plays again every time it scrolls back into view. */
  var watch = $$(".mo-split, .mo-img, .mo-tagged, .mo-stagger, .badges, .cards-4, .center").map(function (el) { return { el: el, cls: "mo-in" }; })
    .concat($$(".reveal, .depth-item").map(function (el) { return { el: el, cls: "in" }; }));
  var introBlocks = $$(".hero, .page-hero, .mo-intro");
  function revealPass(vh) {
    var i, w, r, add = [], rem = [];
    /* read everything first, then write: one layout per frame instead of one per item */
    for (i = 0; i < watch.length; i++) {
      w = watch[i]; r = w.el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      var on = w.el.classList.contains(w.cls);
      if (!on && r.top < vh * 0.88 && r.bottom > vh * 0.04) add.push(w);
      else if (on && (r.top > vh * 1.2 || r.bottom < vh * -0.2)) rem.push(w);
    }
    var goAdd = [], goRem = [];
    for (i = 0; i < introBlocks.length; i++) {
      var h = introBlocks[i], hr = h.getBoundingClientRect(), go = h.classList.contains("mo-go");
      if (!go && hr.bottom > Math.min(vh * 0.45, hr.height * 0.6) && hr.top < vh) goAdd.push(h);
      else if (go && hr.bottom < -20) goRem.push(h);
    }
    for (i = 0; i < add.length; i++) add[i].el.classList.add(add[i].cls);
    for (i = 0; i < rem.length; i++) rem[i].el.classList.remove(rem[i].cls);
    for (i = 0; i < goAdd.length; i++) goAdd[i].classList.add("mo-go");
    for (i = 0; i < goRem.length; i++) goRem[i].classList.remove("mo-go");
  }

  /* ---------- 5. Scroll-linked motion ----------
     Parallax and the progress line are done in CSS (scroll-driven animations) wherever the
     browser supports it, so they never lag behind the scroll. JS only fills in on desktop
     browsers without that support; on older phones the parallax is simply left out. */
  var cssScroll = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"));
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var jsPar = !cssScroll && finePointer;
  if (jsPar) root.classList.add("mo-jspar");
  var bar = document.createElement("div"); bar.className = "mo-progress"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
  var header = document.querySelector(".site-header");
  var heroMedia = document.querySelector(".hero-media, .page-hero .bg");
  var heroInner = document.querySelector(".hero-inner, .page-hero .inner");
  var hero = document.querySelector(".hero, .page-hero");
  var bands = $$(".cta-band .bg");
  var quotes = $$(".mo-quote");
  var lastY = window.scrollY, anchorY = lastY, ticking = false, heroH = hero ? hero.offsetHeight : 0;
  window.addEventListener("resize", function () { heroH = hero ? hero.offsetHeight : 0; }, { passive: true });

  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;

    /* --- reads --- */
    var bandRects = jsPar ? bands.map(function (b) { return b.parentNode.getBoundingClientRect(); }) : null;
    var quoteRects = quotes.map(function (q) { return q.getBoundingClientRect(); });
    revealPass(vh);                                     /* reads then writes its own classes */

    /* --- writes --- */
    if (!cssScroll) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0).toFixed(4) + ")";

    /* header: hide after a deliberate scroll down, show after a deliberate scroll up
       (ignores the rubber-band bounce at the top and bottom of the page on phones) */
    if (header && !document.body.classList.contains("nav-open") && y >= 0 && y <= max) {
      if ((y > lastY) !== (lastY > anchorY) && y !== lastY) anchorY = lastY;      /* direction changed */
      if (y < Math.max(300, vh * 0.6)) header.classList.remove("mo-hide");
      else if (y - anchorY > 48) header.classList.add("mo-hide");
      else if (anchorY - y > 28) header.classList.remove("mo-hide");
    }
    lastY = y;

    if (jsPar) {
      if (hero && y < heroH + 50) {
        if (heroMedia) heroMedia.style.setProperty("--mo-par", (y * 0.26).toFixed(1) + "px");
        if (heroInner) {
          heroInner.style.setProperty("--mo-lift", (y * -0.1).toFixed(1) + "px");
          heroInner.style.setProperty("--mo-fade", Math.max(0, 1 - y / (heroH * 0.8)).toFixed(3));
        }
      }
      bands.forEach(function (b, i) {
        var r = bandRects[i];
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        b.style.setProperty("--mo-y", (p * -44).toFixed(1) + "px");
      });
    }

    /* quotes light up word by word */
    quotes.forEach(function (q, qi) {
      var r = quoteRects[qi];
      if (r.bottom < 0 || r.top > vh) return;
      var words = q._w || (q._w = $$(".mo-q", q));
      var p = (vh * 0.86 - r.top) / (r.height + vh * 0.42);
      var n = Math.round(Math.max(0, Math.min(1, p)) * words.length);
      if (n === q._n) return;
      var from = Math.min(n, q._n || 0), to = Math.max(n, q._n || 0);
      for (var i = from; i < to; i++) words[i].classList.toggle("on", i < n);   /* only the words that changed */
      q._n = n;
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  frame();
  /* coming back to a page with the browser's back/forward buttons: play it again */
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    watch.forEach(function (w) { w.el.classList.remove(w.cls); });
    introBlocks.forEach(function (h) { h.classList.remove("mo-go"); });
    if (header) header.classList.remove("mo-hide");
    requestAnimationFrame(function () { requestAnimationFrame(frame); });
  });
  window.addEventListener("load", onScroll);
  setTimeout(frame, 400);
})();
