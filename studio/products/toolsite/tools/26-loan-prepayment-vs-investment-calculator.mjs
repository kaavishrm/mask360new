export default {
  slug: 'loan-prepayment-vs-investment-calculator',
  title: 'Loan Prepayment vs Investment Calculator',
  h1: 'Loan Prepayment vs Investment Calculator: prepay the home loan or invest the lump sum?',
  summary: 'Interest saved and tenure cut by a prepayment, against what the same money grows to if invested, with the break-even return.',
  description: 'Free calculator to compare prepaying a home loan with investing the same lump sum in India. Shows the interest saved and months cut when you prepay and keep the EMI, the lower EMI if you keep the tenure instead, the wealth each route leaves at the end of the original tenure, and the investment return at which the two break even.',
  category: 'loans',
  related: ['emi-calculator', 'home-loan-eligibility-calculator', 'sip-calculator', 'fd-calculator'],
  intro: 'You have a lump sum and a loan. Enter the outstanding balance, the rate, the months left, the amount, and the return you expect from investing instead. The calculator compares the two routes on the same footing and tells you the return at which they tie.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Outstanding loan (₹)<input type="number" name="p" value="3000000" min="0" step="10000"></label>
    <label>Interest rate (% per year)<input type="number" name="r" value="8.5" min="0" step="0.05"></label>
    <label>Months left<input type="number" name="n" value="180" min="1" max="480" step="1"></label>
    <label>Lump sum available (₹)<input type="number" name="l" value="500000" min="0" step="10000"></label>
    <label>Expected return if invested (% per year) <span class="hint">After tax, to be fair to the loan</span><input type="number" name="ri" value="12" min="0" max="40" step="0.5"></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const P = H.val(f, 'p'), R = H.val(f, 'r') / 1200, n = Math.round(H.val(f, 'n')), L = Math.min(H.val(f, 'l'), P), ri = H.val(f, 'ri') / 100;
      const out = document.getElementById('out');
      if (!P || !n || !L) { out.innerHTML = '<p class="note">Enter the loan, the months left and the lump sum.</p>'; return; }
      const emi = R ? P * R * Math.pow(1 + R, n) / (Math.pow(1 + R, n) - 1) : P / n;
      const interest0 = emi * n - P;
      // Route A: prepay and keep the EMI. Run the schedule until the balance is cleared.
      let bal = P - L, months = 0, interestA = 0;
      while (bal > 1e-6 && months < 2000) { const it = bal * R; const pay = Math.min(emi, bal + it); bal = bal + it - pay; interestA += it; months++; }
      const cut = n - months, saved = interest0 - interestA;
      // Route A2: prepay and keep the tenure, lower EMI.
      const emi2 = R ? (P - L) * R * Math.pow(1 + R, n) / (Math.pow(1 + R, n) - 1) : (P - L) / n;
      const saved2 = interest0 - (emi2 * n - (P - L));
      // Wealth at the end of the original tenure. A: once the loan is cleared, invest the freed EMI each month. B: invest the lump sum for the whole period.
      const wealthA = (rate) => { const m = rate / 12; let fv = 0; for (let k = 0; k < cut; k++) fv = (fv + emi) * (1 + m); return fv; };
      const wealthB = (rate) => L * Math.pow(1 + rate / 12, n);
      const wA = wealthA(ri), wB = wealthB(ri);
      let lo = 0, hi = 0.5; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (wealthB(mid) > wealthA(mid)) hi = mid; else lo = mid; }
      const be = lo;
      const better = wB > wA ? 'invest' : 'prepay';
      out.innerHTML = '<div class="big"><div class="stat' + (better === 'prepay' ? ' best' : '') + '" id="wa"><b>' + H.inr(wA) + '</b><span>Prepay now, keep the EMI, then invest the freed EMI for the last ' + cut + ' months at ' + (ri * 100) + '%</span></div>' +
        '<div class="stat' + (better === 'invest' ? ' best' : '') + '" id="wb"><b>' + H.inr(wB) + '</b><span>Invest the ' + H.inr(L) + ' for all ' + n + ' months at ' + (ri * 100) + '% and keep paying the loan</span></div>' +
        '<div class="stat" id="be"><b>' + (be * 100).toFixed(2) + '%</b><span>Break-even return: above this, investing wins; below it, prepaying wins</span></div></div>' +
        '<p class="note"><strong>' + (better === 'invest' ? 'At ' + (ri * 100) + '% investing leaves you ' + H.inr(wB - wA) + ' better off after ' + n + ' months.' : 'At ' + (ri * 100) + '% prepaying leaves you ' + H.inr(wA - wB) + ' better off after ' + n + ' months.') + '</strong> The break-even is close to the loan rate because a prepayment is a risk-free return equal to the interest it stops.</p>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Route</th><th>EMI</th><th>Months to clear</th><th>Interest over the loan</th><th>Interest saved</th></tr></thead><tbody>' +
        '<tr><td>No prepayment</td><td>' + H.inr(emi) + '</td><td>' + n + '</td><td>' + H.inr(interest0) + '</td><td>0</td></tr>' +
        '<tr><td>Prepay ' + H.inr(L) + ', keep EMI</td><td>' + H.inr(emi) + '</td><td>' + months + '</td><td>' + H.inr(interestA) + '</td><td>' + H.inr(saved) + '</td></tr>' +
        '<tr><td>Prepay ' + H.inr(L) + ', keep tenure</td><td>' + H.inr(emi2) + '</td><td>' + n + '</td><td>' + H.inr(emi2 * n - (P - L)) + '</td><td>' + H.inr(saved2) + '</td></tr></tbody></table></div>' +
        '<p class="note">Keeping the EMI and cutting the tenure saves the most interest; keeping the tenure and cutting the EMI frees cash each month instead. Taxes are left out: interest on a home loan can earn a deduction in the old regime, and investment gains are taxed, both of which narrow or widen the gap. Enter the investment return after tax to be fair to the loan.</p>';
    });
  },
  explainer: `
<h2>The comparison that is actually fair</h2>
<p>The usual framing, interest saved against investment gains, compares two numbers that are not on the same footing: one is spread over the life of the loan and the other compounds to a single date. This calculator puts both routes on the same date, the end of the original tenure, and asks how much money you have then. If you prepay and keep the EMI, the loan ends early; from that month the EMI is yours to invest, and what those investments are worth at the original end date is the prepayment route’s wealth. If you invest the lump sum instead and keep paying the loan to the end, its value at that date is the investment route’s wealth. The same return is used for both, so the comparison isolates the one thing that differs: whether the lump sum works against the loan rate or in the market.</p>
<span class="formula">Prepay route = freed EMIs invested from the month the loan clears to the original end date
Invest route = lump sum compounded for the whole remaining tenure
Break-even = the return at which the two are equal, close to the loan rate</span>
<h3>Why the break-even sits near the loan rate</h3>
<p>Prepaying a loan is an investment with a guaranteed return equal to the loan’s interest rate: every rupee you pay off stops costing that rate. So the invested lump sum has to beat the loan rate to win, and the calculator’s break-even confirms it, landing within a fraction of a point of the rate you enter (the small gap comes from the last partial EMI). A home loan at 8.5% against an equity fund expected to make 12% looks like an easy call for investing, and on average it is, but the 12% is uncertain and the 8.5% is not. That is the real trade: a certain saving against an uncertain, higher return. People who dislike debt or who are close to retirement often choose the certain one and are not wrong to.</p>
<h3>Keep the EMI or keep the tenure</h3>
<p>After a prepayment the lender offers two ways to adjust. Keeping the EMI and shortening the tenure saves the most interest and is what the main comparison assumes. Keeping the tenure and lowering the EMI saves less but eases monthly cash flow, which can matter more than the total. The table shows both. Most lenders allow floating-rate home loans to be prepaid without a penalty for individual borrowers, but check the sanction letter, and prepay early in the tenure when the balance is large and most of each EMI is interest.</p>
<h3>Taxes and other things left out</h3>
<p>In the old regime up to ₹2 lakh a year of home loan interest on a self-occupied house is deductible, which lowers the effective loan rate for a borrower in the 30% bracket, and investment gains are taxed when realised, which lowers the effective return; both push the break-even around, and the cleanest way to handle them is to enter an after-tax return. The calculator also ignores the value of liquidity: money invested can be reached in an emergency, money prepaid cannot without a new loan. Keep an emergency fund before doing either.</p>`,
  faq: [
    { q: 'Should I prepay or invest?', a: '<p>If you can expect, after tax, a return above the loan rate and can live with the risk, investing wins on average; if you want certainty, prepaying wins by exactly the loan rate. The calculator shows the gap at your assumptions and the return at which it closes.</p>' },
    { q: 'Is there a penalty for prepaying?', a: '<p>Usually not on a floating-rate home loan taken by an individual. Fixed-rate loans and loans to companies can carry one. The sanction letter says.</p>' },
    { q: 'When in the tenure is prepaying worth most?', a: '<p>Early, when the balance is large and most of the EMI is interest. A prepayment in year two of a twenty-year loan removes far more interest than the same amount in year fifteen.</p>' },
    { q: 'What about a partial prepayment every year instead of a lump sum?', a: '<p>Run the calculator with each year’s amount against that year’s balance; the logic is the same. Many borrowers prepay one extra EMI a year, which on a 20-year loan cuts roughly three years off the tenure.</p>' },
  ],
};
