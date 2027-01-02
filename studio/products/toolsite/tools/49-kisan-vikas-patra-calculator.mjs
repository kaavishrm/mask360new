export default {
  slug: 'kisan-vikas-patra-calculator',
  title: 'Kisan Vikas Patra Calculator',
  h1: 'Kisan Vikas Patra Calculator: when your money doubles, the rate behind it and what an early exit pays',
  summary: 'Enter the amount and the rate and see the maturity date on which a Kisan Vikas Patra doubles, the compounding that produces it, the tax on the gain and what an exit after two and a half years pays.',
  description: 'Free Kisan Vikas Patra calculator under the Kisan Vikas Patra Scheme, 2019. Doubling period at 7.5% (115 months from 1 April 2023 to 31 December 2026), the implied annual compounding, maturity value, year-by-year accrual, the tax on the interest, and the exit rules: encashment at scheme table values after two and a half years, and before that only on death, forfeiture by a pledgee or a court order at Post Office savings account interest.',
  category: 'investments',
  related: ['nsc-calculator', 'fd-calculator', 'ppf-calculator', 'post-office-time-deposit-calculator'],
  intro: 'Kisan Vikas Patra is the simplest promise in the small savings family: the amount doubles on maturity. The Finance Ministry sets the rate each quarter and, with it, the number of months the doubling takes for new deposits. Enter the amount and the rate to see the date and the accrual behind it.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Amount invested (₹) <span class="hint">Minimum ₹1,000, then multiples of ₹100, no upper limit</span><input type="number" name="p" value="100000" min="1000" step="100"></label>
    <label>Interest rate (% per year) <span class="hint">7.5% for deposits from 1 April 2023 to 31 December 2026; fixed on the date of deposit</span><input type="number" name="r" value="7.5" min="0.1" step="0.1"></label>
    <label>Doubling period notified for that rate (months) <span class="hint">115 months at 7.5% per the National Savings Institute</span><input type="number" name="m" value="115" min="1" step="1"></label>
    <label>Date of deposit<input type="date" name="d"></label>
    <label>Your income tax slab<select name="slab"><option value="0">Nil</option><option value="5">5%</option><option value="10">10%</option><option value="15">15%</option><option value="20">20%</option><option value="30" selected>30%</option></select></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f0 = document.getElementById('f'); if (!f0.elements.d.value) f0.elements.d.value = H.today();
    H.bind('f', (f) => {
      const p = H.val(f, 'p'), r = H.val(f, 'r') / 100, m = Math.max(1, Math.round(H.val(f, 'm'))), slab = H.val(f, 'slab') / 100;
      const d = new Date(f.elements.d.value || H.today());
      const mat = new Date(d); mat.setMonth(mat.getMonth() + m);
      const implied = 12 * Math.log(2) / Math.log(1 + r);
      const yrs = Math.floor(m / 12), mos = m % 12;
      let bal = p, rows = '';
      for (let y = 1; y <= yrs; y++) { const i = bal * r; bal += i; rows += '<tr><td>End of year ' + y + '</td><td>' + H.inr(i) + '</td><td>' + H.inr(bal) + '</td></tr>'; }
      if (mos) { const i = bal * r * mos / 12; rows += '<tr><td>Final ' + mos + ' month' + (mos > 1 ? 's' : '') + ' (simple, to the maturity date)</td><td>' + H.inr(i) + '</td><td>' + H.inr(bal + i) + '</td></tr>'; }
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(2 * p) + '</b><span>Maturity value on ' + H.dmy(mat) + ' (' + yrs + ' years' + (mos ? ' ' + mos + ' months' : '') + ')</span></div>' +
        '<div class="stat" id="gain"><b>' + H.inr(p) + '</b><span>Interest, taxable as income from other sources; tax ' + H.inr(p * slab) + ' at your slab</span></div>' +
        '<div class="stat" id="implied"><b>' + implied.toFixed(1) + ' months</b><span>Doubling time implied by ' + (+(r * 100).toFixed(2)) + '% compounded yearly (the notified period is rounded to whole months)</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Period</th><th>Interest at ' + (+(r * 100).toFixed(2)) + '% compounded yearly</th><th>Balance</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">The accrual table is an illustration of the notified rate at yearly compounding; what you receive is exactly double on the maturity date, nothing in between. Within two and a half years the account can be closed only on the death of the holder, forfeiture by a pledgee who is a gazetted officer, or a court order, and pays the principal plus simple interest at the Post Office Savings Account rate for completed months. After two and a half years it can be encashed, at a table value per ₹1,000 fixed in the scheme for each half-year, below the full doubling. There is no TDS; declare the interest in your return.</p>' +
        '<p class="tiny">Source: Kisan Vikas Patra Scheme, 2019 (G.S.R. 920(E) of 12 December 2019), paragraphs 4, 5 and 6, read in the StaffNews reproduction on 13 December 2026; 7.5% rate, the 115-month maturity for 1 April 2023 to 31 December 2026 and the statement that the certificate can be encashed after two and a half years from the National Savings Institute (nsiindia.gov.in, read 13 December 2026); third-quarter rates kept unchanged by the Finance Ministry memorandum F. No. 1/4/2019-NS of 30 September 2026. The doubling period for a deposit is the one notified for the rate on the date of deposit (paragraph 5(2)).</p>';
    });
  },
  explainer: `
<h2>How Kisan Vikas Patra works</h2>
<p>The Kisan Vikas Patra Scheme, 2019 takes a deposit of ₹1,000 or more, in multiples of ₹100 with no ceiling, and repays exactly twice the amount on maturity. Paragraph 5 ties the maturity period to the rate of interest in force on the date the account is opened, so when the Finance Ministry changes the rate for a quarter it also changes the number of months new deposits take to double. For deposits from 1 April 2023 the rate is 7.5 percent and the period is 115 months, nine years and seven months, and the ministry’s order of 30 September 2026 kept those terms to 31 December 2026. A deposit already made keeps its own period whatever happens to later rates.</p>
<span class="formula">Maturity value = 2 × deposit on the notified date; implied doubling time = 12 × ln 2 ÷ ln(1 + rate) months, 115.0 at 7.5%</span>
<h3>Where the 115 months come from</h3>
<p>Compounded once a year at 7.5 percent, ₹1,000 passes ₹2,000 a few days into the 115th month, which is why the notified period is 115 months. The table on this page shows that accrual year by year, but it is only an illustration: nothing is paid before maturity, and the scheme does not credit interest to the account annually the way a time deposit does.</p>
<h3>Tax</h3>
<p>There is no section 80C deduction on a Kisan Vikas Patra, and the interest, equal to the deposit, is taxable as income from other sources. The post office does not deduct tax at source, so the liability falls in your return, either year by year on accrual or in the year of maturity. For someone in the 30 percent slab the after-tax return is about 5.25 percent, below a tax-free PPF at 7.1 percent; the scheme suits people with little or no taxable income who want a fixed, guaranteed figure.</p>
<h3>Who can hold one and getting out early</h3>
<p>Any adult can open an account alone, jointly with up to two others, or for a minor, and a child of ten or more can hold one; the certificate can be pledged as security and transferred to another person. Paragraph 6 of the scheme lists death of the holder (or all joint holders), forfeiture by a pledgee who is a gazetted officer, and a court order as the grounds for closing within the first two and a half years, with the payout being the principal plus simple interest at the Post Office Savings Account rate for completed months. From two and a half years the National Savings Institute states that the certificate can be encashed, at a table value per ₹1,000 fixed for each half-year and below the full doubling; the table is set afresh whenever the rate changes.</p>
<h3>What this does not do</h3>
<p>It does not reproduce the premature closure table, which the scheme fixes separately for each rate period, and it does not compare the after-tax result with the <a href="/nsc-calculator/">NSC</a>, which pays slightly more over five years and carries an 80C benefit.</p>`,
  faq: [
    { q: 'How long does KVP take to double now?', a: '<p>115 months, nine years and seven months, for deposits made from 1 April 2023 to 31 December 2026 at 7.5 percent. The period is fixed on the date of deposit and does not change later.</p>' },
    { q: 'Can I withdraw after two and a half years?', a: '<p>Yes. The National Savings Institute states that a Kisan Vikas Patra can be encashed after two and a half years, at the table value for the half-year reached, which is less than the full doubling. Before that only death, forfeiture by a pledgee or a court order allow closure.</p>' },
    { q: 'Is KVP interest tax free?', a: '<p>No. The gain is taxable as income from other sources and there is no 80C deduction. No tax is deducted at source.</p>' },
    { q: 'Is there a maximum investment?', a: '<p>No. Paragraph 4 sets no maximum, for one account or for all accounts held by a person.</p>' },
  ],
};
