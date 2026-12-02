// Finance glossary data. Add new terms to this array; the page sorts and groups them automatically.
const TERMS = [
  // Investing
  { term: "Asset", category: "Investing", def: "Anything you own that has value, such as cash, property, shares or a business.", example: "A flat, a savings account and a mutual fund are all assets." },
  { term: "Bond", category: "Investing", def: "A loan you give to a government or company. They pay you interest and return your money on a set date.", example: "You buy a 5-year bond that pays 7% a year and get your principal back after 5 years." },
  { term: "Stock (Share)", category: "Investing", def: "A small piece of ownership in a company. Its price moves with how the market values the business.", example: "Owning 10 shares of a company makes you a part-owner of it." },
  { term: "Mutual Fund", category: "Investing", def: "A pool of money from many investors, managed by a professional who buys a mix of stocks, bonds or other assets.", example: "An equity mutual fund might hold 40 different company shares." },
  { term: "ETF (Exchange-Traded Fund)", category: "Investing", def: "A basket of investments that trades on a stock exchange like a single share, often tracking an index.", example: "An index ETF follows a market index, so you own a slice of all its companies." },
  { term: "Index Fund", category: "Investing", def: "A fund that copies a market index instead of trying to beat it. Fees are usually low.", example: "A fund that mirrors a large-company index holds the same companies in the same weights." },
  { term: "SIP (Systematic Investment Plan)", category: "Investing", def: "Investing a fixed amount at regular intervals, usually monthly, into a fund.", example: "Investing 5,000 on the 5th of every month is a SIP." },
  { term: "Dividend", category: "Investing", def: "A share of a company's profit paid out to its shareholders.", example: "A company pays 2 per share as a dividend; owning 100 shares earns you 200." },
  { term: "Portfolio", category: "Investing", def: "The full collection of investments that you hold.", example: "Your portfolio might include stocks, a bond fund and some gold." },
  { term: "Diversification", category: "Investing", def: "Spreading money across different investments so one bad result does not hurt you too much.", example: "Holding stocks, bonds and gold rather than only one company's shares." },
  { term: "Asset Allocation", category: "Investing", def: "How you split your money between types of assets, such as stocks, bonds and cash.", example: "A 60/40 allocation means 60% in stocks and 40% in bonds." },
  { term: "Bull Market", category: "Investing", def: "A period when market prices are rising or expected to rise.", example: "Markets climbing steadily for two years would be called a bull market." },
  { term: "Bear Market", category: "Investing", def: "A period when market prices fall sharply, commonly by 20% or more from a recent high.", example: "A drop of 25% over several months is a bear market." },
  { term: "Volatility", category: "Investing", def: "How much and how quickly an investment's price moves up and down.", example: "A stock that swings 5% in a day is more volatile than a bond fund." },
  { term: "Liquidity", category: "Investing", def: "How quickly you can turn an asset into cash without losing much value.", example: "Savings are very liquid; a house takes months to sell." },
  { term: "Rebalancing", category: "Investing", def: "Adjusting your portfolio back to its target mix after market moves change the proportions.", example: "If stocks grow from 60% to 70% of your portfolio, you sell some to return to 60%." },
  { term: "NAV (Net Asset Value)", category: "Investing", def: "The price of one unit of a mutual fund, calculated from the value of its holdings.", example: "If a fund's holdings minus costs equal 1,000,000 across 50,000 units, NAV is 20." },

  // Returns & Growth
  { term: "Compound Interest", category: "Returns & Growth", def: "Interest earned on both your original money and the interest it has already earned.", example: "100 at 10% becomes 110 after a year, then 121 after two, because the second year's interest includes the first." },
  { term: "Simple Interest", category: "Returns & Growth", def: "Interest calculated only on the original amount, not on interest already earned.", example: "100 at 10% simple interest earns 10 every year." },
  { term: "CAGR", category: "Returns & Growth", def: "Compound Annual Growth Rate: the steady yearly rate that would take an investment from its start value to its end value.", example: "Growing from 100 to 200 in 5 years is about 14.9% a year." },
  { term: "ROI (Return on Investment)", category: "Returns & Growth", def: "The profit or loss on an investment shown as a percentage of the amount invested.", example: "Investing 1,000 and ending with 1,200 is a 20% ROI." },
  { term: "Inflation", category: "Returns & Growth", def: "The general rise in prices over time, which reduces what each unit of money can buy.", example: "If inflation is 6%, something costing 100 today costs about 106 next year." },
  { term: "Real Return", category: "Returns & Growth", def: "Your investment return after subtracting inflation. It shows how much your buying power actually grew.", example: "A 9% return with 6% inflation is roughly a 3% real return." },
  { term: "Yield", category: "Returns & Growth", def: "The income an investment produces each year, shown as a percentage of its price.", example: "A bond priced at 100 paying 7 a year has a 7% yield." },
  { term: "Time Value of Money", category: "Returns & Growth", def: "The idea that money you have now is worth more than the same amount later, because it can earn returns.", example: "Receiving 1,000 today is better than 1,000 in a year, since you could invest it." },
  { term: "Rule of 72", category: "Returns & Growth", def: "A quick estimate of how many years it takes to double money: divide 72 by the annual return percentage.", example: "At 8% a year, money doubles in about 72 / 8 = 9 years." },

  // Banking & Credit
  { term: "Interest Rate", category: "Banking & Credit", def: "The cost of borrowing money, or the reward for saving it, shown as a percentage per year.", example: "A savings account paying 4% rewards you; a loan at 10% costs you." },
  { term: "EMI (Equated Monthly Instalment)", category: "Banking & Credit", def: "A fixed monthly payment that covers both interest and part of the loan principal until the loan is cleared.", example: "A home loan with a 30,000 EMI is paid with the same amount every month." },
  { term: "Principal", category: "Banking & Credit", def: "The original amount borrowed or invested, before interest.", example: "If you borrow 500,000, the principal is 500,000." },
  { term: "Credit Score", category: "Banking & Credit", def: "A number that summarises how reliably you have repaid borrowed money. Lenders use it to decide whether to lend to you and at what rate.", example: "A higher score usually means easier approval and lower interest rates." },
  { term: "Collateral", category: "Banking & Credit", def: "An asset you pledge to a lender that they can take if you fail to repay.", example: "In a home loan, the house is the collateral." },
  { term: "Secured vs Unsecured Loan", category: "Banking & Credit", def: "A secured loan is backed by collateral. An unsecured loan is not, so it usually carries a higher interest rate.", example: "A car loan is secured by the car; a personal loan is usually unsecured." },
  { term: "Fixed Deposit (FD)", category: "Banking & Credit", def: "A deposit locked with a bank for a fixed period at a fixed interest rate.", example: "Locking 100,000 for 2 years at 7% in an FD." },
  { term: "Overdraft", category: "Banking & Credit", def: "Spending more than your account holds, which the bank covers for a fee or interest.", example: "Your balance is 500 and you pay 700; you are overdrawn by 200." },
  { term: "Emergency Fund", category: "Banking & Credit", def: "Money set aside for unexpected costs such as medical bills or job loss. It is often kept to cover several months of expenses.", example: "Keeping 6 months of living costs in an easy-access savings account." },

  // Personal Finance
  { term: "Budget", category: "Personal Finance", def: "A plan for how you will spend and save your income over a period.", example: "Planning to spend 50% on needs, 30% on wants and save 20%." },
  { term: "Net Worth", category: "Personal Finance", def: "What you own minus what you owe. It is a snapshot of your overall financial position.", example: "Assets of 1,000,000 and debts of 300,000 give a net worth of 700,000." },
  { term: "Cash Flow", category: "Personal Finance", def: "The money moving in and out of your accounts over a period.", example: "Positive cash flow means you earn more than you spend." },
  { term: "Gross vs Net Income", category: "Personal Finance", def: "Gross income is what you earn before taxes and deductions. Net income is what you take home after them.", example: "A 100,000 salary might leave 85,000 after tax and deductions." },
  { term: "Retirement Corpus", category: "Personal Finance", def: "The total savings you build to support your living costs after you stop working.", example: "Aiming for a corpus large enough to fund 30 years of retirement spending." },
  { term: "Financial Goal", category: "Personal Finance", def: "A specific money target with an amount and a date.", example: "Saving 500,000 for a house deposit in 4 years." },
  { term: "Insurance Premium", category: "Personal Finance", def: "The regular payment you make to keep an insurance policy active.", example: "Paying 12,000 a year for a health policy." },

  // Tax
  { term: "Tax Deduction", category: "Tax", def: "An amount you can subtract from your income before tax is calculated, which lowers your taxable income.", example: "If you earn 800,000 and claim a 150,000 deduction, you are taxed on 650,000." },
  { term: "Tax Bracket / Slab", category: "Tax", def: "A range of income taxed at a particular rate. Higher portions of income can fall into higher rates.", example: "The first part of your income may be taxed at 5% and the next part at 10%." },
  { term: "Capital Gains", category: "Tax", def: "The profit you make when you sell an asset for more than you paid. It may be taxed, with rates depending on how long you held it.", example: "Buying shares at 100 and selling at 150 gives a gain of 50 per share." },
  { term: "TDS (Tax Deducted at Source)", category: "Tax", def: "Tax taken out by the payer before you receive the money, such as an employer or a bank.", example: "Your employer deducts tax from your salary each month and pays it to the government." }
];

const CATEGORIES = ["All", ...Array.from(new Set(TERMS.map(t => t.category)))];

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
    const h3 = el("h3", "", t.term);
    h3.appendChild(el("span", "tag", t.category));
    card.appendChild(h3);
    card.appendChild(el("p", "", t.def));
    card.appendChild(el("p", "example", "Example: " + t.example));
    listEl.appendChild(card);
  });

  letters.forEach(l => {
    const a = el("a", "", l);
    a.href = "#letter-" + l;
    azEl.appendChild(a);
  });
}

buildChips();
searchEl.addEventListener("input", render);
render();
