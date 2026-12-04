// "Ask in one line": understands short money questions typed in plain words.
// Everything is worked out in the browser. The question is never sent anywhere.
(function () {
  "use strict";

  var inr = Fin.inr, short = Fin.short, trim = Fin.trim;

  var input = document.getElementById("q");
  var goBtn = document.getElementById("go");
  var out = document.getElementById("answer");
  var exBox = document.getElementById("examples");

  var EXAMPLES = [
    "5000 a month for 10 years",
    "25 lakh loan for 20 years at 9%",
    "1 crore in 12 years",
    "1 lakh for 10 years at 8%",
    "what is 1 lakh worth after 10 years of inflation"
  ];

  var UNIT = { crore: 1e7, crores: 1e7, cr: 1e7, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, l: 1e5, k: 1e3, thousand: 1e3 };

  // ---------- understanding the question ----------
  function parse(q) {
    var text = " " + q.toLowerCase().replace(/₹|\brs\.?|\binr\b/g, " ").replace(/(\d),(?=\d)/g, "$1") + " ";
    var t = text, m;
    var r = { rate: null, years: null, amounts: [], text: text };

    if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent|per cent)/))) {
      r.rate = parseFloat(m[1]);
      t = t.replace(m[0], " ");
    }
    if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?|yr|y)\b/))) {
      r.years = parseFloat(m[1]);
      t = t.replace(m[0], " ");
    } else if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:months|mos?)\b/))) {
      r.years = parseFloat(m[1]) / 12;
      t = t.replace(m[0], " ");
    }
    var re = /(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l|thousand|k)?\b/g;
    while ((m = re.exec(t))) {
      var v = parseFloat(m[1]) * (m[2] ? UNIT[m[2]] : 1);
      if (isFinite(v) && v > 0) r.amounts.push(v);
    }
    return r;
  }

  function intent(r) {
    var t = r.text;
    var monthly = /(\ba|\bper|\bevery|\beach)\s*month|monthly|\/\s*month|\bpm\b|\bsip\b/.test(t);
    var loan = /\b(emi|loan|borrow|mortgage)\b/.test(t);
    var infl = /inflation|buying power|purchasing power|prices? (rise|go up)/.test(t);
    var strongGoal = /\b(reach|goal|target|need|needed|corpus|become|retire)\b/.test(t);
    var weakGoal = /\b(want|build|save up)\b/.test(t);
    var big = r.amounts.length > 0 && Math.max.apply(null, r.amounts) >= 100000;
    // "1 crore in 12 years" reads as a target; "1 lakh for 10 years" is a lump sum.
    var inYears = /\bin\s+\d+(?:\.\d+)?\s*(?:years?|yrs?|yr|y)\b/.test(t);
    if (infl) return "inflation";
    if (loan) return "emi";
    if (big && (strongGoal || (weakGoal && !monthly) || (inYears && !monthly))) return "goal";
    if (monthly) return "sip";
    return "lump";
  }

  // ---------- working out the answer ----------
  function build(r, kind) {
    var p = Fin.get();
    var assumed = [];
    function years(def) {
      if (r.years != null) return r.years;
      assumed.push(trim(def) + " years");
      return def;
    }
    function rate(def, what) {
      if (r.rate != null) return r.rate;
      assumed.push(trim(def) + "% " + what);
      return def;
    }
    var res;

    if (kind === "sip") {
      var sip = r.amounts[0];
      var y = years(p.years), rt = rate(p.rate, "a year return");
      var fv = Fin.sipFV(sip, y, rt), put = sip * 12 * y;
      res = {
        lead: inr(sip) + " a month for " + trim(y) + " years at " + trim(rt) + "% a year grows to about " + short(fv) + ".",
        tiles: [["You invest", short(put)], ["Estimated value", short(fv), true], ["Growth earned", short(fv - put)]],
        split: [put, fv - put, "c-inv", "c-gain", "Money you put in", "Growth"],
        steps: [
          "Monthly rate = " + trim(rt) + "% ÷ 12 = " + trim(rt / 12) + "% a month.",
          "Months = " + trim(y) + " years × 12 = " + trim(y * 12) + ".",
          "Value = " + inr(sip) + " × ((1 + m)^months − 1) ÷ m × (1 + m) = " + inr(fv) + ".",
          "Money you put in = " + inr(sip) + " × " + trim(y * 12) + " = " + short(put) + "."
        ],
        open: { page: "sip.html", set: { sip: sip, years: Math.round(y), rate: rt } }
      };
    } else if (kind === "lump") {
      var a = r.amounts[0];
      var y2 = years(p.years), r2 = rate(p.rate, "a year return");
      var fv2 = Fin.lumpFV(a, y2, r2);
      res = {
        lead: short(a) + " left alone for " + trim(y2) + " years at " + trim(r2) + "% a year grows to about " + short(fv2) + ".",
        tiles: [["You put in", short(a)], ["Becomes", short(fv2), true], ["Growth earned", short(fv2 - a)]],
        split: [a, fv2 - a, "c-inv", "c-gain", "Money you put in", "Growth"],
        steps: [
          "Each year the amount is multiplied by (1 + " + trim(r2) + "%).",
          "Value = " + inr(a) + " × (1 + " + trim(r2) + "%)^" + trim(y2) + " = " + inr(fv2) + "."
        ],
        open: null
      };
    } else if (kind === "emi") {
      var loan = r.amounts[0];
      var y3 = years(p.loanYears), r3 = rate(p.loanRate, "a year interest");
      var e = Fin.emi(loan, r3, y3), total = e * y3 * 12;
      res = {
        lead: "A " + short(loan) + " loan at " + trim(r3) + "% for " + trim(y3) + " years has an EMI of about " + inr(e) + ".",
        tiles: [["Monthly EMI", inr(e), true], ["Total interest", short(total - loan)], ["Total you repay", short(total)]],
        split: [loan, total - loan, "c-inv", "c-lost", "Principal", "Interest"],
        steps: [
          "Monthly rate = " + trim(r3) + "% ÷ 12 = " + trim(r3 / 12) + "% a month. Months = " + trim(y3 * 12) + ".",
          "EMI = P × m × (1 + m)^N ÷ ((1 + m)^N − 1) = " + inr(e) + ".",
          "Total repaid = " + inr(e) + " × " + trim(y3 * 12) + " = " + short(total) + ", so interest is " + short(total - loan) + "."
        ],
        open: { page: "emi.html", set: { loan: loan, loanRate: r3, loanYears: Math.round(y3) } }
      };
    } else if (kind === "inflation") {
      var amt = r.amounts[0];
      var y4 = years(p.years), i4 = rate(p.inflation, "a year inflation");
      var cost = amt * Math.pow(1 + i4 / 100, y4), worth = Fin.deflate(amt, y4, i4);
      res = {
        lead: "After " + trim(y4) + " years at " + trim(i4) + "% inflation, something that costs " + short(amt) + " today will cost about " + short(cost) + ". Your " + short(amt) + " will only buy what " + short(worth) + " buys today.",
        tiles: [["Amount today", short(amt)], ["Same things cost then", short(cost), true], ["Your money then buys", short(worth) + " worth"]],
        split: [worth, amt - worth, "c-gain", "c-lost", "Buying power kept", "Lost to rising prices"],
        steps: [
          "Price later = " + inr(amt) + " × (1 + " + trim(i4) + "%)^" + trim(y4) + " = " + short(cost) + ".",
          "Buying power = " + inr(amt) + " ÷ (1 + " + trim(i4) + "%)^" + trim(y4) + " = " + short(worth) + "."
        ],
        open: { page: "inflation.html", set: { amount: amt, years: Math.round(y4), inflation: i4 } }
      };
    } else {
      var target = Math.max.apply(null, r.amounts);
      var y5 = years(p.years), r5 = rate(p.rate, "a year return");
      var req = target / Fin.sipFV(1, y5, r5), invested = req * 12 * y5;
      res = {
        lead: "To reach " + short(target) + " in " + trim(y5) + " years at " + trim(r5) + "% a year, you would need to invest about " + inr(req) + " a month.",
        tiles: [["Monthly SIP needed", inr(req), true], ["You would invest", short(invested)], ["Growth supplies", short(target - invested)]],
        split: [invested, target - invested, "c-inv", "c-gain", "Money you put in", "Growth"],
        steps: [
          "Value of ₹1 a month for " + trim(y5) + " years at " + trim(r5) + "% = ₹" + trim(Fin.sipFV(1, y5, r5)) + ".",
          "Monthly amount needed = " + short(target) + " ÷ " + trim(Fin.sipFV(1, y5, r5)) + " = " + inr(req) + ".",
          "You would put in " + inr(req) + " × " + trim(y5 * 12) + " = " + short(invested) + "."
        ],
        open: { page: "sip.html", set: { sip: Math.round(req / 500) * 500, years: Math.round(y5), rate: r5 } }
      };
    }
    res.assumed = assumed;
    res.kind = kind;
    return res;
  }

  function valid(r, kind) {
    if (!r.amounts.length) return "I could not find an amount. Try something like “5000 a month for 10 years”.";
    if (r.years != null && (r.years < 0.1 || r.years > 60)) return "Please use a period between a few months and 60 years.";
    if (r.rate != null && (r.rate < 0 || r.rate > 40)) return "Please use a rate between 0% and 40%.";
    if (kind === "emi" && r.amounts[0] < 1000) return "That loan amount looks very small. Try “25 lakh”.";
    return "";
  }

  // ---------- drawing the answer ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function splitBar(s) {
    var total = s[0] + s[1];
    var pct = total > 0 ? (s[0] / total) * 100 : 0;
    var wrap = el("div", "split");
    wrap.innerHTML =
      '<svg viewBox="0 0 100 7" role="img" aria-label="' + s[4] + " " + Math.round(pct) + " percent, " + s[5] + " " + Math.round(100 - pct) + ' percent" preserveAspectRatio="none">' +
      '<rect class="' + s[2] + '" x="0" y="0" width="' + pct.toFixed(2) + '" height="7"/>' +
      '<rect class="' + s[3] + '" x="' + pct.toFixed(2) + '" y="0" width="' + (100 - pct).toFixed(2) + '" height="7"/></svg>';
    var legend = el("div", "legend");
    legend.innerHTML = '<span class="sw sw-' + s[2].slice(2) + '"></span> ' + s[4] + " (" + Math.round(pct) + '%) <span class="sw sw-' + s[3].slice(2) + '"></span> ' + s[5] + " (" + Math.round(100 - pct) + "%)";
    wrap.appendChild(legend);
    return wrap;
  }

  function show(res, query) {
    out.textContent = "";
    var card = el("div", "panel answer");
    card.appendChild(el("p", "lead", res.lead));

    var tiles = el("div", "tiles");
    res.tiles.forEach(function (t) {
      var d = el("div", "tile" + (t[2] ? " hero" : ""));
      d.appendChild(el("span", "", t[0]));
      d.appendChild(el("strong", "", t[1]));
      tiles.appendChild(d);
    });
    card.appendChild(tiles);
    card.appendChild(splitBar(res.split));

    if (res.assumed.length) {
      card.appendChild(el("p", "fineprint", "Assumed for you: " + res.assumed.join(", ") + ". Add your own, for example “for 10 years at 8%”, to change this."));
    }

    var det = el("details", "working");
    det.open = true;
    det.appendChild(el("summary", "", "Show the working"));
    var ol = el("ol");
    res.steps.forEach(function (s) { ol.appendChild(el("li", "", s)); });
    det.appendChild(ol);
    var more = el("p", "fineprint");
    more.appendChild(document.createTextNode("Rates are assumptions, not forecasts, and fees and tax are not included. "));
    var a = el("a", "", "Full method and limits");
    a.href = "method.html";
    more.appendChild(a);
    det.appendChild(more);
    card.appendChild(det);

    var actions = el("div", "actions");
    if (res.open) {
      var open = el("button", "btn", "Open in the calculator");
      open.type = "button";
      open.addEventListener("click", function () {
        Object.keys(res.open.set).forEach(function (k) { Fin.set(k, res.open.set[k]); });
        location.href = res.open.page;
      });
      actions.appendChild(open);
    }
    var share = el("button", "btn-alt", "Copy link to this answer");
    share.type = "button";
    var status = el("span", "status");
    status.setAttribute("role", "status");
    share.addEventListener("click", function () {
      var link = Fin.siteUrl() + "ask.html?q=" + encodeURIComponent(query);
      Fin.copyText(link).then(function (ok) { status.textContent = ok ? "Link copied" : "Could not copy. Copy it from the address bar."; });
    });
    actions.appendChild(share);
    actions.appendChild(status);
    card.appendChild(actions);

    out.appendChild(card);
  }

  function help(message) {
    out.textContent = "";
    var box = el("div", "panel");
    box.appendChild(el("p", "", message));
    out.appendChild(box);
  }

  function run() {
    var q = input.value.trim();
    if (!q) { out.textContent = ""; return; }
    var r = parse(q);
    var kind = intent(r);
    var problem = valid(r, kind);
    if (problem) { help(problem); return; }
    show(build(r, kind), q);
    Fin.store.set("fintools.last", { page: "ask.html", label: "Ask in one line", q: q });
    try { history.replaceState(null, "", "?q=" + encodeURIComponent(q)); } catch (e) { /* ignore */ }
  }

  EXAMPLES.forEach(function (text) {
    var b = el("button", "chip", text);
    b.type = "button";
    b.addEventListener("click", function () { input.value = text; run(); });
    exBox.appendChild(b);
  });
  goBtn.addEventListener("click", run);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") run(); });

  var initial = new URLSearchParams(location.search).get("q");
  if (initial) { input.value = initial; run(); }
  else { var last = Fin.store.get("fintools.last", null); if (last && last.q) input.value = last.q; }
})();
