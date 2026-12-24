/* CypressBound marketing site — mobile nav, tour tabs, hex copy, inquiry form mailto helper. */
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
      for (var i = 0; i < panels.length; i++) {
        if (panels[i] && panels[i].getAttribute("data-key") === key) return i;
      }
      return -1;
    }
    function select(i, opts) {
      opts = opts || {};
      i = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, idx) {
        var on = idx === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
        if (panels[idx]) panels[idx].hidden = !on;
      });
      if (opts.focus) tabs[i].focus();
      if (opts.hash && panels[i]) {
        var key = panels[i].getAttribute("data-key");
        if (key && history.replaceState) history.replaceState(null, "", "#" + key);
      }
    }
    tabs.forEach(function (t, idx) {
      t.addEventListener("click", function () { select(idx, { hash: true }); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); select(idx + 1, { focus: true, hash: true }); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); select(idx - 1, { focus: true, hash: true }); }
        else if (e.key === "Home") { e.preventDefault(); select(0, { focus: true, hash: true }); }
        else if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, { focus: true, hash: true }); }
      });
    });
    if (prev) prev.addEventListener("click", function () {
      var cur = tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; });
      select(cur - 1, { hash: true });
    });
    if (next) next.addEventListener("click", function () {
      var cur = tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; });
      select(cur + 1, { hash: true });
    });
    var initial = indexOfKey((location.hash || "").replace(/^#/, ""));
    select(initial >= 0 ? initial : 0, { hash: false });
  }

  /* Brand hex copy buttons */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-copy");
      var status = document.getElementById("copy-status");
      function done(ok) {
        btn.textContent = ok ? "Copied" : val;
        if (status) status.textContent = ok ? "Copied " + val + " to clipboard." : "Color code: " + val + ".";
        setTimeout(function () { btn.textContent = "Copy"; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  });

  /* Demo & Waitlist inquiry form -> opens pre-filled email to info@rampartvigilancepublishing.com */
  var wl = document.getElementById("waitlist-form");
  if (wl) {
    wl.addEventListener("submit", function (e) {
      e.preventDefault();
      var store = (wl.querySelector('[name="store"]') || {}).value || "";
      var contact = (wl.querySelector('[name="contact"]') || {}).value || "";
      var email = (wl.querySelector('[name="email"]') || {}).value || "";
      var city = (wl.querySelector('[name="city"]') || {}).value || "";
      var mix = (wl.querySelector('[name="mix"]') || {}).value || "";
      var notes = (wl.querySelector('[name="notes"]') || {}).value || "";
      var subject = "CypressBound Demo & Trial Inquiry — " + (store || "Independent Bookstore");
      var body = [
        "Hello CypressBound Team,",
        "",
        "I would like to schedule a walkthrough or start a 14-day trial for our bookstore:",
        "",
        "Bookstore Name: " + store,
        "Contact Name: " + contact,
        "Email: " + email,
        "City & State: " + city,
        "Store Mix: " + mix,
        "Notes: " + notes,
        ""
      ].join("\n");
      var mailto = "mailto:info@rampartvigilancepublishing.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var status = document.getElementById("waitlist-status");
      if (status) {
        status.innerHTML = 'Your email draft is ready. If your email app did not open automatically, <a href="' + mailto + '">click here to send to info@rampartvigilancepublishing.com</a> or open the live platform at <a href="https://cypressbound.apps.grok.bot" target="_blank" rel="noopener">cypressbound.apps.grok.bot</a>.';
        status.classList.add("is-visible");
      }
      window.location.href = mailto;
    });
  }
})();
