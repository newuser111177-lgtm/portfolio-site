// "Surprising numbers": small habits turned into long-run figures, each one shareable.
// Rates and periods come from the shared assumptions at the top of the page.
(function () {
  "use strict";

  var inr = Fin.inr, short = Fin.short, trim = Fin.trim;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  var CARDS = [
    {
      title: "The daily chai",
      inputs: [{ key: "perDay", label: "Spent per day", def: 50, min: 5, max: 5000, step: 5, prefix: "₹" }],
      calc: function (v, p) {
        var monthly = v.perDay * 30;
        var fv = Fin.sipFV(monthly, p.years, p.rate);
        return {
          head: inr(v.perDay) + " a day is " + inr(monthly) + " a month.",
          detail: "Invested instead for " + p.years + " years at an assumed " + trim(p.rate) + "%, it could grow to about " + short(fv) + ". You would put in " + short(monthly * 12 * p.years) + ".",
          share: inr(v.perDay) + " a day is " + inr(monthly) + " a month. Invested for " + p.years + " years at an assumed " + trim(p.rate) + "% a year, that could become about " + short(fv) + " (an illustration, not a forecast)."
        };
      }
    },
    {
      title: "The cost of waiting",
      inputs: [
        { key: "monthly", label: "Monthly SIP", def: null, defFrom: "sip", min: 500, max: 200000, step: 500, prefix: "₹" },
        { key: "delay", label: "Start this many years late", def: 3, min: 1, max: 10, step: 1, suffix: " yrs" }
      ],
      calc: function (v, p) {
        var full = Fin.sipFV(v.monthly, p.years, p.rate);
        var late = v.delay < p.years ? Fin.sipFV(v.monthly, p.years - v.delay, p.rate) : 0;
        var cost = full - late;
        return {
          head: "Waiting " + v.delay + " years to start costs about " + short(cost) + ".",
          detail: "Starting now, " + inr(v.monthly) + " a month grows to about " + short(full) + " in " + p.years + " years. Starting " + v.delay + " years later and ending on the same date gives about " + short(late) + ", at an assumed " + trim(p.rate) + "%.",
          share: "Starting a " + inr(v.monthly) + " monthly SIP " + v.delay + " years late could cost about " + short(cost) + " over " + p.years + " years, at an assumed " + trim(p.rate) + "% a year (an illustration, not a forecast)."
        };
      }
    },
    {
      title: "One percent more on a loan",
      inputs: [
        { key: "loan", label: "Loan amount", def: null, defFrom: "loan", min: 100000, max: 20000000, step: 50000, prefix: "₹" },
        { key: "extra", label: "Extra interest", def: 1, min: 0.1, max: 5, step: 0.1, suffix: "%" }
      ],
      calc: function (v, p) {
        var base = Fin.emi(v.loan, p.loanRate, p.loanYears);
        var high = Fin.emi(v.loan, p.loanRate + v.extra, p.loanYears);
        var extraTotal = (high - base) * p.loanYears * 12;
        return {
          head: trim(v.extra) + "% more interest on a " + short(v.loan) + " loan costs about " + short(extraTotal) + " extra.",
          detail: "The EMI goes from " + inr(base) + " to " + inr(high) + " (" + trim(p.loanRate) + "% to " + trim(p.loanRate + v.extra) + "% over " + p.loanYears + " years).",
          share: "On a " + short(v.loan) + " loan over " + p.loanYears + " years, " + trim(v.extra) + "% extra interest costs about " + short(extraTotal) + " more in total."
        };
      }
    },
    {
      title: "What a crore will really buy",
      inputs: [{ key: "amount", label: "Amount today", def: 10000000, min: 10000, max: 100000000, step: 10000, prefix: "₹" }],
      calc: function (v, p) {
        var worth = Fin.deflate(v.amount, p.years, p.inflation);
        return {
          head: short(v.amount) + " will only buy what " + short(worth) + " buys today, after " + p.years + " years.",
          detail: "At an assumed " + trim(p.inflation) + "% inflation, everyday prices would be about " + trim(v.amount / worth) + " times higher.",
          share: short(v.amount) + " will only buy what " + short(worth) + " buys today after " + p.years + " years, at an assumed " + trim(p.inflation) + "% inflation."
        };
      }
    },
    {
      title: "The forgotten subscription",
      inputs: [{ key: "perMonth", label: "Cost per month", def: 499, min: 50, max: 20000, step: 10, prefix: "₹" }],
      calc: function (v, p) {
        var put = v.perMonth * 120;
        var fv = Fin.sipFV(v.perMonth, 10, p.rate);
        return {
          head: inr(v.perMonth) + " a month, unused for 10 years, is " + short(put) + " spent.",
          detail: "If it were invested instead at an assumed " + trim(p.rate) + "%, it could be about " + short(fv) + ".",
          share: inr(v.perMonth) + " a month on something unused adds up to " + short(put) + " in 10 years. Invested instead at an assumed " + trim(p.rate) + "%, it could be about " + short(fv) + "."
        };
      }
    },
    {
      title: "How fast money doubles",
      inputs: [{ key: "amount", label: "Starting amount", def: 100000, min: 10000, max: 100000000, step: 10000, prefix: "₹" }],
      calc: function (v, p) {
        var t2 = Math.log(2) / Math.log(1 + p.rate / 100);
        return {
          head: "At an assumed " + trim(p.rate) + "% a year, money doubles about every " + trim(t2) + " years.",
          detail: short(v.amount) + " could become about " + short(v.amount * 2) + " in " + trim(t2) + " years and about " + short(Fin.lumpFV(v.amount, 30, p.rate)) + " in 30 years. The Rule of 72 gives a quick estimate of " + trim(72 / p.rate) + " years.",
          share: "At an assumed " + trim(p.rate) + "% a year, money doubles about every " + trim(t2) + " years, so " + short(v.amount) + " could become about " + short(Fin.lumpFV(v.amount, 30, p.rate)) + " in 30 years."
        };
      }
    }
  ];

  // Shared assumptions at the top of the page.
  var assume = document.getElementById("assume");
  ["rate", "years", "inflation", "loanRate", "loanYears"].forEach(function (k) { assume.appendChild(Fin.field(k)); });

  var grid = document.getElementById("cards");
  var updaters = [];

  CARDS.forEach(function (c) {
    var card = el("article", "panel scard");
    card.appendChild(el("h2", "", c.title));

    var vals = {};
    var row = el("div", "fields");
    c.inputs.forEach(function (inp) {
      vals[inp.key] = inp.defFrom ? Fin.get()[inp.defFrom] : inp.def;
      var wrap = el("div", "field");
      var id = "s-" + c.title.replace(/\W+/g, "") + "-" + inp.key;
      var label = el("label", "", inp.label);
      label.setAttribute("for", id);
      var box = el("span", "numbox");
      if (inp.prefix) box.appendChild(el("span", "", inp.prefix));
      var num = el("input");
      num.type = "number"; num.id = id;
      num.min = inp.min; num.max = inp.max; num.step = inp.step;
      num.value = vals[inp.key];
      num.addEventListener("input", function () {
        var n = Number(num.value);
        if (num.value !== "" && isFinite(n) && n >= inp.min && n <= inp.max) { vals[inp.key] = n; update(); }
      });
      box.appendChild(num);
      if (inp.suffix) box.appendChild(el("span", "", inp.suffix));
      wrap.appendChild(label);
      wrap.appendChild(box);
      row.appendChild(wrap);
    });
    card.appendChild(row);

    var head = el("p", "lead");
    var detail = el("p", "");
    card.appendChild(head);
    card.appendChild(detail);

    var actions = el("div", "actions");
    var btn = el("button", "btn-alt", "Share this");
    btn.type = "button";
    var status = el("span", "status");
    status.setAttribute("role", "status");
    actions.appendChild(btn);
    actions.appendChild(status);
    card.appendChild(actions);
    grid.appendChild(card);

    var shareText = "";
    function update() {
      var r = c.calc(vals, Fin.get());
      head.textContent = r.head;
      detail.textContent = r.detail;
      shareText = r.share;
    }
    btn.addEventListener("click", function () {
      var text = shareText + " " + Fin.siteUrl() + "surprises.html";
      if (navigator.share) {
        navigator.share({ text: text }).catch(function () { /* cancelled */ });
        return;
      }
      Fin.copyText(text).then(function (ok) { status.textContent = ok ? "Copied. Paste it anywhere." : "Could not copy."; });
    });
    update();
    updaters.push(update);
  });

  Fin.onChange(function () { updaters.forEach(function (u) { u(); }); });
})();
