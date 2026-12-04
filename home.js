// Home page: quick ask box, "pick up where you left off", term of the day, check-in nudge.
(function () {
  "use strict";

  var inr = Fin.inr, short = Fin.short, trim = Fin.trim;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  // ---- quick ask box (goes to the Ask page) ----
  var q = $("home-q");
  function go() {
    var text = q.value.trim();
    location.href = "ask.html" + (text ? "?q=" + encodeURIComponent(text) : "");
  }
  $("home-go").addEventListener("click", go);
  q.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
  ["5000 a month for 10 years", "25 lakh loan for 20 years", "1 crore in 12 years"].forEach(function (text) {
    var b = el("button", "chip", text);
    b.type = "button";
    b.addEventListener("click", function () { location.href = "ask.html?q=" + encodeURIComponent(text); });
    $("home-examples").appendChild(b);
  });

  // ---- pick up where you left off ----
  var last = Fin.store.get("fintools.last", null);
  if (last && last.page) {
    var p = Fin.get(), line = "";
    if (last.page === "sip.html") {
      line = inr(p.sip) + " a month for " + p.years + " years grows to about " + short(Fin.sipFV(p.sip, p.years, p.rate));
    } else if (last.page === "emi.html") {
      line = short(p.loan) + " loan at " + trim(p.loanRate) + "% for " + p.loanYears + " years: EMI about " + inr(Fin.emi(p.loan, p.loanRate, p.loanYears));
    } else if (last.page === "inflation.html") {
      line = short(p.amount) + " today is worth about " + short(Fin.deflate(p.amount, p.years, p.inflation)) + " in " + p.years + " years";
    } else if (last.page === "ask.html" && last.q) {
      line = "Your question: “" + last.q + "”";
    }
    if (line) {
      var box = $("resume");
      box.hidden = false;
      box.appendChild(el("h3", "", "Pick up where you left off"));
      box.appendChild(el("p", "", (last.label ? last.label + ": " : "") + line + "."));
      var a = el("a", "", "Continue →");
      a.href = last.page === "ask.html" && last.q ? "ask.html?q=" + encodeURIComponent(last.q) : last.page;
      box.appendChild(a);
    }
  }

  // ---- term of the day ----
  var t = Fin.termOfDay(TERMS);
  var tod = $("home-tod");
  var h = el("h3", "", "Term of the day: " + t.term);
  tod.appendChild(h);
  tod.appendChild(el("p", "", t.def));
  var more = el("a", "", "Quiz yourself →");
  more.href = "quiz.html";
  tod.appendChild(more);

  // ---- check-in nudge ----
  var saved = Fin.store.get("fintools.checkins.v1", null);
  if (saved && saved.goal && Array.isArray(saved.entries)) {
    var thisMonth = Fin.monthKey();
    var done = saved.entries.some(function (e) { return e && e.m === thisMonth; });
    var c = $("home-checkin");
    c.hidden = false;
    c.appendChild(el("h3", "", done ? "This month's check-in is done" : "Your monthly check-in is due"));
    c.appendChild(el("p", "", done ? "Nice. See how you are tracking against your goal." : "It takes a minute. Log what your investments are worth today."));
    var ca = el("a", "", done ? "View progress →" : "Do it now →");
    ca.href = "checkin.html";
    c.appendChild(ca);
  }
})();
