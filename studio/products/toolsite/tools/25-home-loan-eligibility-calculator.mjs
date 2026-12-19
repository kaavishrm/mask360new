export default {
  slug: 'home-loan-eligibility-calculator',
  title: 'Home Loan Eligibility Calculator',
  h1: 'Home Loan Eligibility Calculator: how much a bank will lend on your income, and the RBI loan-to-value cap',
  summary: 'Income, existing EMIs, the share of income a lender allows, rate and tenure: the loan you qualify for, by tenure, with the LTV limit on the property.',
  description: 'Free home loan eligibility calculator for India. Enter your net monthly income, a co-applicant’s income, existing EMIs, the lender’s EMI-to-income limit, interest rate, tenure and age, and see the EMI you can carry and the loan it supports for each tenure, capped by the RBI loan-to-value limits when you enter the property price.',
  category: 'loans',
  related: ['emi-calculator', 'loan-prepayment-vs-investment-calculator', 'in-hand-salary-calculator', 'capital-gains-calculator-property'],
  intro: 'Lenders size a home loan from two limits: the EMI your income can carry, and the share of the property price they may finance. Enter your figures and the calculator shows both, for the tenure you want and the alternatives.',
  tool: `
<form id="f">
  <fieldset><legend>Income</legend><div class="grid">
    <label>Your net monthly income (₹) <span class="hint">Take-home, after tax and PF</span><input type="number" name="inc" value="100000" min="0" step="1000"></label>
    <label>Co-applicant’s net monthly income (₹)<input type="number" name="co" value="0" min="0" step="1000"></label>
    <label>Existing EMIs per month (₹) <span class="hint">Car, personal, education loans, card EMIs</span><input type="number" name="emis" value="10000" min="0" step="500"></label>
    <label>Share of income a lender allows for EMIs (%) <span class="hint">Usually 40% to 60%; higher for higher incomes</span><input type="number" name="foir" value="50" min="10" max="90" step="5"></label>
  </div></fieldset>
  <fieldset><legend>Loan</legend><div class="grid">
    <label>Interest rate (% per year)<input type="number" name="r" value="8.5" min="0" step="0.05"></label>
    <label>Tenure wanted (years)<input type="number" name="n" value="20" min="1" max="30" step="1"></label>
    <label>Age of the older applicant<input type="number" name="age" value="30" min="18" max="70" step="1"></label>
    <label>Age by which the loan must end <span class="hint">Lenders use retirement age, often 60 to 65</span><input type="number" name="maxage" value="60" min="40" max="80" step="1"></label>
    <label>Property price (₹) <span class="hint">Optional, for the loan-to-value cap</span><input type="number" name="price" value="0" min="0" step="100000"></label>
  </div></fieldset>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const pv = (emi, R, n) => (R ? emi * (1 - Math.pow(1 + R, -n)) / R : emi * n);
    // RBI loan-to-value limits for individual housing loans, by loan size (Commercial Banks, Credit Facilities Directions 2025, updated 1 Oct 2026).
    function ltvCap(price) {
      const c = [];
      if (price * 0.90 <= 3000000) c.push(price * 0.90);
      if (price * 0.80 <= 7500000) c.push(price * 0.80);
      c.push(price * 0.75);
      return Math.max.apply(null, c);
    }
    H.bind('f', (f) => {
      const inc = H.val(f, 'inc') + H.val(f, 'co'), emis = H.val(f, 'emis'), foir = H.val(f, 'foir') / 100, R = H.val(f, 'r') / 1200;
      const want = Math.round(H.val(f, 'n')), age = H.val(f, 'age'), maxage = H.val(f, 'maxage'), price = H.val(f, 'price');
      const out = document.getElementById('out');
      if (!inc) { out.innerHTML = '<p class="note">Enter your net monthly income.</p>'; return; }
      const maxYears = Math.max(1, Math.min(30, maxage - age));
      const years = Math.min(want, maxYears);
      const emi = Math.max(0, inc * foir - emis);
      const loan = pv(emi, R, years * 12);
      const cap = price ? ltvCap(price) : null;
      const final = cap !== null ? Math.min(loan, cap) : loan;
      let rows = '';
      for (const y of [10, 15, 20, 25, 30]) { if (y > maxYears && y !== years) continue; const L = pv(emi, R, y * 12); rows += '<tr' + (y === years ? ' class="hl"' : '') + '><td>' + y + ' years' + (y === years ? ' (chosen)' : '') + '</td><td>' + H.inr(emi) + '</td><td>' + H.inr(L) + '</td><td>' + H.inr(emi * y * 12 - L) + '</td></tr>'; }
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(final) + '</b><span>Loan you qualify for' + (cap !== null && cap < loan ? ', limited by the loan-to-value cap' : '') + '</span></div>' +
        '<div class="stat"><b>' + H.inr(emi) + '</b><span>EMI your income can carry (' + (foir * 100) + '% of ' + H.inr(inc) + (emis ? ' less ' + H.inr(emis) + ' of existing EMIs' : '') + ')</span></div>' +
        '<div class="stat"><b>' + years + ' years</b><span>Tenure used' + (years < want ? ' (cut from ' + want + ' so the loan ends by age ' + maxage + ')' : '') + '</span></div>' +
        (cap !== null ? '<div class="stat"><b>' + H.inr(cap) + '</b><span>Most a bank may lend on a ' + H.inr(price) + ' property (RBI loan-to-value limit)</span></div>' : '') + '</div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Tenure</th><th>EMI</th><th>Loan at ' + (R * 1200).toFixed(2) + '%</th><th>Total interest</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">' + (cap !== null ? 'You would need at least ' + H.inr(price - cap) + ' of your own money plus stamp duty and registration, which the RBI does not let banks finance (except on houses costing up to ₹10 lakh). ' : 'Enter the property price to see the loan-to-value cap. ') + 'Lenders differ on the income share they allow, add a margin on the rate, count only part of variable pay, and may use gross rather than net income; treat this as the range to expect, not an offer.</p>';
    });
  },
  explainer: `
<h2>How lenders decide the amount</h2>
<p>Two limits apply to every home loan and the lower one wins. The first is affordability: a lender will let your total EMIs, old and new, take only a fixed share of your monthly income, commonly 40% to 60% depending on the lender and your income band. Subtract the EMIs you already pay from that share and what is left is the EMI the new loan can carry; turn it into a loan with the EMI formula run backwards at the lender’s rate and the tenure you qualify for, and you have the income-based eligibility. The second limit is the value of the property. The Reserve Bank’s directions for banks, in the version updated on 1 October 2026, let a bank finance up to 90% of the cost for a loan up to ₹30 lakh (the slice above 80% carries a higher risk weight for the bank), up to 80% for a loan above ₹30 lakh and up to ₹75 lakh, and up to 75% above ₹75 lakh, and bar it from counting stamp duty, registration and documentation charges in the cost unless the house costs ₹10 lakh or less. Housing finance companies follow similar limits under their own regulator. The calculator applies both limits and shows which one binds.</p>
<span class="formula">EMI you can carry = (net income × allowed share) minus existing EMIs
Loan = EMI × [1 minus (1 + monthly rate)^(minus months)] ÷ monthly rate
Loan-to-value cap = property price × 90%, 80% or 75% by loan size</span>
<h3>Tenure and age</h3>
<p>A longer tenure raises the loan the same EMI supports, which is why thirty-year loans exist, but lenders insist the loan end by retirement, usually 60 for the salaried and 65 to 70 for the self-employed, so a 45-year-old asking for 25 years is offered 15. The calculator cuts the tenure to fit the age you enter and shows the effect in the table. The table also shows the price of the extra years: moving from 15 to 30 years at 8.5% raises the loan by about 28% and the total interest by well over double.</p>
<h3>What lenders adjust</h3>
<p>Net income here means take-home pay; some lenders start from gross and some apply a lower share to the top of a high income. Variable pay, bonuses and rental income are usually counted in part. A co-applicant’s income is added in full if the co-applicant is a co-owner, which also lets both claim the interest deduction. The rate used for eligibility is often a little above the advertised rate. Credit score affects the rate rather than the share of income, except at the bottom of the scale where it affects whether the loan is offered at all.</p>
<h3>Before you borrow the maximum</h3>
<p>Eligibility is what a lender will allow, not what is wise. An EMI at 50% of take-home leaves little for the rest of life, and a floating rate that rises two points adds roughly 14% to the EMI of a 20-year loan. Many planners suggest keeping all EMIs under 35% to 40% of take-home and testing the EMI at a rate two points higher. The EMI calculator on this site shows the schedule for any loan you are considering, and the prepayment calculator shows what paying down early is worth.</p>`,
  faq: [
    { q: 'Does my spouse’s income count?', a: '<p>Yes, if they join as a co-applicant; most lenders then want them as co-owner too. Their income is added to yours before the income share is applied, and their existing EMIs are subtracted as well.</p>' },
    { q: 'Why is the loan less than the price minus my down payment?', a: '<p>Because the lender applies two caps. If your income supports ₹60 lakh but the RBI limit on a ₹70 lakh flat is ₹56 lakh, the loan is ₹56 lakh and you need ₹14 lakh plus stamp duty and registration, which cannot be financed.</p>' },
    { q: 'Can I increase eligibility?', a: '<p>Close small loans and card EMIs first, since each rupee of existing EMI removes a rupee of capacity. Add a co-applicant. Choose a longer tenure if your age allows. A lower rate from a different lender raises the loan the same EMI supports.</p>' },
    { q: 'Is the 50% share a rule?', a: '<p>No. It is a common lender policy, not a regulation, and varies from about 40% to 60%. The RBI limits are on the loan-to-value ratio, not on the EMI share. Ask the lender for its figure and enter it.</p>' },
  ],
};
