/* Custom dropdowns: turns each <select> in a form field into a styled list that matches the site.
   The real <select> stays in the form (hidden), so the value is still sent and the page works
   exactly as before with JavaScript off. Keyboard: arrows, Home/End, Enter/Space, Escape, type a letter. */
(function () {
  var sels = document.querySelectorAll(".field select");
  if (!sels.length) return;
  var uid = 0;
  [].forEach.call(sels, function (sel) {
    uid++;
    var wrap = document.createElement("div"); wrap.className = "cselect";
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "cselect-btn";
    var listId = "cselect-list-" + uid;
    btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", listId);
    var lab = sel.id && document.querySelector('label[for="' + sel.id + '"]');
    if (lab) { if (!lab.id) lab.id = sel.id + "-label"; btn.setAttribute("aria-labelledby", lab.id + " " + sel.id + "-value"); }
    var val = document.createElement("span"); val.className = "cselect-value"; val.id = sel.id + "-value";
    btn.appendChild(val);
    var list = document.createElement("ul"); list.className = "cselect-list"; list.id = listId; list.setAttribute("role", "listbox"); list.tabIndex = -1;
    if (lab) list.setAttribute("aria-labelledby", lab.id);
    var opts = [].map.call(sel.options, function (o, i) {
      var li = document.createElement("li"); li.setAttribute("role", "option"); li.id = listId + "-" + i; li.textContent = o.textContent;
      li.addEventListener("click", function () { choose(i); close(true); });
      li.addEventListener("mousemove", function () { setActive(i); });
      list.appendChild(li); return li;
    });
    var active = sel.selectedIndex < 0 ? 0 : sel.selectedIndex;
    function render() {
      val.textContent = sel.options[sel.selectedIndex].textContent;
      opts.forEach(function (li, i) { li.setAttribute("aria-selected", i === sel.selectedIndex ? "true" : "false"); });
    }
    function setActive(i) {
      active = Math.max(0, Math.min(opts.length - 1, i));
      opts.forEach(function (li, j) { li.classList.toggle("is-active", j === active); });
      list.setAttribute("aria-activedescendant", opts[active].id);
      var li = opts[active]; if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop;
      else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
    }
    function choose(i) { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); render(); }
    function open() { wrap.classList.add("open"); btn.setAttribute("aria-expanded", "true"); setActive(sel.selectedIndex); list.focus({ preventScroll: true }); }
    function close(refocus) { wrap.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); if (refocus) btn.focus(); }
    btn.addEventListener("click", function () { wrap.classList.contains("open") ? close(true) : open(); });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(); }
    });
    list.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (k === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (k === "Home") { e.preventDefault(); setActive(0); }
      else if (k === "End") { e.preventDefault(); setActive(opts.length - 1); }
      else if (k === "Enter" || k === " ") { e.preventDefault(); choose(active); close(true); }
      else if (k === "Escape") { e.preventDefault(); close(true); }
      else if (k === "Tab") { choose(active); close(false); }
      else if (k.length === 1) {
        var c = k.toLowerCase();
        for (var n = 1; n <= opts.length; n++) { var j = (active + n) % opts.length; if (opts[j].textContent.trim().toLowerCase().charAt(0) === c) { setActive(j); break; } }
      }
    });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target) && wrap.classList.contains("open")) close(false); });
    sel.addEventListener("change", render);
    sel.classList.add("cselect-native"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    if (lab) lab.addEventListener("click", function (e) { e.preventDefault(); btn.focus(); });
    sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); wrap.appendChild(btn); wrap.appendChild(list);
    render();
  });
})();
