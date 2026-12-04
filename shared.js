// Shared helpers for every page: private local "my numbers", INR formatting, finance maths.
// Nothing here talks to a network. Saved numbers live only in this browser's localStorage.
(function () {
  "use strict";

  var KEY = "fintools.profile.v1";

  var DEFAULTS = {
    sip: 10000, years: 15, rate: 12,
    loan: 2500000, loanRate: 9, loanYears: 20,
    inflation: 6, amount: 100000,
    mine: true
  };

  var FIELDS = {
    sip:       { label: "Monthly investment (SIP)",  min: 500,    max: 200000,   step: 500,    prefix: "₹" },
    years:     { label: "Investment period",         min: 1,      max: 40,       step: 1,      suffix: " yrs" },
    rate:      { label: "Assumed return per year",  min: 1,      max: 20,       step: 0.5,    suffix: "%" },
    loan:      { label: "Loan amount",               min: 100000, max: 20000000, step: 50000,  prefix: "₹" },
    loanRate:  { label: "Loan interest rate",        min: 1,      max: 20,       step: 0.1,    suffix: "%" },
    loanYears: { label: "Loan tenure",               min: 1,      max: 30,       step: 1,      suffix: " yrs" },
    inflation: { label: "Inflation per year",        min: 0,      max: 15,       step: 0.5,    suffix: "%" },
    amount:    { label: "Amount today",              min: 10000,  max: 10000000, step: 10000,  prefix: "₹" }
  };

  var saved = false;
  var listeners = [];
  var counter = 0;
  var profile = load();

  function clamp(key, v) {
    var f = FIELDS[key];
    v = Number(v);
    if (!isFinite(v)) return DEFAULTS[key];
    return Math.min(f.max, Math.max(f.min, v));
  }

  function load() {
    var p = {};
    Object.keys(DEFAULTS).forEach(function (k) { p[k] = DEFAULTS[k]; });
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        Object.keys(FIELDS).forEach(function (k) { if (s && k in s) p[k] = clamp(k, s[k]); });
        if (s && typeof s.mine === "boolean") p.mine = s.mine;
        saved = true;
      }
    } catch (e) { /* storage unavailable: keep defaults */ }
    return p;
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(profile)); saved = true; } catch (e) { /* ignore */ }
  }

  function syncInputs() {
    var nodes = document.querySelectorAll("[data-key]");
    Array.prototype.forEach.call(nodes, function (el) {
      if (el === document.activeElement) return;
      var k = el.getAttribute("data-key");
      if (el.type === "checkbox") el.checked = !!profile[k];
      else el.value = profile[k];
    });
  }

  function notify() { listeners.forEach(function (fn) { fn(profile); }); }

  function set(key, value) {
    profile[key] = key === "mine" ? !!value : clamp(key, value);
    persist();
    syncInputs();
    notify();
  }

  function reset() {
    Object.keys(DEFAULTS).forEach(function (k) { profile[k] = DEFAULTS[k]; });
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    saved = false;
    syncInputs();
    notify();
  }

  // ---- formatting (Indian digit grouping) ----
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function trim(x) { return (Math.round(x * 100) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 }); }
  function short(n) {
    var a = Math.abs(n);
    if (a >= 1e7) return "₹" + trim(n / 1e7) + " crore";
    if (a >= 1e5) return "₹" + trim(n / 1e5) + " lakh";
    return inr(n);
  }
  function axis(n) {
    var a = Math.abs(n);
    if (a >= 1e7) return trim(n / 1e7) + "Cr";
    if (a >= 1e5) return trim(n / 1e5) + "L";
    if (a >= 1e3) return trim(n / 1e3) + "K";
    return String(Math.round(n));
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }

  // ---- maths ----
  // Future value of a monthly SIP (payments at the start of each month).
  function sipFV(monthly, years, ratePct) {
    var r = ratePct / 100 / 12, n = years * 12;
    if (r === 0) return monthly * n;
    return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  }
  function lumpFV(amount, years, ratePct) { return amount * Math.pow(1 + ratePct / 100, years); }
  function emi(principal, ratePct, years) {
    var r = ratePct / 1200, n = years * 12;
    if (r === 0) return principal / n;
    var g = Math.pow(1 + r, n);
    return principal * r * g / (g - 1);
  }
  function deflate(amount, years, inflationPct) { return amount / Math.pow(1 + inflationPct / 100, years); }

  // ---- input widget: slider + number box bound to one saved value ----
  function field(key) {
    var f = FIELDS[key];
    var id = "f-" + key + "-" + (counter++);

    var wrap = document.createElement("div");
    wrap.className = "field";

    var label = document.createElement("label");
    label.setAttribute("for", id);
    label.textContent = f.label;

    var row = document.createElement("div");
    row.className = "field-row";

    var range = document.createElement("input");
    range.type = "range";
    range.min = f.min; range.max = f.max; range.step = f.step;
    range.value = profile[key];
    range.setAttribute("data-key", key);
    range.setAttribute("aria-label", f.label + " slider");

    var box = document.createElement("span");
    box.className = "numbox";
    if (f.prefix) { var pre = document.createElement("span"); pre.textContent = f.prefix; box.appendChild(pre); }
    var num = document.createElement("input");
    num.type = "number";
    num.id = id;
    num.min = f.min; num.max = f.max; num.step = f.step;
    num.value = profile[key];
    num.setAttribute("data-key", key);
    num.setAttribute("inputmode", "decimal");
    box.appendChild(num);
    if (f.suffix) { var suf = document.createElement("span"); suf.textContent = f.suffix; box.appendChild(suf); }

    range.addEventListener("input", function () { set(key, range.value); });
    num.addEventListener("input", function () {
      var v = Number(num.value);
      if (num.value !== "" && isFinite(v) && v >= f.min && v <= f.max) set(key, v);
    });
    num.addEventListener("change", function () { set(key, num.value); num.value = profile[key]; });

    row.appendChild(range);
    row.appendChild(box);
    wrap.appendChild(label);
    wrap.appendChild(row);
    return wrap;
  }

  // ---- more maths: SIP by whole months ----
  function sipFVm(monthly, months, ratePct) {
    var r = ratePct / 1200;
    if (r === 0) return monthly * months;
    return monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
  }

  // ---- small helpers (storage can be blocked, so every access is wrapped) ----
  var store = {
    get: function (name, fallback) {
      try { var r = localStorage.getItem(name); return r ? JSON.parse(r) : fallback; } catch (e) { return fallback; }
    },
    set: function (name, value) {
      try { localStorage.setItem(name, JSON.stringify(value)); return true; } catch (e) { return false; }
    },
    remove: function (name) { try { localStorage.removeItem(name); } catch (e) { /* ignore */ } }
  };

  function legacyCopy(text) {
    try {
      var t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.className = "offscreen";
      document.body.appendChild(t);
      t.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(t);
      return ok;
    } catch (e) { return false; }
  }
  function copyText(text) {
    return new Promise(function (resolve) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { resolve(true); }, function () { resolve(legacyCopy(text)); });
          return;
        }
      } catch (e) { /* fall through */ }
      resolve(legacyCopy(text));
    });
  }
  function siteUrl() { return location.origin + location.pathname.replace(/[^\/]*$/, ""); }

  function dayNumber() {
    var d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  }
  function termOfDay(list) { return list[dayNumber() % list.length]; }

  function monthKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
  }

  // The "Clear my saved numbers" button, wherever a page has one.
  var resetBtn = document.getElementById("reset");
  if (resetBtn) resetBtn.addEventListener("click", reset);

  window.Fin = {
    get: function () { return profile; },
    isSaved: function () { return saved; },
    set: set,
    reset: reset,
    onChange: function (fn) { listeners.push(fn); },
    field: field,
    FIELDS: FIELDS,
    inr: inr, short: short, axis: axis, trim: trim, slug: slug,
    sipFV: sipFV, sipFVm: sipFVm, lumpFV: lumpFV, emi: emi, deflate: deflate,
    store: store, copyText: copyText, siteUrl: siteUrl,
    dayNumber: dayNumber, termOfDay: termOfDay, monthKey: monthKey
  };
})();
