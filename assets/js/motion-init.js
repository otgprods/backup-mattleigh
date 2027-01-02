/* Runs before first paint: switches motion on only when the visitor hasn't asked for reduced motion. */
(function(){try{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("mo");}catch(e){}})();
