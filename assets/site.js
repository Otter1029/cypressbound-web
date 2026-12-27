/* CypressBound marketing site — mobile nav, tour tabs, hex copy, early-access waitlist. */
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
        t.classList.toggle("active", on);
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
    function activateFromHash() {
      var key = (location.hash || "").slice(1);
      if (!key) return;
      try { key = decodeURIComponent(key); } catch (e) { return; }
      var i = indexOfKey(key);
      if (i < 0) return;
      select(i, { hash: false });

      var nav = document.querySelector(".site-nav");
      var offset = (nav ? nav.getBoundingClientRect().height : 0) + 16;
      var top = tablist.getBoundingClientRect().top;
      if (Math.abs(top - offset) <= 2) return;
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: Math.max(0, window.scrollY + top - offset),
        behavior: reduced ? "auto" : "smooth"
      });
    }

    select(0, { hash: false });
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", activateFromHash, { once: true });
    } else {
      activateFromHash();
    }
    window.addEventListener("hashchange", activateFromHash);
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

  /* Early-access waitlist form: posts to the Entity 1 intake endpoint and confirms on-page. */
  var wl = document.getElementById("waitlist-form");
  if (wl) {
    var ENDPOINT = "https://script.google.com/macros/s/AKfycbxNCvtB_huo8GehZCzDOKTI5ZogFwMdXgVcV9nU3o3Wfp7kby8D3Ohx10YoLQNWoiwg/exec";
    var TIMEOUT_MS = 20000;
    var status = document.getElementById("waitlist-status");
    var submitBtn = wl.querySelector('button[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.textContent : "";

    function val(name) {
      var el = wl.querySelector('[name="' + name + '"]');
      return el ? String(el.value || "").trim() : "";
    }
    function show(text, isError) {
      if (!status) return;
      status.textContent = "";
      status.appendChild(document.createTextNode(text));
      status.classList.add("is-visible");
      status.style.borderColor = isError ? "#9E1B24" : "";
    }
    function ticketId() {
      var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      var out = "";
      var buf = new Uint32Array(4);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf);
      else for (var i = 0; i < 4; i++) buf[i] = Math.floor(Math.random() * 4294967296);
      for (var j = 0; j < 4; j++) out += chars.charAt(buf[j] % chars.length);
      return "CB-" + out;
    }
    function busy(on) {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.textContent = on ? "Sending\u2026" : submitLabel;
    }

    wl.addEventListener("submit", function (e) {
      e.preventDefault();
      var store = val("store");
      var contact = val("contact");
      var email = val("email");
      var city = val("city");
      var mix = val("mix");
      var notes = val("notes");

      if (!store || !contact || !email) {
        show("Please enter your bookstore name, your name, and your email address.", true);
        var missing = !store ? "store" : (!contact ? "contact" : "email");
        var mf = wl.querySelector('[name="' + missing + '"]');
        if (mf) mf.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        show("Please enter a valid email address.", true);
        var ef = wl.querySelector('[name="email"]');
        if (ef) ef.focus();
        return;
      }
      if (val("website_hp")) return; /* honeypot: silently ignore bots */

      var ticket = ticketId();
      var detail = [
        "Division: CypressBound",
        "Source: cypressbound-waitlist",
        "Client ticket: " + ticket,
        city ? "City & State: " + city : "",
        mix ? "Inventory mix: " + mix : "",
        notes ? "Notes: " + notes : ""
      ].filter(Boolean).join("\n");

      /* The Entity 1 Master Intake endpoint routes cypressbound_lead to the "CypressBound Leads" tab. */
      var payload = {
        form_type: "cypressbound_lead",
        name: contact,
        email: email,
        business: store,
        store_name: store,
        track: "CypressBound early access",
        notes: detail,
        source_page: "cypressbound-waitlist | " + window.location.href.split("#")[0],
        source: "cypressbound-waitlist",
        division: "CypressBound",
        client_ticket: ticket,
        website_hp: ""
      };

      busy(true);
      show("Sending your early-access request\u2026", false);

      var controller = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, TIMEOUT_MS);
      var opts = {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      };
      if (controller) opts.signal = controller.signal;

      fetch(ENDPOINT, opts)
        .then(function (r) { return r.json(); })
        .then(function (res) {
          clearTimeout(timer);
          busy(false);
          if (res && res.ok) {
            wl.reset();
            var refId = res.ref_id || res.id || res.submission_id;
            var ref = refId ? " Reference: " + refId + "." : "";
            show("Thank you, " + contact + "! " + store + " is on the CypressBound early-access list. Your ticket number is " + ticket + "." + ref + " Please keep it for your records.", false);
          } else {
            show("We couldn't save your request" + (res && res.message ? ": " + res.message : ".") + " Please check your details and try again.", true);
          }
        })
        .catch(function () {
          clearTimeout(timer);
          busy(false);
          show("We couldn't send your request right now. Please check your connection and try again in a moment.", true);
        });
    });
  }
})();
