/* Matt Leigh — site interactions */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Header scroll state ---------- */
  var header = document.querySelector(".site-header");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  }
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
      var open = document.body.classList.contains("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Interactive depth gallery ----------
     Images rise from the distance and settle into the foreground
     as they approach the centre of the viewport while scrolling. */
  var items = Array.prototype.slice.call(document.querySelectorAll(".depth-item"));
  if (items.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("in"); });
    } else {
      var gio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); gio.unobserve(e.target); }
        });
      }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
      items.forEach(function (i) { gio.observe(i); });
    }
  }

  /* ---------- Lightbox ---------- */
  var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (triggers.length) {
    var gallery = triggers.map(function (t) {
      var img = t.tagName === "IMG" ? t : t.querySelector("img");
      return {
        src: t.getAttribute("data-full") || (img ? img.src : ""),
        cap: t.getAttribute("data-cap") || (img ? img.alt : "")
      };
    });
    var idx = 0;
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML =
      '<button class="lb-close" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lb-prev" aria-label="Previous"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg></button>' +
      '<img alt="">' +
      '<button class="lb-next" aria-label="Next"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg></button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector("img");
    function show(i) {
      idx = (i + gallery.length) % gallery.length;
      lbImg.src = gallery[idx].src;
      lbImg.alt = gallery[idx].cap || "Garden by Matt Leigh";
    }
    function open(i) {
      show(i);
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function close() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }
    triggers.forEach(function (t, i) {
      t.style.cursor = "zoom-in";
      t.addEventListener("click", function (e) {
        e.preventDefault();
        open(i);
      });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
  }

  /* ---------- Enquiry forms -> Formspree (sends straight to Matt), mailto as a fallback ---------- */
  document.querySelectorAll("form[data-mailto]").forEach(function (form) {
    var addr = 'Matt' + '@' + 'mattleigh.co.uk';
    var note = form.querySelector(".form-note");
    function mailtoFallback(lines, subject) {
      window.location.href = "mailto:" + addr + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      if (note) note.textContent = "Opening your email app\u2026 if nothing happens, email " + addr + " directly.";
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var trap = form.querySelector('[name="_gotcha"]');
      if (trap && trap.value) return;
      var lines = [], name = "";
      form.querySelectorAll("input,select,textarea").forEach(function (el) {
        if (!el.name || !el.value || el.name.charAt(0) === "_") return;
        if (el.name === "name") name = el.value;
        var lab = form.querySelector('label[for="' + el.id + '"]');
        if (el.tagName === "TEXTAREA") lines.push("", el.value);
        else lines.push((lab ? lab.textContent : el.name) + ": " + el.value);
      });
      var subject = (form.getAttribute("data-subject") || "Garden enquiry") + " from " + name;
      var id = form.getAttribute("data-formspree");
      if (!id || !window.fetch || !window.FormData) { mailtoFallback(lines, subject); return; }
      var btn = form.querySelector('[type="submit"]');
      if (btn) { btn.disabled = true; btn.setAttribute("aria-busy", "true"); }
      if (note) note.textContent = "Sending\u2026";
      var data = new FormData(form);
      data.append("_subject", subject);
      fetch("https://formspree.io/f/" + id, { method: "POST", body: data, headers: { "Accept": "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function () {
          var done = document.createElement("div");
          done.className = "form-done";
          done.setAttribute("role", "status");
          done.setAttribute("tabindex", "-1");
          done.innerHTML = "<p class=\"eyebrow\">Thank you</p><h3>Your enquiry has been sent.</h3><p>Matt will be in touch by email.</p>";
          form.innerHTML = "";
          form.appendChild(done);
          done.focus();
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.removeAttribute("aria-busy"); }
          mailtoFallback(lines, subject);
        });
    });
  });

  /* ---------- Footer reveal (uncover on scroll) ---------- */
  (function () {
    var footer = document.querySelector(".site-footer");
    var main = document.getElementById("main");
    var ftop = document.querySelector(".footer-top");
    if (!footer || !main) return;
    function setup() {
      if (reduce) { document.body.classList.remove("reveal-footer"); main.style.marginBottom = ""; return; }
      var fh = footer.offsetHeight;
      if (window.innerHeight > fh + 80) {
        document.body.classList.add("reveal-footer");
        main.style.marginBottom = fh + "px";
      } else {
        document.body.classList.remove("reveal-footer");
        main.style.marginBottom = "";
        if (ftop) { ftop.style.transform = ""; ftop.style.opacity = ""; }
      }
    }
    function onScrollFooter() {
      if (!document.body.classList.contains("reveal-footer") || !ftop) return;
      var fh = footer.offsetHeight;
      var docBottom = document.documentElement.scrollHeight - window.innerHeight;
      var dist = docBottom - window.scrollY;
      var shown = Math.min(Math.max(fh - dist, 0), fh);
      var p = fh ? shown / fh : 1;
      ftop.style.transform = "translateY(" + ((1 - p) * 42).toFixed(1) + "px)";
      ftop.style.opacity = (0.2 + 0.8 * p).toFixed(3);
    }
    window.addEventListener("resize", function () { setup(); onScrollFooter(); }, { passive: true });
    window.addEventListener("scroll", onScrollFooter, { passive: true });
    setup(); onScrollFooter();
    window.addEventListener("load", function () { setup(); onScrollFooter(); });
  })();
})();

