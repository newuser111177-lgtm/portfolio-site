// Monthly check-in: set a goal, log your portfolio value once a month, see whether you are on track.
// Data is stored only in this browser. It can be exported, imported or cleared.
(function () {
  "use strict";

  var KEY = "fintools.checkins.v1";
  var inr = Fin.inr, short = Fin.short, trim = Fin.trim;
  var MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  // ---------- data ----------
  function num(v, lo, hi) { v = Number(v); return isFinite(v) && v >= lo && v <= hi ? v : null; }

  function clean(raw) {
    if (!raw || typeof raw !== "object" || !raw.goal) return null;
    var g = raw.goal;
    var target = num(g.target, 1000, 1e11), years = num(g.years, 1, 40), rate = num(g.rate, 0, 30);
    if (target === null || years === null || rate === null || !MONTH_RE.test(String(g.start))) return null;
    var entries = [];
    (Array.isArray(raw.entries) ? raw.entries : []).forEach(function (e) {
      var v = num(e && e.v, 0, 1e12);
      if (e && MONTH_RE.test(String(e.m)) && v !== null) entries.push({ m: e.m, v: v });
    });
    entries.sort(function (a, b) { return a.m < b.m ? -1 : a.m > b.m ? 1 : 0; });
    return { goal: { target: target, years: Math.round(years), rate: rate, start: g.start }, entries: entries };
  }

  var data = clean(Fin.store.get(KEY, null));
  function save() { Fin.store.set(KEY, data); }

  function monthsBetween(a, b) {
    var A = a.split("-"), B = b.split("-");
    return (Number(B[0]) - Number(A[0])) * 12 + (Number(B[1]) - Number(A[1]));
  }

  function plan(g) {
    var months = g.years * 12;
    var req = g.target / Fin.sipFVm(1, months, g.rate);
    return { months: months, req: req };
  }

  // ---------- forms ----------
  var goalForm = $("goal-form"), tracker = $("tracker"), goalDetails = $("goal-details");
  var today = Fin.monthKey();

  $("g-start").value = today;
  $("g-rate").value = Fin.get().rate;
  $("c-month").value = today;

  function fillGoalForm() {
    if (!data) return;
    $("g-target").value = data.goal.target;
    $("g-years").value = data.goal.years;
    $("g-start").value = data.goal.start;
    $("g-rate").value = data.goal.rate;
  }

  $("save-goal").addEventListener("click", function () {
    var msg = $("goal-msg");
    var target = num($("g-target").value, 1000, 1e11), years = num($("g-years").value, 1, 40), rate = num($("g-rate").value, 0, 30);
    var start = $("g-start").value.trim();
    if (target === null) { msg.textContent = "Enter a goal amount, for example 5000000."; return; }
    if (years === null) { msg.textContent = "Enter a number of years between 1 and 40."; return; }
    if (rate === null) { msg.textContent = "Enter a return between 0 and 30."; return; }
    if (!MONTH_RE.test(start)) { msg.textContent = "Enter the start month as YYYY-MM, for example 2026-12."; return; }
    msg.textContent = "";
    data = { goal: { target: target, years: Math.round(years), rate: rate, start: start }, entries: data ? data.entries : [] };
    save();
    render();
  });

  $("save-checkin").addEventListener("click", function () {
    var msg = $("checkin-msg");
    if (!data) { msg.textContent = "Set your goal first."; return; }
    var m = $("c-month").value.trim();
    var v = num($("c-value").value, 0, 1e12);
    if (!MONTH_RE.test(m)) { msg.textContent = "Enter the month as YYYY-MM."; return; }
    if (v === null) { msg.textContent = "Enter what your investments are worth now."; return; }
    msg.textContent = "Saved.";
    data.entries = data.entries.filter(function (e) { return e.m !== m; });
    data.entries.push({ m: m, v: v });
    data.entries.sort(function (a, b) { return a.m < b.m ? -1 : 1; });
    save();
    $("c-value").value = "";
    render();
  });

  // ---------- chart ----------
  function niceMax(m) {
    if (!(m > 0)) return 1;
    var mag = Math.pow(10, Math.floor(Math.log10(m)));
    var steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * mag >= m) return steps[i] * mag;
    return 10 * mag;
  }

  function chart(g, pl, pts) {
    var W = 640, H = 290, L = 58, R = 12, T = 12, B = 46, iw = W - L - R, ih = H - T - B;
    var maxV = g.target;
    pts.forEach(function (p) { maxV = Math.max(maxV, p.v); });
    maxV = niceMax(maxV);
    var X = function (m) { return L + (iw * m) / pl.months; };
    var Y = function (v) { return T + ih - (ih * v) / maxV; };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Line chart: planned growth toward your goal and your actual check-ins">';
    for (var i = 0; i <= 4; i++) {
      var y = T + ih - (ih * i) / 4;
      s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/>';
      s += '<text class="ax" x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + Fin.axis((maxV * i) / 4) + "</text>";
    }
    var every = Math.ceil(g.years / 8);
    for (var yr = 0; yr <= g.years; yr += every) {
      s += '<text class="ax" x="' + X(yr * 12) + '" y="' + (H - 26) + '" text-anchor="middle">' + yr + "</text>";
    }
    s += '<text class="ax" x="' + (L + iw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Years since start</text>';
    var d = "";
    for (var m = 0; m <= pl.months; m++) {
      d += (m ? "L" : "M") + X(m).toFixed(1) + " " + Y(Fin.sipFVm(pl.req, m, g.rate)).toFixed(1);
    }
    s += '<path class="plan-line" d="' + d + '" fill="none"/>';
    if (pts.length) {
      var a = pts.map(function (p, k) { return (k ? "L" : "M") + X(p.m).toFixed(1) + " " + Y(p.v).toFixed(1); }).join("");
      s += '<path class="actual-line" d="' + a + '" fill="none"/>';
      pts.forEach(function (p) {
        s += '<circle class="actual-dot" cx="' + X(p.m).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4"><title>' + esc(p.label + ": " + short(p.v)) + "</title></circle>";
      });
    }
    return s + "</svg>";
  }

  // ---------- results ----------
  function render() {
    if (!data) { tracker.hidden = true; goalDetails.open = true; return; }
    tracker.hidden = false;
    goalDetails.open = false;
    var g = data.goal, pl = plan(g);

    var entries = data.entries.map(function (e) {
      var m = Math.min(Math.max(monthsBetween(g.start, e.m), 0), pl.months);
      var expected = Fin.sipFVm(pl.req, m, g.rate);
      return { month: e.m, v: e.v, m: m, expected: expected, label: e.m };
    });

    var summary = $("summary");
    summary.textContent = "";
    var tiles = el("div", "tiles");
    function tile(label, value, hero) {
      var t = el("div", "tile" + (hero ? " hero" : ""));
      t.appendChild(el("span", "", label));
      t.appendChild(el("strong", "", value));
      tiles.appendChild(t);
    }
    tile("Your goal", short(g.target) + " in " + g.years + " yrs");
    tile("Monthly plan needed", inr(pl.req), true);

    var statusLine;
    if (!entries.length) {
      tile("Latest check-in", "None yet");
      statusLine = "Log your first check-in below. Enter what your investments are worth today.";
    } else {
      var last = entries[entries.length - 1];
      var diff = last.v - last.expected;
      var ratio = last.expected > 0 ? last.v / last.expected : 1;
      var label = ratio >= 1.02 ? "Ahead of plan" : ratio >= 0.98 ? "On track" : ratio >= 0.9 ? "Slightly behind" : "Behind plan";
      tile("Latest value (" + last.month + ")", short(last.v));
      tile("Plan says it should be", short(last.expected));
      tile(label, (diff >= 0 ? "+" : "−") + short(Math.abs(diff)), true);
      var left = pl.months - last.m;
      var progress = Math.round((last.v / g.target) * 100);
      if (left <= 0) {
        statusLine = "The plan period has ended. You have reached " + progress + "% of your goal.";
      } else {
        var current = last.v * Math.pow(1 + g.rate / 1200, left);
        var need = (g.target - current) / Fin.sipFVm(1, left, g.rate);
        statusLine = "You are " + progress + "% of the way to your goal with " + left + " months to go. " +
          (need <= 0 ? "At the assumed " + trim(g.rate) + "% a year, what you already have would reach the goal even with no new investing."
            : "To still reach the goal at the assumed " + trim(g.rate) + "% a year, invest about " + inr(need) + " a month from now.");
      }
    }
    summary.appendChild(tiles);
    summary.appendChild(el("p", "insight", statusLine));

    $("check-chart").innerHTML = chart(g, pl, entries);

    var tbody = $("history");
    tbody.textContent = "";
    entries.slice().reverse().forEach(function (e) {
      var tr = el("tr");
      tr.appendChild(el("td", "", e.month));
      tr.appendChild(el("td", "", inr(e.v)));
      var d = e.v - e.expected;
      tr.appendChild(el("td", "", (d >= 0 ? "+" : "−") + inr(Math.abs(d))));
      var td = el("td");
      var del = el("button", "linkbtn", "Delete");
      del.type = "button";
      del.setAttribute("data-month", e.month);
      del.setAttribute("aria-label", "Delete check-in for " + e.month);
      td.appendChild(del);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    $("history-wrap").hidden = !entries.length;

    var nextDue = (function () {
      if (!entries.length) return "now";
      var last = entries[entries.length - 1].month;
      return last >= today ? "next month" : "now";
    })();
    $("due").textContent = "Next check-in due: " + nextDue + ".";
  }

  $("history").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-month]");
    if (!b || !data) return;
    var m = b.getAttribute("data-month");
    data.entries = data.entries.filter(function (x) { return x.m !== m; });
    save();
    render();
  });

  // ---------- export / import / clear / reminder ----------
  function download(name, type, text) {
    var blob = new Blob([text], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  $("export").addEventListener("click", function () {
    if (!data) { $("data-msg").textContent = "Nothing to export yet."; return; }
    download("fintools-checkins.json", "application/json", JSON.stringify(data, null, 2));
    $("data-msg").textContent = "Downloaded. Keep the file safe: it is your only backup.";
  });

  $("import").addEventListener("change", function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = null;
      try { parsed = clean(JSON.parse(String(reader.result))); } catch (e) { parsed = null; }
      if (!parsed) { $("data-msg").textContent = "That file is not a valid check-in backup."; return; }
      data = parsed; save(); fillGoalForm(); render();
      $("data-msg").textContent = "Imported " + parsed.entries.length + " check-ins.";
    };
    reader.readAsText(f);
    ev.target.value = "";
  });

  $("clear").addEventListener("click", function () {
    if (!window.confirm("Delete your goal and all check-ins from this browser?")) return;
    Fin.store.remove(KEY);
    data = null;
    $("data-msg").textContent = "Cleared.";
    render();
  });

  $("reminder").addEventListener("click", function () {
    var d = new Date();
    var first = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    var pad = function (n) { return ("0" + n).slice(-2); };
    var ymd = first.getFullYear() + pad(first.getMonth() + 1) + pad(first.getDate());
    var stamp = d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + "Z";
    var ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//FinTools//Monthly check-in//EN",
      "BEGIN:VEVENT",
      "UID:fintools-checkin-" + ymd + "@fintools",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + ymd,
      "RRULE:FREQ=MONTHLY",
      "SUMMARY:Money check-in",
      "DESCRIPTION:Log what your investments are worth and see if you are on track. " + Fin.siteUrl() + "checkin.html",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    download("money-checkin-reminder.ics", "text/calendar", ics);
    $("data-msg").textContent = "Open the downloaded file to add a monthly reminder to your calendar app.";
  });

  fillGoalForm();
  render();
})();
