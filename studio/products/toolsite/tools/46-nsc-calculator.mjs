export default {
  slug: 'nsc-calculator',
  title: 'NSC Calculator',
  h1: 'NSC Calculator: maturity value, year-by-year interest and the 80C reinvestment on a National Savings Certificate',
  summary: 'Enter the amount and the rate and see what a five-year National Savings Certificate pays at maturity, the interest that accrues each year, the part that counts again under section 80C, and what happens on an early closure.',
  description: 'Free NSC calculator for the National Savings Certificate (VIII Issue). Maturity value at 7.7% compounded yearly over five years, the year-by-year accrual table, the interest of the first four years that is deemed reinvested and qualifies for section 80C, the tax on the interest, and the premature closure rules of the 2019 scheme.',
  category: 'investments',
  related: ['ppf-calculator', 'fd-calculator', 'scss-calculator', 'sukanya-samriddhi-calculator'],
  intro: 'A National Savings Certificate is a five-year deposit at the post office with a fixed rate for the whole term, compounded once a year and paid in one sum at maturity. The interest is taxable, but the first four years’ interest is treated as reinvested and counts toward section 80C, which is what makes NSC different from a bank deposit.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Amount invested (₹) <span class="hint">Minimum ₹1,000, then multiples of ₹100, no upper limit</span><input type="number" name="p" value="100000" min="1000" step="100"></label>
    <label>Interest rate (% per year) <span class="hint">7.7% for certificates bought from 1 April 2023 to 31 December 2026; fixed for the term once bought</span><input type="number" name="r" value="7.7" min="0" step="0.1"></label>
    <label>Your income tax slab<select name="slab"><option value="0">Nil</option><option value="5">5%</option><option value="10">10%</option><option value="15">15%</option><option value="20">20%</option><option value="30" selected>30%</option></select></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const p = H.val(f, 'p'), r = H.val(f, 'r') / 100, slab = H.val(f, 'slab') / 100;
      let bal = p, rows = '', reinvest = 0;
      for (let y = 1; y <= 5; y++) {
        const i = bal * r; bal += i; if (y <= 4) reinvest += i;
        rows += '<tr><td>Year ' + y + '</td><td>' + H.inr(i) + '</td><td>' + H.inr(bal) + '</td><td>' + (y <= 4 ? 'Yes, deemed reinvested' : 'No, paid out') + '</td></tr>';
      }
      const maturity = Math.round(bal), interest = maturity - p, tax = interest * slab;
      const per = 1000 * Math.pow(1 + r, 5), perStr = H.inr(Math.floor(per)) + '.' + String(Math.round(per * 100) % 100).padStart(2, '0');
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(maturity) + '</b><span>Maturity after 5 years (' + perStr + ' per ₹1,000)</span></div>' +
        '<div class="stat" id="int"><b>' + H.inr(interest) + '</b><span>Total interest, taxable as income from other sources</span></div>' +
        '<div class="stat" id="reinv"><b>' + H.inr(reinvest) + '</b><span>Interest of years 1 to 4, deemed reinvested and eligible under section 80C</span></div>' +
        '<div class="stat" id="tax"><b>' + H.inr(tax) + '</b><span>Tax on the interest at your ' + (slab * 100) + '% slab (old regime only for the 80C benefit)</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Interest accrued</th><th>Balance</th><th>Counts under 80C?</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">No TDS is deducted on NSC interest; declare the accrued interest each year, or the whole amount at maturity, and claim the years 1 to 4 reinvestment under section 80C in the year it accrues if you use the old regime. Premature closure is allowed only on the death of the holder, forfeiture by a pledgee or a court order: nothing but the principal is paid within one year, Post Office savings account interest between one and three years, and a scheme table value after three years.</p>' +
        '<p class="tiny">Source: National Savings Certificates (VIII Issue) Scheme, 2019 (G.S.R. 919(E) of 12 December 2019), paragraphs 4, 5 and 7, read in the StaffNews reproduction on 12 December 2026; 7.7% rate for 1 April 2023 to 31 December 2026 from the National Savings Institute rate table (nsiindia.gov.in, read 12 December 2026) and the Finance Ministry office memorandum F. No. 1/4/2019-NS of 30 September 2026 keeping the third-quarter rates unchanged. Rounding to the nearest rupee follows paragraph 5(2).</p>';
    });
  },
  explainer: `
<h2>How an NSC earns</h2>
<p>The National Savings Certificate (VIII Issue) Scheme, 2019 fixes a five-year term and an interest rate that is locked on the day you buy. Interest accrues once a year on the growing balance, so the deposit compounds annually, and the whole amount is paid at the end of the fifth year. The rate is reset by the Finance Ministry each quarter for new purchases; it has been 7.7 percent for certificates bought from 1 April 2023, and the ministry’s order of 30 September 2026 kept it there until 31 December 2026. At that rate ₹1,000 grows to ₹1,449.03, which the post office rounds to the nearest rupee.</p>
<span class="formula">Maturity = amount × (1 + rate)^5; interest of year n = balance at the start of year n × rate; years 1 to 4 deemed reinvested for section 80C</span>
<h3>The 80C twist</h3>
<p>Paragraph 5(3) of the scheme says the interest accruing at the end of each of the first four years is deemed reinvested on the holder’s behalf. The deposit itself qualifies under section 80C in the year of purchase, and the deemed reinvestment qualifies again in each of years one to four, within the overall ₹1,50,000 limit. The fifth year’s interest is paid out and gets no deduction. The interest is taxable throughout: either declare it year by year on accrual, which is the usual practice and matches the 80C claim, or declare the lot at maturity. No tax is deducted at source on NSC, so the whole liability falls in your return. Under the new regime there is no 80C, so the certificate is simply a taxable five-year deposit at a government-guaranteed rate.</p>
<h3>Who can buy and how much</h3>
<p>Any adult can open an account alone, jointly with up to two others, or for a minor; a child of ten or more can hold one in their own name. The minimum is ₹1,000, further amounts are in multiples of ₹100, and there is no upper limit. The certificate can be pledged as security for a loan with a bank or other approved pledgee.</p>
<h3>Getting out early</h3>
<p>Paragraph 7 allows premature closure only on the death of the holder (or all joint holders), on forfeiture by a pledgee who is a gazetted officer, or on a court order. Within one year only the principal is paid; between one and three years, simple interest at the Post Office savings account rate; after three years, a table value that is below the full accrual. There is no voluntary early exit, which is the price of the guaranteed rate.</p>
<h3>What this does not do</h3>
<p>It does not compare NSC against a tax-free instrument such as the <a href="/ppf-calculator/">PPF</a> after tax, does not model the old table values for certificates bought before April 2023, and does not handle the transfer and nomination rules.</p>`,
  faq: [
    { q: 'Is NSC interest tax free?', a: '<p>No. It is taxable as income from other sources. What is special is that the interest of the first four years is deemed reinvested and can be claimed under section 80C in the old regime, so the tax and the deduction largely cancel in those years.</p>' },
    { q: 'Does the rate change after I buy?', a: '<p>No. The rate on the date of purchase applies for the full five years. Quarterly revisions affect only new certificates.</p>' },
    { q: 'Can I withdraw before five years?', a: '<p>Only on death, forfeiture by a pledgee or a court order. There is no voluntary premature closure under the 2019 scheme.</p>' },
    { q: 'Is there TDS on NSC?', a: '<p>No. The post office does not deduct tax on NSC interest. You report it in your return.</p>' },
  ],
};
