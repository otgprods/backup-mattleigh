/* Weighted (smooth, inertial) scrolling for mouse wheels and trackpads, using Lenis.
   Off for: reduced-motion users, touch-only devices (they keep native momentum),
   and the gallery, which uses CSS scroll-snap instead.
   Pauses while the mobile menu, lightbox or film is open (they lock the page). */
(function () {
  if (!window.Lenis) return;
  var html = document.documentElement;
  if (html.classList.contains("gsnap")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  var lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
  window.mlLenis = lenis;
  function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);

  // Pause while something has locked the page
  function sync() {
    var b = document.body;
    if (b.classList.contains("nav-open") || b.style.overflow === "hidden") lenis.stop(); else lenis.start();
  }
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class", "style"] });

  // In-page links glide too (allowing for the fixed header)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    if (id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: -90, duration: 1.2 });
    if (el.id === "main") { el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
  });
})();