/* ===== Scroll-linked 3D swing for case-study style media (ported from OTG) ===== */
(function () {
  var rows = [].slice.call(document.querySelectorAll(".cs-tilt"));
  if (!rows.length) return;
  var MAX = 30;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raf = false;
  function paint() {
    raf = false;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var small = window.innerWidth < 760 || reduced;
    rows.forEach(function (row) {
      if (small) { row.style.setProperty("--csy", "0deg"); row.style.setProperty("--csz", "1"); return; }
      var r = row.getBoundingClientRect();
      var centre = r.top + r.height / 2;
      var p = Math.max(0, Math.min(1, (centre - vh / 2) / (vh * 0.6)));
      row.style.setProperty("--csy", (-(p * MAX)).toFixed(2) + "deg");
      row.style.setProperty("--csz", (1 + p * 0.04).toFixed(3));
    });
  }
  function schedule() { if (!raf) { raf = true; requestAnimationFrame(paint); } }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  schedule();
})();

/* ===== 3D walkthrough films: muted previews in view, full film with music on click ===== */
(function () {
  var opens = [].slice.call(document.querySelectorAll("[data-film]"));
  if (!opens.length) return;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;

  /* previews only load + play while on screen (saves mobile data) */
  var previews = [].slice.call(document.querySelectorAll("video[data-autoplay]"));
  if (!reduced && !saveData && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.preload === "none") { v.preload = "auto"; v.load(); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    }, { threshold: 0.35 });
    previews.forEach(function (v) { vio.observe(v); });
  }

  var modal = document.createElement("div");
  modal.className = "film-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Garden walkthrough film");
  modal.innerHTML =
    '<button class="fm-close" type="button" aria-label="Close film"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<div class="fm-inner"><video controls playsinline preload="none"></video><p class="fm-title"></p></div>';
  document.body.appendChild(modal);
  var player = modal.querySelector("video");
  var title = modal.querySelector(".fm-title");
  var closeBtn = modal.querySelector(".fm-close");
  var lastFocus = null;

  var unloadTimer = null;
  function open(btn) {
    lastFocus = btn;
    if (unloadTimer) { clearTimeout(unloadTimer); unloadTimer = null; }
    previews.forEach(function (v) { v.pause(); });
    var prev = btn.querySelector("video");
    var src = btn.getAttribute("data-film");
    var small = btn.getAttribute("data-film-mobile");
    if (small && (window.matchMedia("(max-width: 900px)").matches || (navigator.connection && navigator.connection.saveData))) src = small;
    player.poster = prev ? prev.getAttribute("poster") : "";
    if (player.getAttribute("src") !== src) { player.setAttribute("src", src); player.load(); }
    else { try { player.currentTime = 0; } catch (e) {} }
    title.textContent = btn.getAttribute("data-film-title") || "";
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    player.muted = false;
    player.volume = 1;
    var p = player.play();
    if (p && p.catch) p.catch(function () { /* browser blocked sound: user can press play */ });
    closeBtn.focus();
  }
  function close() {
    if (!modal.classList.contains("open")) return;
    player.pause();
    modal.classList.remove("open");
    document.body.style.overflow = "";
    /* keep the film loaded so it can be replayed straight away; free it only after a long idle */
    if (unloadTimer) clearTimeout(unloadTimer);
    unloadTimer = setTimeout(function () {
      if (!modal.classList.contains("open")) { player.removeAttribute("src"); player.load(); }
      unloadTimer = null;
    }, 120000);
    previews.forEach(function (v) {
      var r = v.getBoundingClientRect();
      if (!reduced && r.bottom > 0 && r.top < window.innerHeight) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    if (lastFocus) lastFocus.focus();
  }
  /* when the film finishes: stay open, rewind, so pressing play watches it again
     (also works from the phone's full-screen player) */
  function onEnded() {
    try { player.currentTime = 0; } catch (e) {}
    player.pause();
  }
  opens.forEach(function (b) { b.addEventListener("click", function () { open(b); }); });
  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
  player.addEventListener("ended", onEnded);
  document.addEventListener("keydown", function (e) {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") { e.preventDefault(); (document.activeElement === closeBtn ? player : closeBtn).focus(); }
  });
})();

/* ===== Photos and films: no right-click or drag-to-save (no right-click save) ===== */
(function () {
  function block(e) { var t = e.target; if (t && (t.tagName === "IMG" || t.tagName === "VIDEO")) e.preventDefault(); }
  document.addEventListener("contextmenu", block);
  document.addEventListener("dragstart", block);
})();
