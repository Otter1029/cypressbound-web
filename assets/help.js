/* CypressBound Help Center — client-side search, category filter, checklist, print.
   Zero external services, zero network calls. DRAFT-ONLY · $0 local build. */
(function () {
  "use strict";

  /* Mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("site-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* Print the dedicated 1-page cheat sheet (opens it, then prints) */
  document.querySelectorAll("[data-print-cheat]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var w = window.open("counter-cheat-sheet.html?print=1", "_blank");
      if (!w) { window.location.href = "counter-cheat-sheet.html?print=1"; }
    });
  });

  /* Start-of-shift checklist (localStorage only) */
  var list = document.getElementById("shift-list");
  if (list) {
    var KEY = "cb-help-shift-checklist";
    var boxes = Array.prototype.slice.call(list.querySelectorAll("input[type=checkbox]"));
    var bar = document.getElementById("shift-progress");
    var txt = document.getElementById("shift-progress-text");
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
    function render() {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      if (bar) { bar.style.width = Math.round((done / boxes.length) * 100) + "%"; }
      if (txt) { txt.textContent = done + " of " + boxes.length + " done" + (done === boxes.length ? " · Ready to scan" : ""); }
    }
    boxes.forEach(function (b) {
      b.checked = !!saved[b.dataset.check];
      b.addEventListener("change", function () {
        saved[b.dataset.check] = b.checked;
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
        render();
      });
    });
    var reset = document.getElementById("shift-reset");
    if (reset) {
      reset.addEventListener("click", function () {
        boxes.forEach(function (b) { b.checked = false; });
        saved = {};
        try { localStorage.removeItem(KEY); } catch (e) {}
        render();
      });
    }
    render();
  }

  /* Search + category filter */
  var input = document.getElementById("help-search");
  if (!input) { return; }
  var clearBtn = document.getElementById("search-clear");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-cat]"));
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-searchable]"));
  var results = document.getElementById("search-results");
  var empty = document.getElementById("search-empty");
  var status = document.getElementById("search-status");
  var cat = "all";
  var CAT_LABEL = {};
  chips.forEach(function (c) { CAT_LABEL[c.dataset.cat] = c.textContent.trim(); });

  var uid = 0;
  items.forEach(function (el) {
    if (!el.id) { el.id = "help-item-" + (++uid); }
    el._text = ((el.dataset.title || "") + " " + el.textContent).toLowerCase().replace(/\s+/g, " ");
    el._title = el.dataset.title || (el.querySelector("h2,h3,summary") || el).textContent.trim();
  });

  function tokens(q) { return q.toLowerCase().split(/\s+/).filter(Boolean); }

  function apply() {
    var q = input.value.trim();
    var toks = tokens(q);
    var active = q.length > 0 || cat !== "all";
    var matches = items.filter(function (el) {
      var catOk = cat === "all" || el.dataset.cat === cat;
      var textOk = toks.every(function (t) { return el._text.indexOf(t) !== -1; });
      return catOk && textOk;
    });

    /* Category filter hides non-matching guide blocks and FAQ groups */
    items.forEach(function (el) {
      if (el.tagName === "DETAILS") { return; }
      el.hidden = cat !== "all" && el.dataset.cat !== cat;
    });
    document.querySelectorAll("[data-faq-group]").forEach(function (g) {
      g.hidden = cat !== "all" && g.dataset.cat !== cat && !(q && matches.some(function (m) { return g.contains(m); }));
    });

    if (clearBtn) { clearBtn.hidden = q.length === 0; }

    if (!active) {
      results.hidden = true; results.innerHTML = "";
      empty.hidden = true; status.textContent = "";
      return;
    }
    var label = cat === "all" ? "" : " in " + CAT_LABEL[cat];
    status.textContent = matches.length + (matches.length === 1 ? " result" : " results") + (q ? " for “" + q + "”" : "") + label;
    empty.hidden = matches.length !== 0;
    results.innerHTML = "";
    matches.slice(0, 40).forEach(function (el) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + el.id;
      var t = document.createElement("span");
      t.textContent = el._title.replace(/\s+/g, " ").trim();
      var c = document.createElement("span");
      c.className = "cat";
      c.textContent = CAT_LABEL[el.dataset.cat] || "";
      a.appendChild(t); a.appendChild(c);
      a.addEventListener("click", function () {
        if (el.tagName === "DETAILS") { el.open = true; }
        el.hidden = false;
      });
      li.appendChild(a);
      results.appendChild(li);
    });
    results.hidden = matches.length === 0;
  }

  input.addEventListener("input", apply);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { input.value = ""; apply(); }
    if (e.key === "Enter") {
      var first = results.querySelector("a");
      if (first) { e.preventDefault(); first.click(); first.dispatchEvent(new MouseEvent("click")); window.location.hash = first.getAttribute("href"); }
    }
  });
  if (clearBtn) { clearBtn.addEventListener("click", function () { input.value = ""; apply(); input.focus(); }); }
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      cat = c.dataset.cat;
      chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      apply();
    });
  });

  /* Keyboard shortcut: "/" focuses search */
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== input && !/input|textarea/i.test((document.activeElement || {}).tagName || "")) {
      e.preventDefault(); input.focus();
    }
  });
})();
