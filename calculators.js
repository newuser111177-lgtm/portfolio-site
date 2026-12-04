(function () {
  "use strict";

  var short = Fin.short, inr = Fin.inr, axis = Fin.axis, trim = Fin.trim;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // ---------- SVG helpers ----------
  function niceMax(m) {
    if (!(m > 0)) return 1;
    var mag = Math.pow(10, Math.floor(Math.log10(m)));
    var steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * mag >= m) return steps[i] * mag;
    return 10 * mag;
  }

  // Stacked bars: each datum has a (bottom), b (top), label and tip.
  function bars(data, o) {
    var W = 640, H = 290, L = 58, R = 8, T = 12, B = 50;
    var iw = W - L - R, ih = H - T - B;
    var max = 0;
    data.forEach(function (d) { max = Math.max(max, d.a + d.b); });
    max = niceMax(max);
    var n = data.length, step = iw / n, bw = Math.max(2, step * 0.72);
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.label) + '">';
    for (var i = 0; i <= 4; i++) {
      var y = T + ih - (ih * i) / 4;
      s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/>';
      s += '<text class="ax" x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + axis((max * i) / 4) + "</text>";
    }
    data.forEach(function (d, k) {
      var x = L + k * step + (step - bw) / 2;
      var ha = (ih * d.a) / max, hb = (ih * d.b) / max;
      var yb = T + ih - ha, yt = yb - hb;
      s += "<g><title>" + esc(d.tip) + "</title>";
      s += '<rect class="' + o.clsA + '" x="' + x.toFixed(1) + '" y="' + yb.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, ha).toFixed(1) + '"/>';
      s += '<rect class="' + o.clsB + '" x="' + x.toFixed(1) + '" y="' + yt.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, hb).toFixed(1) + '"/>';
      s += "</g>";
      if (o.firstLabel ? k % o.every === 0 : (k + 1) % o.every === 0) {
        s += '<text class="ax" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 30) + '" text-anchor="middle">' + esc(d.label) + "</text>";
      }
    });
    s += '<text class="ax" x="' + (L + iw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(o.xTitle) + "</text>";
    return s + "</svg>";
  }

  function donut(pctInterest, topText, bottomText) {
    var r = 54, c = 2 * Math.PI * r;
    var s = '<svg viewBox="0 0 160 160" role="img" aria-label="' + esc(topText + " " + bottomText) + '">';
    s += '<circle class="d-a" cx="80" cy="80" r="' + r + '" fill="none" stroke-width="22"/>';
    s += '<circle class="d-b" cx="80" cy="80" r="' + r + '" fill="none" stroke-width="22" stroke-dasharray="' + (c * pctInterest).toFixed(2) + " " + c.toFixed(2) + '" transform="rotate(-90 80 80)"/>';
    s += '<text class="d-top" x="80" y="78" text-anchor="middle">' + esc(topText) + "</text>";
    s += '<text class="d-sub" x="80" y="96" text-anchor="middle">' + esc(bottomText) + "</text>";
    return s + "</svg>";
  }

  function tiles(panel, list) {
    var html = "";
    list.forEach(function (t) {
      html += '<div class="tile' + (t[2] ? " hero" : "") + '"><span>' + esc(t[0]) + "</span><strong>" + esc(t[1]) + "</strong></div>";
    });
    panel.querySelector(".tiles").innerHTML = html;
  }

  // ---------- panels ----------
  function renderSip(panel) {
    var p = Fin.get(), n = p.years;
    var fv = Fin.sipFV(p.sip, n, p.rate);
    var inv = p.sip * 12 * n, gain = fv - inv;
    var real = Fin.deflate(fv, n, p.inflation);
    tiles(panel, [
      ["You invest", short(inv)],
      ["Estimated value", short(fv), true],
      ["Growth earned", short(gain)],
      ["Worth in today's money", short(real)]
    ]);
    var data = [];
    for (var y = 1; y <= n; y++) {
      var i = p.sip * 12 * y, v = Fin.sipFV(p.sip, y, p.rate);
      data.push({ a: i, b: v - i, label: String(y), tip: "Year " + y + ": invested " + short(i) + ", worth about " + short(v) });
    }
    panel.querySelector(".chart").innerHTML = bars(data, {
      label: "Stacked bars by year showing money invested and growth earned",
      clsA: "c-inv", clsB: "c-gain", every: Math.ceil(n / 10), xTitle: "Years"
    });
    var pct = fv > 0 ? Math.round((gain / fv) * 100) : 0;
    panel.querySelector(".insight").textContent =
      "Of the " + short(fv) + " you end up with, about " + pct + "% is growth you never had to put in. " +
      "At " + trim(p.inflation) + "% inflation, that " + short(fv) + " will only buy what " + short(real) + " buys today.";
  }

  function renderEmi(panel) {
    var p = Fin.get();
    var N = p.loanYears * 12, r = p.loanRate / 1200;
    var e = Fin.emi(p.loan, p.loanRate, p.loanYears);
    var total = e * N, interest = total - p.loan;
    tiles(panel, [
      ["Monthly EMI", inr(e), true],
      ["Loan amount", short(p.loan)],
      ["Total interest", short(interest)],
      ["Total you repay", short(total)]
    ]);
    var bal = p.loan, yr = [];
    for (var m = 1; m <= N; m++) {
      var it = bal * r, pr = e - it;
      bal -= pr;
      var k = Math.ceil(m / 12) - 1;
      if (!yr[k]) yr[k] = { p: 0, i: 0 };
      yr[k].p += pr; yr[k].i += it;
    }
    var data = yr.map(function (d, idx) {
      return { a: d.p, b: d.i, label: String(idx + 1), tip: "Year " + (idx + 1) + ": principal " + short(d.p) + ", interest " + short(d.i) };
    });
    var share = total > 0 ? interest / total : 0;
    panel.querySelector(".donut").innerHTML = donut(share, Math.round(share * 100) + "%", "is interest");
    panel.querySelector(".chart").innerHTML = bars(data, {
      label: "Stacked bars by year showing principal and interest paid",
      clsA: "c-inv", clsB: "c-lost", every: Math.ceil(data.length / 10), xTitle: "Years"
    });
    var y1 = yr[0] ? yr[0].i / (yr[0].i + yr[0].p) : 0;
    var diff = Fin.emi(p.loan, p.loanRate + 1, p.loanYears) - e;
    panel.querySelector(".insight").textContent =
      "For every ₹100 you borrow you repay about ₹" + Math.round((total / p.loan) * 100) + ". " +
      "In the first year about " + Math.round(y1 * 100) + "% of each EMI is interest. " +
      "A 1% higher rate would add about " + inr(diff) + " to every monthly payment.";
  }

  function renderInflation(panel) {
    var p = Fin.get(), n = p.years;
    var cost = p.amount * Math.pow(1 + p.inflation / 100, n);
    var worth = Fin.deflate(p.amount, n, p.inflation);
    var realRet = ((1 + p.rate / 100) / (1 + p.inflation / 100) - 1) * 100;
    tiles(panel, [
      ["Amount today", short(p.amount)],
      ["Same things cost in " + n + " yrs", short(cost), true],
      ["Your money then buys only", short(worth) + " worth"],
      ["Real return on investments", trim(realRet) + "% a year"]
    ]);
    var data = [];
    for (var t = 0; t <= n; t++) {
      var kept = Fin.deflate(p.amount, t, p.inflation);
      data.push({ a: kept, b: p.amount - kept, label: String(t), tip: "After " + t + " years: " + short(p.amount) + " buys what " + short(kept) + " buys today" });
    }
    panel.querySelector(".chart").innerHTML = bars(data, {
      label: "Bars by year showing how much of today's money keeps its buying power",
      clsA: "c-gain", clsB: "c-lost", every: Math.ceil((n + 1) / 10), firstLabel: true, xTitle: "Years from now"
    });
    var lostPct = p.amount > 0 ? Math.round(((p.amount - worth) / p.amount) * 100) : 0;
    panel.querySelector(".insight").textContent =
      "Over " + n + " years, inflation quietly removes about " + lostPct + "% of your money's buying power. " +
      "Your investments must beat " + trim(p.inflation) + "% just to stand still. At " + trim(p.rate) + "% a year your real growth is about " + trim(realRet) + "%.";
  }

  var PANELS = {
    sip: {
      fields: ["sip", "years", "rate", "inflation"],
      related: ["SIP (Systematic Investment Plan)", "Compound Interest", "Rule of 72", "CAGR", "Mutual Fund"],
      render: renderSip
    },
    emi: {
      fields: ["loan", "loanRate", "loanYears"],
      related: ["EMI (Equated Monthly Instalment)", "Principal", "Interest Rate", "Secured vs Unsecured Loan"],
      render: renderEmi
    },
    inflation: {
      fields: ["amount", "years", "inflation", "rate"],
      related: ["Inflation", "Real Return", "Time Value of Money"],
      render: renderInflation
    }
  };

  // Build the input fields and "related terms" links once.
  Object.keys(PANELS).forEach(function (id) {
    var panel = document.getElementById("panel-" + id);
    var cfg = PANELS[id];
    var box = panel.querySelector(".fields");
    cfg.fields.forEach(function (k) { box.appendChild(Fin.field(k)); });

    var rel = panel.querySelector(".related");
    rel.appendChild(document.createTextNode("Learn the words: "));
    cfg.related.forEach(function (name, i) {
      var a = document.createElement("a");
      a.href = "glossary.html#term-" + Fin.slug(name);
      a.textContent = name;
      if (i) rel.appendChild(document.createTextNode(" · "));
      rel.appendChild(a);
    });
  });

  function renderAll() {
    Object.keys(PANELS).forEach(function (id) {
      PANELS[id].render(document.getElementById("panel-" + id));
    });
  }

  function showTab(id) {
    if (!PANELS[id]) id = "sip";
    Object.keys(PANELS).forEach(function (k) {
      var on = k === id;
      document.getElementById("panel-" + k).hidden = !on;
      document.getElementById("tab-" + k).setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-tab");
      showTab(id);
      try { history.replaceState(null, "", "#" + id); } catch (e) { /* ignore */ }
    });
  });
  window.addEventListener("hashchange", function () { showTab(location.hash.slice(1)); });

  document.getElementById("reset").addEventListener("click", function () { Fin.reset(); });
  Fin.onChange(renderAll);

  showTab(location.hash.slice(1));
  renderAll();
})();
