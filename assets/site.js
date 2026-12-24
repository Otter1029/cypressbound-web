/* CypressBound marketing site — mobile nav, tour tabs, hex copy, draft waitlist guard.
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

  /* Tour tabs (WAI-ARIA tabs pattern, hash deep-links) */
  var tablist = document.querySelector(".tour-tabs");
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var prev = document.getElementById("tour-prev");
    var next = document.getElementById("tour-next");

    function indexOfKey(key) {
      for (var i = 0; i < panels.length; i++) { if (panels[i] && panels[i].getAttribute("data-key") === key) return i; }
      return -1;
    }
    function select(i, opts) {
      opts = opts || {};
      i = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (panels[j]) { panels[j].hidden = !on; }
      });
      if (opts.focus) tabs[i].focus();
      if (opts.hash && window.history && history.replaceState) {
        history.replaceState(null, "", "#" + panels[i].getAttribute("data-key"));
      }
      if (next) next.textContent = i === tabs.length - 1 ? "Back to Chapter 1" : "Next chapter →";
      document.documentElement.setAttribute("data-tour-active", panels[i].getAttribute("data-key"));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, { hash: true }); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, j = null;
        if (k === "ArrowRight") j = i + 1;
        else if (k === "ArrowLeft") j = i - 1;
        else if (k === "Home") j = 0;
        else if (k === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(j, { focus: true, hash: true }); }
      });
    });
    function fromHash(scroll) {
      var key = (location.hash || "").replace(/^#/, "");
      var i = indexOfKey(key);
      select(i < 0 ? 0 : i, {});
      if (scroll && i >= 0) { var el = document.getElementById("tour"); if (el) el.scrollIntoView(); }
    }
    if (prev) prev.addEventListener("click", function () {
      var cur = tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; });
      select(cur - 1, { hash: true });
    });
    if (next) next.addEventListener("click", function () {
      var cur = tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; });
      select(cur + 1, { hash: true });
    });
    window.addEventListener("hashchange", function () { fromHash(false); });
    fromHash(true);
  }

  /* Brand hex copy buttons */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-copy");
      var status = document.getElementById("copy-status");
      function done(ok) {
        btn.textContent = ok ? "Copied" : val;
        if (status) status.textContent = ok ? "Copied " + val + " to clipboard." : "Copy not available; hex is " + val + ".";
        setTimeout(function () { btn.textContent = "Copy"; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement("textarea");
        ta.value = val; document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(ta); done(ok);
      }
    });
  });

  /* Draft waitlist: submissions disabled, never posts anywhere */
  var wl = document.getElementById("waitlist-form");
  if (wl) {
    wl.addEventListener("submit", function (e) { e.preventDefault(); });
  }
})();
