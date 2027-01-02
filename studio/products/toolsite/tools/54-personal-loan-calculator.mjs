export default {
  slug: 'personal-loan-calculator',
  title: 'Personal Loan Calculator',
  h1: 'Personal Loan Calculator: EMI, the real rate behind a flat-rate quote, the processing fee and what foreclosing early saves',
  summary: 'Enter the amount, the rate as quoted (reducing or flat), the tenure and the fee, and see the EMI, the equivalent reducing-balance rate for a flat quote, the effective cost with the fee, and the balance, charge and interest saved if you foreclose.',
  description: 'Free personal loan EMI calculator for India. Monthly EMI by the reducing-balance formula, conversion of a flat rate quote to its true reducing rate, total interest, processing fee and the effective annual rate including it, a year-by-year schedule, and the outstanding balance, foreclosure charge and interest saved on closing the loan early.',
  category: 'loans',
  related: ['emi-calculator', 'car-loan-calculator', 'emi-calculator-with-prepayment', 'loan-prepayment-vs-investment-calculator'],
  intro: 'Personal loans carry the highest rates most people ever borrow at, and the quotes are the hardest to compare: a flat rate, a reducing rate, a fee and a foreclosure charge all hide in the same offer. Enter the terms as quoted and the calculator converts them to one number you can compare.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Loan amount (₹)<input type="number" name="p" value="500000" min="1000" step="1000"></label>
    <label>Rate quoted as<select name="kind"><option value="red">Reducing balance (what banks quote)</option><option value="flat">Flat rate (on the original amount, common with dealers and apps)</option></select></label>
    <label>Interest rate (% per year)<input type="number" name="r" value="14" min="0.1" max="60" step="0.05"></label>
    <label>Tenure (months)<input type="number" name="n" value="36" min="3" max="84" step="1"></label>
    <label>Processing fee (% of loan)<input type="number" name="fee" value="2" min="0" max="10" step="0.05"></label>
    <label>Foreclose after how many months? <span class="hint">0 for never</span><input type="number" name="fc" value="12" min="0" max="84" step="1"></label>
    <label>Foreclosure charge (% of outstanding)<input type="number" name="fcpct" value="4" min="0" max="10" step="0.5"></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const emiOf = (P, m, n) => m === 0 ? P / n : P * m * Math.pow(1 + m, n) / (Math.pow(1 + m, n) - 1);
    const solveMonthly = (P, e, n) => { let lo = 0, hi = 1; for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; const pv = mid === 0 ? e * n : e * (1 - Math.pow(1 + mid, -n)) / mid; if (pv > P) lo = mid; else hi = mid; } return (lo + hi) / 2; };
    H.bind('f', (f) => {
      const P = H.val(f, 'p'), flat = f.elements.kind.value === 'flat', q = H.val(f, 'r') / 100, n = Math.max(1, Math.round(H.val(f, 'n'))), feePct = H.val(f, 'fee') / 100, fc = Math.min(n - 1, Math.max(0, Math.round(H.val(f, 'fc')))), fcPct = H.val(f, 'fcpct') / 100;
      let emi, m, r;
      if (flat) { emi = (P + P * q * n / 12) / n; m = solveMonthly(P, emi, n); r = m * 12; } else { r = q; m = r / 12; emi = emiOf(P, m, n); }
      const total = emi * n, interest = total - P, fee = P * feePct;
      const eff = (Math.pow(1 + solveMonthly(P - fee, emi, n), 12) - 1) * 100;
      let bal = P, rows = '', fcBal = 0, fcPaid = 0;
      for (let k = 1; k <= n; k++) { const i = bal * m, pr = emi - i; bal -= pr; if (k === fc) { fcBal = bal; fcPaid = emi * k; } if (k % 12 === 0 || k === n) { const y = Math.ceil(k / 12); rows += '<tr><td>' + (k % 12 === 0 ? 'Year ' + y : 'Months ' + (12 * (y - 1) + 1) + ' to ' + k) + '</td><td>' + H.inr(Math.max(0, bal)) + '</td></tr>'; } }
      const fcCharge = fcBal * fcPct, saved = emi * (n - fc) - fcBal;
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(emi) + '</b><span>EMI for ' + n + ' months' + (flat ? ' at a ' + (+(q * 100).toFixed(2)) + '% flat rate' : '') + '</span></div>' +
        (flat ? '<div class="stat warn" id="equiv"><b>' + (r * 100).toFixed(2) + '%</b><span>The reducing-balance rate this flat quote really charges</span></div>' : '') +
        '<div class="stat" id="int"><b>' + H.inr(interest) + '</b><span>Total interest over the term</span></div>' +
        '<div class="stat" id="eff"><b>' + eff.toFixed(2) + '%</b><span>Effective annual rate with the ' + H.inr(fee) + ' processing fee counted</span></div>' +
        (fc ? '<div class="stat" id="fc"><b>' + H.inr(fcBal + fcCharge) + '</b><span>To close after ' + fc + ' months: ' + H.inr(fcBal) + ' outstanding plus ' + H.inr(fcCharge) + ' charge; saves ' + H.inr(saved - fcCharge) + ' net</span></div>' : '') + '</div>' +
        '<p class="note" id="cost">You repay ' + H.inr(total) + ' in EMIs on ' + H.inr(P - fee) + ' actually received. ' + (flat ? 'A flat rate charges interest on the full ' + H.inr(P) + ' for all ' + n + ' months even as you repay it, which is why ' + (+(q * 100).toFixed(2)) + '% flat costs the same as ' + (r * 100).toFixed(2) + '% on a reducing balance. ' : '') + (fc ? 'Closing after ' + fc + ' months means paying ' + H.inr(fcBal) + ' at once instead of ' + H.inr(emi * (n - fc)) + ' over the remaining ' + (n - fc) + ' EMIs; after the ' + H.inr(fcCharge) + ' charge you keep ' + H.inr(saved - fcCharge) + '.' : '') + '</p>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Period</th><th>Balance outstanding at the end</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="tiny">EMI = P × m × (1 + m)^n ÷ ((1 + m)^n − 1) on a reducing balance; a flat quote is converted by finding the reducing rate that gives the same EMI. The effective rate is the rate at which the EMIs discount to the loan net of the fee; GST on the fee, insurance sold with the loan and bounce charges are outside it. Lenders set their own foreclosure terms and lock-in periods; enter what your sanction letter says.</p>';
    });
  },
  explainer: `
<h2>Three numbers that are not the same</h2>
<p>A personal loan offer can carry three different rates. The reducing-balance rate is the honest one: interest each month is charged on what you still owe, and it is the rate the EMI formula uses. A flat rate charges interest on the original amount for the whole term, so it looks about half as large as the reducing rate that produces the same EMI; 8 percent flat over three years is 14.55 percent reducing. The effective rate adds the processing fee, which is money you pay but never receive, so a 14 percent loan with a 2 percent fee over three years costs 16.57 percent a year. Compare offers on the last figure.</p>
<span class="formula">EMI = P × m × (1 + m)^n ÷ ((1 + m)^n − 1); flat EMI = (P + P × flat rate × years) ÷ n; ₹5,00,000 at 14% for 36 months: ₹17,089 a month, ₹1,15,197 interest</span>
<h3>Reading a flat quote</h3>
<p>Dealers, consumer durable financiers and some apps quote flat because the number is small. Convert it before you sign: the calculator finds the reducing rate that gives the same instalment, and the gap widens with the tenure. The true cost of a flat loan is always close to double the quoted figure for terms of two to five years.</p>
<h3>Foreclosing</h3>
<p>Because interest is charged on the outstanding balance, the early EMIs are mostly interest and the balance falls slowly at first. Closing the loan after a year still saves most of the remaining interest, but the lender may charge a percentage of the outstanding and may not allow closure in the first few months at all. The calculator shows the balance at your chosen month, the charge at the rate you enter and the net saving; compare that saving with what the same money would earn elsewhere, which the <a href="/loan-prepayment-vs-investment-calculator/">prepayment versus investment calculator</a> does.</p>
<h3>What else is in the fine print</h3>
<p>Processing fees carry GST, which raises the effective rate a little further; insurance premiums added to the loan amount are borrowed at the same rate; and a bounced EMI costs a flat charge plus penal interest. None of these change the EMI, which is why the EMI alone is a poor guide to cost.</p>
<h3>What this does not do</h3>
<p>It does not model part-prepayments during the loan (see the <a href="/emi-calculator-with-prepayment/">EMI calculator with prepayment</a>), step-up EMIs, or moratorium periods, and it does not judge eligibility, which lenders decide on income, existing EMIs and credit score. The <a href="/car-loan-calculator/">car loan calculator</a> handles a purchase with a down payment.</p>`,
  faq: [
    { q: 'Why is my EMI higher than the rate suggests?', a: '<p>Check whether the rate is flat or reducing. A flat rate of 8 percent gives the same EMI as a reducing rate of about 14.5 percent over three years. Banks quote reducing rates; many dealers and apps quote flat.</p>' },
    { q: 'Is a lower EMI over a longer tenure cheaper?', a: '<p>No. The monthly outgo falls but the total interest rises with every extra month, and a personal loan rate makes the difference large.</p>' },
    { q: 'How much does a processing fee add?', a: '<p>Enough to matter. A 2 percent fee on a three-year loan at 14 percent raises the effective rate to about 16.6 percent; on a one-year loan the same fee adds far more, because it is spread over fewer months.</p>' },
    { q: 'Should I foreclose a personal loan?', a: '<p>Usually yes if you have the cash and the charge is modest, because few safe investments beat a personal loan rate. Check the lock-in period and the charge in your sanction letter first.</p>' },
  ],
};
