const CATEGORIES = ["All", ...Array.from(new Set(TERMS.map(t => t.category)))];

// "Try it" links: term -> [calculator tab, button text]
const TOOLS = {
  "SIP (Systematic Investment Plan)": ["sip", "Try the SIP calculator"],
  "Compound Interest": ["sip", "See compounding grow"],
  "Rule of 72": ["sip", "See doubling time"],
  "CAGR": ["sip", "Try the growth calculator"],
  "Mutual Fund": ["sip", "Try the SIP calculator"],
  "Index Fund": ["sip", "Try the SIP calculator"],
  "Retirement Corpus": ["sip", "Try the SIP calculator"],
  "Financial Goal": ["sip", "Plan a goal with the SIP calculator"],
  "Inflation": ["inflation", "See inflation eat your money"],
  "Real Return": ["inflation", "See real returns"],
  "Time Value of Money": ["inflation", "Try the inflation calculator"],
  "EMI (Equated Monthly Instalment)": ["emi", "Try the EMI calculator"],
  "Principal": ["emi", "See principal vs interest"],
  "Interest Rate": ["emi", "See what a rate change costs"],
  "Secured vs Unsecured Loan": ["emi", "Try the loan calculator"]
};

// "For you" lines built from the visitor's own numbers (kept only in their browser).
const PERSONAL = {
  "SIP (Systematic Investment Plan)": p =>
    `Investing ${Fin.inr(p.sip)} a month for ${p.years} years at ${Fin.trim(p.rate)}% a year grows to about ${Fin.short(Fin.sipFV(p.sip, p.years, p.rate))}. You would put in ${Fin.short(p.sip * 12 * p.years)}.`,
  "Compound Interest": p =>
    `${Fin.short(p.amount)} left alone for ${p.years} years at ${Fin.trim(p.rate)}% becomes about ${Fin.short(Fin.lumpFV(p.amount, p.years, p.rate))}, with no extra deposits.`,
  "Rule of 72": p =>
    `At ${Fin.trim(p.rate)}% a year, money doubles in about ${Fin.trim(72 / p.rate)} years.`,
  "Inflation": p =>
    `At ${Fin.trim(p.inflation)}% inflation, something that costs ${Fin.short(p.amount)} today will cost about ${Fin.short(p.amount * Math.pow(1 + p.inflation / 100, p.years))} in ${p.years} years.`,
  "Real Return": p =>
    `With ${Fin.trim(p.rate)}% returns and ${Fin.trim(p.inflation)}% inflation, your real return is about ${Fin.trim(((1 + p.rate / 100) / (1 + p.inflation / 100) - 1) * 100)}% a year.`,
  "Time Value of Money": p =>
    `${Fin.short(p.amount)} today is worth the same as about ${Fin.short(Fin.lumpFV(p.amount, p.years, p.rate))} in ${p.years} years if it earns ${Fin.trim(p.rate)}% a year.`,
  "EMI (Equated Monthly Instalment)": p =>
    `A ${Fin.short(p.loan)} loan at ${Fin.trim(p.loanRate)}% for ${p.loanYears} years has an EMI of about ${Fin.inr(Fin.emi(p.loan, p.loanRate, p.loanYears))}.`,
  "Principal": p =>
    `On a ${Fin.short(p.loan)} loan you repay the ${Fin.short(p.loan)} plus about ${Fin.short(Fin.emi(p.loan, p.loanRate, p.loanYears) * p.loanYears * 12 - p.loan)} in interest over ${p.loanYears} years.`,
  "Interest Rate": p =>
    `On a ${Fin.short(p.loan)} loan over ${p.loanYears} years, a 1% higher rate adds about ${Fin.inr(Fin.emi(p.loan, p.loanRate + 1, p.loanYears) - Fin.emi(p.loan, p.loanRate, p.loanYears))} to every EMI.`,
  "Retirement Corpus": p => {
    const fv = Fin.sipFV(p.sip, p.years, p.rate);
    return `${Fin.inr(p.sip)} a month for ${p.years} years could build about ${Fin.short(fv)}, which is worth about ${Fin.short(Fin.deflate(fv, p.years, p.inflation))} in today's money at ${Fin.trim(p.inflation)}% inflation.`;
  }
};

