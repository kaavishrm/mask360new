export default {
  slug: 'post-office-rd-calculator',
  title: 'Post Office RD Calculator',
  h1: 'Post Office RD Calculator: maturity value of a five-year recurring deposit, year by year, with the default fee and advance rebate',
  summary: 'Enter the monthly deposit and the rate and see what a National Savings Recurring Deposit pays after 60 instalments, the balance at each year end, the rebate for paying ahead, the fee for missing a month and the early closure rule.',
  description: 'Free post office RD calculator under the National Savings Recurring Deposit Scheme, 2019. Maturity value at 6.7% with quarterly compounding of monthly deposits (₹7,136.58 per ₹100 a month over five years), year-by-year balances, continuation for up to five more years, the ₹1 per ₹100 default fee, the advance deposit rebate, premature closure after three years at the savings rate, and the tax position.',
  category: 'investments',
  related: ['sip-calculator', 'post-office-time-deposit-calculator', 'nsc-calculator', 'fd-calculator'],
  intro: 'The post office recurring deposit takes the same amount every month for five years and pays one sum at the end, with interest compounded every quarter at a rate fixed on the day you open the account. Enter the monthly amount to see the maturity value and the balance at each year end.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Monthly deposit (₹) <span class="hint">Minimum ₹100, then multiples of ₹10, no upper limit</span><input type="number" name="d" value="5000" min="100" step="10"></label>
    <label>Interest rate (% per year) <span class="hint">6.7% for accounts opened from 1 October 2023 to 31 December 2026; fixed for the term</span><input type="number" name="r" value="6.7" min="0" step="0.1"></label>
    <label>Term<select name="y"><option value="5" selected>5 years (60 deposits)</option><option value="10">10 years (continued with deposits for five more years)</option></select></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const bal = (d, r, months) => { const i = r / 4, n = months / 3; return i === 0 ? d * months : d * (Math.pow(1 + i, n) - 1) / (1 - Math.pow(1 + i, -1 / 3)); };
    H.bind('f', (f) => {
      const d = H.val(f, 'd'), r = H.val(f, 'r') / 100, y = H.val(f, 'y');
      const m = bal(d, r, y * 12), dep = d * 12 * y;
      let rows = '', prev = 0;
      for (let k = 1; k <= y; k++) { const b = bal(d, r, 12 * k); rows += '<tr><td>Year ' + k + '</td><td>' + H.inr(d * 12 * k) + '</td><td>' + H.inr(b - prev - d * 12) + '</td><td>' + H.inr(b) + '</td></tr>'; prev = b; }
      const per100 = bal(100, r, 60);
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(m) + '</b><span>Maturity after ' + y + ' years (' + H.inr(Math.floor(per100)) + '.' + String(Math.round(per100 * 100) % 100).padStart(2, '0') + ' per ₹100 a month over five years)</span></div>' +
        '<div class="stat" id="dep"><b>' + H.inr(dep) + '</b><span>Total deposited, ' + (12 * y) + ' instalments</span></div>' +
        '<div class="stat" id="int"><b>' + H.inr(m - dep) + '</b><span>Interest, compounded quarterly, taxable at maturity</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Deposited</th><th>Interest in the year</th><th>Balance at year end</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">Paying ahead earns a rebate of ₹10 per ₹100 of monthly deposit for six to eleven advance instalments and ₹40 per twelve (' + H.inr(d / 10) + ' and ' + H.inr(d * 0.4) + ' here). Missing a month costs ₹1 per ₹100 per month of delay (' + H.inr(d / 100) + ' a month here); more than four defaults discontinue the account unless revived within two months. The account can be closed after three years, but then earns only Post Office Savings Account interest, 4%, on the deposits.' + (y > 5 ? ' Continuation beyond five years is at the rate in force when you continue, illustrated here at the rate entered.' : '') + '</p>' +
        '<p class="tiny">Source: National Savings Recurring Deposit Scheme, 2019 (G.S.R. 918(E) of 12 December 2019), paragraphs 4, 6, 7, 8, 9 and 10, read in the StaffNews reproduction on 17 December 2026; the quarterly compounding formula reproduces the scheme’s own maturity table (₹7,231.38 per ₹100 at the 7.2% of that text) to the paisa. 6.7% rate for 1 October 2023 to 31 December 2026, the ₹100 minimum and the savings account rate from the National Savings Institute (nsiindia.gov.in, read 13 December 2026); third-quarter rates kept unchanged by the Finance Ministry memorandum of 30 September 2026. Interest is taxable as income from other sources; there is no section 80C deduction.</p>';
    });
  },
  explainer: `
<h2>How the post office RD grows</h2>
<p>The National Savings Recurring Deposit Scheme, 2019 takes sixty monthly deposits of a fixed amount, ₹100 or more in multiples of ₹10, and repays a maturity value at the end of five years. The rate is the one in force on the day the account opens, 6.7 percent for accounts opened from 1 October 2023 and still so for October to December 2026 under the Finance Ministry’s order of 30 September 2026. Interest compounds every quarter on the balance, which is why paragraph 9 of the scheme states the maturity as a figure per ₹100 of monthly deposit rather than a simple rate; at 6.7 percent that figure is ₹7,136.58, so ₹5,000 a month grows to ₹3,56,829 against ₹3,00,000 deposited.</p>
<span class="formula">Maturity = monthly deposit × ((1 + r/4)^20 − 1) ÷ (1 − (1 + r/4)^(−1/3)); at 6.7%: ₹7,136.58 per ₹100 a month</span>
<h3>Paying early, paying late</h3>
<p>Paragraph 7 rewards advance deposits: six to eleven instalments paid in a calendar month earn a rebate of ₹10 per ₹100 of denomination, and every twelve earn ₹40, with the deposit allowed net of the rebate. Paragraph 6 charges the opposite way: each missed month costs ₹1 per ₹100 per month of default, up to four defaults can be made good with the fee, and a fifth discontinues the account unless it is revived within two months. An account with permissible defaults is paid like a discontinued one, with interest on the maturity value at the lower rates the scheme sets.</p>
<h3>Getting out, staying in</h3>
<p>The account can be closed after three years under paragraph 8, but then the deposits earn only the Post Office Savings Account rate, 4 percent, which gives up most of the gain; a loan against the balance is the cheaper way to raise money mid-term. After sixty deposits the account can be continued under paragraph 10 for up to five more years, with or without further deposits, at the rate then in force, and closed at any time during the continuation at the table values for completed years.</p>
<h3>Tax</h3>
<p>There is no section 80C deduction and the interest is taxable as income from other sources, usually declared in the year of maturity. The post office deducts tax at source only if the interest it pays you in a year exceeds ₹50,000, or ₹1,00,000 for a senior citizen, which at these rates needs a very large monthly deposit; a Form 15G or 15H declaration stops the deduction if your tax is nil.</p>
<h3>What this does not do</h3>
<p>It does not model missed months, the lower rates for discontinued accounts, the loan facility or the continuation tables, and it assumes every deposit lands on time. The <a href="/sip-calculator/">SIP calculator</a> covers the same habit in a mutual fund, with the market risk the RD does not have.</p>`,
  faq: [
    { q: 'Is the RD rate fixed for all five years?', a: '<p>Yes. The rate on the date of opening applies to all sixty deposits. Quarterly revisions affect new accounts only.</p>' },
    { q: 'What happens if I miss a month?', a: '<p>You pay the missed instalment with a fee of ₹1 per ₹100 per month of delay. Up to four defaults can be regularised; a fifth discontinues the account, which can be revived only within two months.</p>' },
    { q: 'Can I withdraw after a year?', a: '<p>Not by closing the account, which is allowed only after three years and at the savings rate. The scheme allows a loan against the balance, repayable in a lump sum or instalments with interest.</p>' },
    { q: 'Is there TDS on a post office RD?', a: '<p>Only if the interest paid in a year exceeds ₹50,000 (₹1,00,000 for a senior citizen). The interest is taxable either way; declare it in your return.</p>' },
  ],
};
