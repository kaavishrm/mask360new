export default {
  slug: 'compound-interest-calculator',
  title: 'Compound Interest Calculator',
  h1: 'Compound Interest Calculator: maturity amount with yearly, half-yearly, quarterly, monthly or daily compounding',
  summary: 'Enter the principal, the rate, the time and how often interest is compounded, and see the final amount, the interest, the effective annual rate, the year-by-year growth and the time the money takes to double.',
  description: 'Free compound interest calculator: A = P × (1 + r/n)^(n×t) with yearly, half-yearly, quarterly, monthly or daily compounding, the effective annual yield, a year-by-year table, the doubling time and the simple interest comparison.',
  category: 'investments',
  related: ['simple-interest-calculator', 'fd-calculator', 'sip-calculator', 'goal-planner-calculator'],
  intro: 'Compounding is interest earning interest. How often it happens changes the result: the same 8 percent gives more compounded monthly than yearly. Enter the numbers and the frequency, and see the amount, the true annual yield and how the balance grows year by year.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Principal (₹)<input type="number" name="p" value="100000" min="0" step="1000"></label>
    <label>Rate (% per year)<input type="number" name="r" value="8" min="0" max="100" step="0.05"></label>
    <label>Time (years)<input type="number" name="t" value="3" min="0" max="60" step="0.5"></label>
    <label>Compounded<select name="n"><option value="1">Yearly</option><option value="2">Half-yearly</option><option value="4" selected>Quarterly</option><option value="12">Monthly</option><option value="365">Daily</option></select></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const p = H.val(f, 'p'), r = H.val(f, 'r') / 100, t = H.val(f, 't'), n = H.val(f, 'n');
      const amt = p * Math.pow(1 + r / n, n * t), ci = amt - p, si = p * r * t, eff = (Math.pow(1 + r / n, n) - 1) * 100;
      const dbl = r > 0 ? Math.log(2) / (n * Math.log(1 + r / n)) : 0;
      let rows = ''; const yrs = Math.min(Math.ceil(t), 60);
      for (let k = 1; k <= yrs; k++) { const y = Math.min(k, t), a = p * Math.pow(1 + r / n, n * y), prev = p * Math.pow(1 + r / n, n * Math.min(k - 1, t)); rows += '<tr><td>Year ' + k + '</td><td>' + H.inr(a - prev) + '</td><td>' + H.inr(a - p) + '</td><td>' + H.inr(a) + '</td></tr>'; }
      const label = { 1: 'yearly', 2: 'half-yearly', 4: 'quarterly', 12: 'monthly', 365: 'daily' }[n];
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(amt) + '</b><span>Amount after ' + t + ' year' + (t === 1 ? '' : 's') + ' at ' + (+(r * 100).toFixed(2)) + '% compounded ' + label + '</span></div>' +
        '<div class="stat" id="ci"><b>' + H.inr(ci) + '</b><span>Compound interest earned; simple interest would be ' + H.inr(si) + '</span></div>' +
        '<div class="stat" id="eff"><b>' + eff.toFixed(2) + '%</b><span>Effective annual yield of ' + (+(r * 100).toFixed(2)) + '% compounded ' + label + '</span></div>' +
        '<div class="stat" id="dbl"><b>' + (dbl ? dbl.toFixed(1) + ' years' : 'Never') + '</b><span>Time to double at this rate' + (r > 0 ? ' (rule of 72: ' + (72 / (r * 100)).toFixed(1) + ')' : '') + '</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Interest in the year</th><th>Interest so far</th><th>Amount</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="tiny">A = P × (1 + r ÷ n)^(n × t), where n is the number of compounding periods a year. The effective annual yield is (1 + r ÷ n)^n − 1. Doubling time is ln 2 ÷ (n × ln(1 + r ÷ n)) years. Figures are rounded to the rupee for display; banks round at each crediting, which can differ by a rupee or two.</p>';
    });
  },
  explainer: `
<h2>How compounding works</h2>
<p>With compound interest each period’s interest is added to the principal, and the next period’s interest is worked out on the larger sum. The formula is A = P × (1 + r ÷ n)^(n × t): P the principal, r the annual rate as a decimal, n the number of times a year interest is compounded, t the years. On ₹1,00,000 at 8 percent for three years the amount is ₹1,25,971 compounded yearly, ₹1,26,824 quarterly and ₹1,27,024 monthly, against ₹1,24,000 at simple interest. The more often the compounding, the higher the result, but with diminishing steps: daily compounding adds only about ₹100 over monthly in that example.</p>
<span class="formula">A = P × (1 + r/n)^(n×t); effective annual yield = (1 + r/n)^n − 1; doubling time = ln 2 ÷ (n × ln(1 + r/n)) years</span>
<h3>The effective annual yield</h3>
<p>Because 8 percent compounded quarterly pays more than 8 percent compounded yearly, the honest way to compare two offers is the effective annual yield, which is what the rate would be if compounding happened once a year: 8.24 percent for quarterly, 8.30 percent for monthly. Bank fixed deposits in India compound quarterly, which is why an FD at 7 percent is advertised as yielding a little more; post office recurring deposits also compound quarterly, while PPF, NSC and Sukanya Samriddhi compound yearly.</p>
<h3>How long to double</h3>
<p>The rule of 72 says money doubles in roughly 72 divided by the rate in years: nine years at 8 percent. The exact figure from the formula is 9.0 years compounded yearly and slightly less with more frequent compounding. The same arithmetic is why the Kisan Vikas Patra at 7.5 percent is notified to double in 115 months.</p>
<h3>Growth is back-loaded</h3>
<p>The year-by-year table shows the feature people underestimate: the interest earned in the last year of a long deposit is far larger than in the first, because it is earned on everything accumulated so far. Over twenty years at 8 percent the first year earns ₹8,000 on ₹1,00,000 and the twentieth earns about ₹34,500. That is the whole case for starting early, and it is the engine behind the <a href="/sip-calculator/">SIP</a> and <a href="/goal-planner-calculator/">goal planner</a> figures.</p>
<h3>What this does not do</h3>
<p>It takes a single deposit; for a stream of deposits use the <a href="/sip-calculator/">SIP calculator</a> or the <a href="/post-office-rd-calculator/">RD calculator</a>. It ignores tax on the interest and the rounding banks apply at each crediting, and it assumes the rate stays fixed for the whole term.</p>`,
  faq: [
    { q: 'Is quarterly or monthly compounding better?', a: '<p>Monthly, by a little. At 8 percent the effective yield is 8.24 percent quarterly and 8.30 percent monthly. Over a long term the difference adds up, but the rate itself matters far more.</p>' },
    { q: 'How do banks compound FD interest?', a: '<p>Quarterly, in India. A cumulative FD at 7 percent therefore yields about 7.19 percent a year.</p>' },
    { q: 'What is the rule of 72?', a: '<p>A shortcut: divide 72 by the annual rate to get the doubling time in years. It is accurate within a few months for rates between about 4 and 12 percent.</p>' },
    { q: 'Does the calculator work for inflation?', a: '<p>Yes, the arithmetic is the same: enter the inflation rate and the amount shows what a price grows to. The <a href="/inflation-calculator/">inflation calculator</a> does this with purchasing power in both directions.</p>' },
  ],
};