const listEl = document.getElementById("list");
const searchEl = document.getElementById("search");
const chipsEl = document.getElementById("chips");
const azEl = document.getElementById("az");
const countEl = document.getElementById("count");

let activeCategory = "All";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildChips() {
  CATEGORIES.forEach(cat => {
    const b = el("button", "chip", cat);
    b.type = "button";
    b.setAttribute("aria-pressed", cat === activeCategory ? "true" : "false");
    b.addEventListener("click", () => {
      activeCategory = cat;
      chipsEl.querySelectorAll(".chip").forEach(c =>
        c.setAttribute("aria-pressed", c.textContent === cat ? "true" : "false")
      );
      render();
    });
    chipsEl.appendChild(b);
  });
}

function matches(t, q) {
  if (activeCategory !== "All" && t.category !== activeCategory) return false;
  if (!q) return true;
  const hay = (t.term + " " + t.def + " " + t.example).toLowerCase();
  return hay.includes(q);
}

function render() {
  const profile = Fin.get();
  const q = searchEl.value.trim().toLowerCase();
  const items = TERMS
    .filter(t => matches(t, q))
    .sort((a, b) => a.term.localeCompare(b.term));

  listEl.textContent = "";
  azEl.textContent = "";
  countEl.textContent = items.length + (items.length === 1 ? " term" : " terms");

  if (!items.length) {
    listEl.appendChild(el("p", "empty", "No matching terms. Try a different word or category."));
    return;
  }

  const letters = [];
  let current = "";
  items.forEach(t => {
    const letter = t.term[0].toUpperCase();
    if (letter !== current) {
      current = letter;
      letters.push(letter);
      const h = el("h2", "letter", letter);
      h.id = "letter-" + letter;
      listEl.appendChild(h);
    }
    const card = el("div", "term");
    card.id = "term-" + Fin.slug(t.term);
    const h3 = el("h3", "", t.term);
    h3.appendChild(el("span", "tag", t.category));
    card.appendChild(h3);
    card.appendChild(el("p", "", t.def));
    card.appendChild(el("p", "example", "Example: " + t.example));
    if (profile.mine && PERSONAL[t.term]) {
      const lead = Fin.isSaved() ? "With your numbers: " : "With sample numbers (change them in My numbers above): ";
      card.appendChild(el("p", "mine-line", lead + PERSONAL[t.term](profile)));
    }
    if (TOOLS[t.term]) {
      const a = el("a", "try", TOOLS[t.term][1] + " \u2192");
      a.href = TOOLS[t.term][0] + ".html";
      card.appendChild(a);
    }
    listEl.appendChild(card);
  });

  letters.forEach(l => {
    const a = el("a", "", l);
    a.href = "#letter-" + l;
    azEl.appendChild(a);
  });
}

// "My numbers" panel: same private saved values as the calculators.
const mineFields = document.getElementById("mine-fields");
["sip", "years", "rate", "amount", "inflation", "loan", "loanRate", "loanYears"].forEach(k => mineFields.appendChild(Fin.field(k)));
const mineToggle = document.getElementById("mine-toggle");
mineToggle.setAttribute("data-key", "mine");
mineToggle.checked = Fin.get().mine;
mineToggle.addEventListener("change", () => Fin.set("mine", mineToggle.checked));
document.getElementById("mine-reset").addEventListener("click", () => Fin.reset());

function goToHash() {
  if (!location.hash.startsWith("#term-")) return;
  const target = document.getElementById(location.hash.slice(1));
  if (!target) return;
  target.scrollIntoView({ block: "start" });
  target.classList.add("flash");
  setTimeout(() => target.classList.remove("flash"), 2500);
}

buildChips();
searchEl.addEventListener("input", render);
Fin.onChange(render);
render();
goToHash();
window.addEventListener("hashchange", goToHash);
