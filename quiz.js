// Term of the day + a 5-question quiz built from the glossary.
(function () {
  "use strict";

  var KEY = "fintools.quiz.v1";
  var QUESTIONS = 5;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---------- term of the day ----------
  var tod = Fin.termOfDay(TERMS);
  var todBox = document.getElementById("tod");
  (function () {
    var h = el("h3", "", tod.term);
    h.appendChild(el("span", "tag", tod.category));
    todBox.appendChild(h);
    todBox.appendChild(el("p", "", tod.def));
    todBox.appendChild(el("p", "example", "Example: " + tod.example));
    var a = el("a", "", "See it in the glossary →");
    a.href = "glossary.html#term-" + Fin.slug(tod.term);
    todBox.appendChild(a);
  })();

  // ---------- streak ----------
  var statsBox = document.getElementById("stats");
  function stats() { return Fin.store.get(KEY, { best: 0, played: 0, streak: 0, lastDay: 0 }); }
  function showStats() {
    var s = stats();
    var today = Fin.dayNumber();
    var live = s.lastDay === today || s.lastDay === today - 1 ? s.streak : 0;
    statsBox.textContent = s.played
      ? "Quizzes played: " + s.played + " · Best score: " + s.best + "/" + QUESTIONS + " · Day streak: " + live
      : "Take your first quiz to start a day streak.";
  }
  function record(score) {
    var s = stats(), today = Fin.dayNumber();
    if (s.lastDay !== today) s.streak = s.lastDay === today - 1 ? s.streak + 1 : 1;
    s.lastDay = today;
    s.played += 1;
    s.best = Math.max(s.best, score);
    Fin.store.set(KEY, s);
  }

  // ---------- quiz ----------
  var area = document.getElementById("quiz");
  var questions, index, score, missed;

  function makeQuestions() {
    var picks = shuffle(TERMS).slice(0, QUESTIONS);
    return picks.map(function (t) {
      var same = shuffle(TERMS.filter(function (o) { return o !== t && o.category === t.category; }));
      var others = shuffle(TERMS.filter(function (o) { return o !== t && o.category !== t.category; }));
      var wrong = same.concat(others).slice(0, 3);
      return { term: t, options: shuffle([t].concat(wrong)) };
    });
  }

  function start() {
    questions = makeQuestions();
    index = 0; score = 0; missed = [];
    ask();
  }

  function ask() {
    area.textContent = "";
    var q = questions[index];
    var card = el("div", "panel");
    card.appendChild(el("p", "fineprint", "Question " + (index + 1) + " of " + QUESTIONS));
    card.appendChild(el("p", "lead", q.term.def));
    card.appendChild(el("p", "", "Which term does this describe?"));

    var list = el("div", "opts");
    var feedback = el("div", "feedback");
    feedback.setAttribute("aria-live", "polite");
    var next = el("button", "btn", index === QUESTIONS - 1 ? "See my score" : "Next question");
    next.type = "button";
    next.hidden = true;
    next.addEventListener("click", function () { index++; if (index < QUESTIONS) ask(); else finish(); });

    q.options.forEach(function (o) {
      var b = el("button", "opt", o.term);
      b.type = "button";
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(list.children, function (c) { c.disabled = true; });
        var right = o === q.term;
        if (right) score++; else missed.push(q.term);
        Array.prototype.forEach.call(list.children, function (c) {
          if (c.textContent === q.term.term) c.classList.add("right");
        });
        if (!right) b.classList.add("wrong");
        feedback.textContent = "";
        feedback.appendChild(el("strong", "", right ? "Correct. " : "Not quite. The answer is " + q.term.term + ". "));
        feedback.appendChild(document.createTextNode("Example: " + q.term.example));
        next.hidden = false;
        next.focus();
      });
      list.appendChild(b);
    });

    card.appendChild(list);
    card.appendChild(feedback);
    card.appendChild(next);
    area.appendChild(card);
  }

  function finish() {
    record(score);
    showStats();
    area.textContent = "";
    var card = el("div", "panel");
    card.appendChild(el("h2", "", "You scored " + score + " out of " + QUESTIONS));
    var msg = score === QUESTIONS ? "Perfect score. Come back tomorrow for a new term of the day."
      : score >= 3 ? "Good work. A little more practice and you will have them all."
      : "A good start. Review the terms below and try again.";
    card.appendChild(el("p", "", msg));

    if (missed.length) {
      card.appendChild(el("h3", "", "Worth another look"));
      var ul = el("ul", "missed");
      missed.forEach(function (t) {
        var li = el("li");
        var a = el("a", "", t.term);
        a.href = "glossary.html#term-" + Fin.slug(t.term);
        li.appendChild(a);
        li.appendChild(document.createTextNode(": " + t.def));
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }
    var again = el("button", "btn", "Play again");
    again.type = "button";
    again.addEventListener("click", start);
    card.appendChild(again);
    area.appendChild(card);
  }

  document.getElementById("start").addEventListener("click", start);
  showStats();
})();
