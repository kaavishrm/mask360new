export default {
  slug: 'car-loan-calculator',
  title: 'Car Loan Calculator',
  h1: 'Car Loan Calculator: EMI from the on-road price, the down payment, the processing fee and the true cost of the loan',
  summary: 'Enter the on-road price, your down payment, the rate, the tenure and the processing fee, and see the EMI, the total interest, the effective rate once the fee is counted and a year-by-year schedule.',
  description: 'Free car loan EMI calculator for India. Loan amount from on-road price less down payment, monthly EMI by the standard formula, total interest, processing fee, the effective annual rate including the fee, and a year-by-year interest, principal and balance schedule for tenures of one to seven years.',
  category: 'loans',
  related: ['emi-calculator', 'emi-calculator-with-prepayment', 'loan-prepayment-vs-investment-calculator', 'home-loan-eligibility-calculator'],
  intro: 'A car loan quote is usually a rate and an EMI; the processing fee and the tenure decide what the car really costs. Enter the on-road price and what you will pay upfront, and the calculator works out the EMI, the interest over the term and the rate you are actually paying once the fee is in.',
  tool: `
<form id="f">
  <div class="grid">
    <label>On-road price (₹)<input type="number" name="price" value="1000000" min="0" step="10000"></label>
    <label>Down payment (₹)<input type="number" name="down" value="200000" min="0" step="10000"></label>
    <label>Interest rate (% per year, reducing balance)<input type="number" name="r" value="9" min="0.1" max="36" step="0.05"></label>
    <label>Tenure<select name="y"><option value="1">1 year</option><option value="2">2 years</option><option value="3">3 years</option><option value="4">4 years</option><option value="5" selected>5 years</option><option value="6">6 years</option><option value="7">7 years</option></select></label>
    <label>Processing fee (% of loan)<input type="number" name="fee" value="1" min="0" max="10" step="0.05"></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const emiOf = (P, m, n) => m === 0 ? P / n : P * m * Math.pow(1 + m, n) / (Math.pow(1 + m, n) - 1);
    H.bind('f', (f) => {
      const price = H.val(f, 'price'), down = Math.min(price, H.val(f, 'down')), r = H.val(f, 'r') / 100, n = H.val(f, 'y') * 12, feePct = H.val(f, 'fee') / 100;
      const P = price - down, m = r / 12, emi = emiOf(P, m, n), total = emi * n, interest = total - P, fee = P * feePct;
      // Effective annual rate: the monthly rate at which the EMIs discount to the loan net of the fee, found by bisection.
      let lo = 0, hi = 1; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; const pv = mid === 0 ? emi * n : emi * (1 - Math.pow(1 + mid, -n)) / mid; if (pv > P - fee) lo = mid; else hi = mid; }
      const eff = (Math.pow(1 + (lo + hi) / 2, 12) - 1) * 100;
      let bal = P, rows = '';
      for (let y = 1; y <= n / 12; y++) { let ip = 0, pp = 0; for (let k = 0; k < 12; k++) { const i = bal * m, p = emi - i; ip += i; pp += p; bal -= p; } rows += '<tr><td>Year ' + y + '</td><td>' + H.inr(ip) + '</td><td>' + H.inr(pp) + '</td><td>' + H.inr(Math.max(0, bal)) + '</td></tr>'; }
      document.getElementById('out').innerHTML = (P <= 0 ? '<p class="note">The down payment covers the price; there is nothing to borrow.</p>' :
        '<div class="big"><div class="stat best"><b>' + H.inr(emi) + '</b><span>EMI for ' + (n / 12) + ' year' + (n > 12 ? 's' : '') + ' on a loan of ' + H.inr(P) + '</span></div>' +
        '<div class="stat" id="int"><b>' + H.inr(interest) + '</b><span>Total interest over the term</span></div>' +
        '<div class="stat" id="fee"><b>' + H.inr(fee) + '</b><span>Processing fee at ' + (+(feePct * 100).toFixed(2)) + '% (GST on the fee extra)</span></div>' +
        '<div class="stat" id="eff"><b>' + eff.toFixed(2) + '%</b><span>Effective annual rate once the fee is counted</span></div></div>' +
        '<p class="note" id="cost">The car costs ' + H.inr(down + total + fee) + ' in all: ' + H.inr(down) + ' down, ' + H.inr(total) + ' in EMIs and ' + H.inr(fee) + ' in fee. Every ₹1,00,000 more down payment cuts the EMI by ' + H.inr(emiOf(100000, m, n)) + '.</p>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Interest paid</th><th>Principal repaid</th><th>Balance at year end</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="tiny">EMI = P × m × (1 + m)^n ÷ ((1 + m)^n − 1), with m the monthly rate and n the number of months, the reducing-balance formula every bank uses. The effective rate solves for the rate at which the EMIs equal the loan net of the processing fee; it ignores GST on the fee, insurance bundled into the loan and any foreclosure charge. Dealer and bank figures can differ by rounding and by the day of disbursal.</p>');
    });
  },
  explainer: `
<h2>What drives a car loan EMI</h2>
<p>Three numbers set the instalment: the amount borrowed, the rate and the tenure. The amount is the on-road price (ex-showroom plus registration, road tax and insurance) less whatever you pay upfront, since lenders finance a share of the on-road or ex-showroom price and the rest is your down payment. The rate quoted for car loans is a reducing-balance rate: interest each month is charged on the outstanding principal, so the early EMIs are mostly interest and the later ones mostly principal, as the schedule on this page shows.</p>
<span class="formula">EMI = P × m × (1 + m)^n ÷ ((1 + m)^n − 1); for ₹8,00,000 at 9% over 60 months, m = 0.0075, n = 60, EMI = ₹16,607</span>
<h3>Why the tenure matters more than it looks</h3>
<p>Stretching the same ₹8 lakh at 9 percent from five years to seven cuts the EMI from ₹16,607 to ₹12,871 but raises the total interest from about ₹1.96 lakh to ₹2.81 lakh. A car also loses value faster than most loans are repaid, so a long tenure can leave you owing more than the car is worth for the first few years; a shorter tenure or a larger down payment avoids that.</p>
<h3>The fee and the real rate</h3>
<p>A processing fee is paid once, upfront or deducted from the disbursal, so it raises the cost of the loan without appearing in the EMI. The effective rate on this page is the rate at which the EMIs you will pay equal the money you actually received, the loan less the fee; a 1 percent fee on a five-year loan takes a 9 percent rate to about 9.85 percent. Compare offers on that figure rather than on the headline rate, and ask whether the fee carries GST and whether there is a foreclosure or part-prepayment charge.</p>
<h3>Flat rate quotes</h3>
<p>Some dealers quote a flat rate, where interest is charged on the full original amount for the whole term. A flat rate of 5 percent on a five-year loan costs about the same as a reducing-balance rate of 9 percent, so always convert a flat quote before comparing; this calculator uses reducing-balance rates only.</p>
<h3>What this does not do</h3>
<p>It does not model part-prepayments (see the <a href="/emi-calculator-with-prepayment/">EMI calculator with prepayment</a>), does not include insurance or extended warranty bundled into the loan, and does not check eligibility, which depends on income and the lender’s share of the price. The <a href="/emi-calculator/">EMI calculator</a> covers any loan without the price and fee inputs.</p>`,
  faq: [
    { q: 'How much down payment should I make?', a: '<p>As much as leaves your emergency fund intact. Each extra ₹1 lakh down at 9 percent over five years cuts the EMI by about ₹2,076 and saves about ₹24,500 of interest.</p>' },
    { q: 'Is a longer tenure cheaper?', a: '<p>Only month to month. The total interest rises with every extra year, and the car depreciates while you still owe most of the loan.</p>' },
    { q: 'What does the processing fee do to the rate?', a: '<p>It is a one-time cost on top of the interest. On a five-year loan a 1 percent fee takes a 9 percent rate to about 9.85 percent effective; the page shows the exact figure for your inputs.</p>' },
    { q: 'Is car loan interest tax deductible?', a: '<p>Not for a salaried person using the car privately. A business or professional that uses the car for work can claim the interest and depreciation as expenses.</p>' },
  ],
};
