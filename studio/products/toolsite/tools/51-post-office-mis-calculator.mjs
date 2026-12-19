export default {
  slug: 'post-office-mis-calculator',
  title: 'Post Office Monthly Income Scheme Calculator',
  h1: 'Post Office MIS Calculator: the monthly interest, the five-year total, the deposit limits and the cost of closing early',
  summary: 'Enter the deposit and the rate and see what a National Savings Monthly Income Account pays every month, the total over five years, whether you are within the ₹9 lakh and ₹15 lakh limits, the TDS position and the deduction on an early closure.',
  description: 'Free post office monthly income scheme calculator under the National Savings (Monthly Income Account) Scheme, 2019. Monthly interest at 7.4% (1 October to 31 December 2026) on up to ₹9 lakh in a single account and ₹15 lakh in a joint account, the five-year total, TDS thresholds, and the premature closure deductions of 2% up to three years and 1% after, with no closure in the first year.',
  category: 'investments',
  related: ['scss-calculator', 'post-office-time-deposit-calculator', 'fd-calculator', 'form-15g-15h-eligibility-checker'],
  intro: 'The Monthly Income Scheme turns a lump sum into a fixed monthly payment for five years at a government-set rate, with the deposit returned at the end. It is the post office product for people who want income rather than growth. Enter the deposit to see the monthly figure and the limits.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Deposit (₹) <span class="hint">Multiples of ₹1,000; maximum ₹9,00,000 in a single account, ₹15,00,000 in a joint account</span><input type="number" name="p" value="900000" min="1000" step="1000"></label>
    <label>Account type<select name="kind"><option value="single">Single</option><option value="joint">Joint (up to three adults)</option></select></label>
    <label>Interest rate (% per year) <span class="hint">7.4% for 1 October to 31 December 2026; fixed for the five-year term on the date of deposit</span><input type="number" name="r" value="7.4" min="0" step="0.1"></label>
    <label>Closing the account<select name="close"><option value="none">At maturity after five years</option><option value="lt1">Before one year</option><option value="y1">After one year, up to three years</option><option value="y3">After three years, before maturity</option></select></label>
  </div>
  <div class="options" style="display:block">
    <label class="chk"><input type="checkbox" name="senior"> The depositor is a senior citizen (TDS threshold ₹1,00,000 instead of ₹50,000)</label>
    <label class="chk"><input type="checkbox" name="decl"> I will give Form 15G or 15H (my tax for the year is nil)</label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const p = H.val(f, 'p'), joint = f.elements.kind.value === 'joint', r = H.val(f, 'r') / 100, close = f.elements.close.value, senior = f.elements.senior.checked, decl = f.elements.decl.checked;
      const limit = joint ? 1500000 : 900000, over = p > limit;
      const monthly = Math.round(p * r / 12), yearly = monthly * 12, total = monthly * 60;
      const th = senior ? 100000 : 50000, tds = !decl && yearly > th;
      let ded = 0, how = '';
      if (close === 'lt1') how = 'The account cannot be closed within one year of opening (paragraph 6).';
      else if (close === 'y1') { ded = p * 0.02; how = 'Closed after one year and on or before three years: 2% of the deposit, ' + H.inr(ded) + ', is deducted (paragraph 6(i)).'; }
      else if (close === 'y3') { ded = p * 0.01; how = 'Closed after three years and before maturity: 1% of the deposit, ' + H.inr(ded) + ', is deducted (paragraph 6(ii)).'; }
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best' + (over ? ' warn' : '') + '"><b>' + (over ? 'Above the limit' : H.inr(monthly)) + '</b><span>' + (over ? 'A ' + (joint ? 'joint' : 'single') + ' account may hold at most ' + H.inr(limit) + ' (paragraph 4)' : 'Paid every month from the date of deposit, simple interest at ' + (+(r * 100).toFixed(2)) + '%') + '</span></div>' +
        '<div class="stat" id="yr"><b>' + H.inr(yearly) + '</b><span>Interest a year, fully taxable</span></div>' +
        '<div class="stat" id="total"><b>' + H.inr(total) + '</b><span>Interest over the five-year term; the deposit comes back at the end</span></div>' +
        '<div class="stat" id="paid"><b>' + (close === 'lt1' ? 'Not allowed' : H.inr(p - ded)) + '</b><span>' + (close === 'none' ? 'Deposit repaid at maturity' : close === 'lt1' ? 'No closure in the first year' : 'Deposit repaid on early closure after a deduction of ' + H.inr(ded)) + '</span></div></div>' +
        (how ? '<p class="note" id="how">' + how + '</p>' : '') +
        '<p class="note" id="tds">' + (tds ? 'TDS: the yearly interest of ' + H.inr(yearly) + ' exceeds the ' + H.inr(th) + ' threshold, so the post office deducts 10% (' + H.inr(yearly * 0.10) + ' a year) unless your tax for the year is nil and you give Form 15G or 15H.' : decl ? 'TDS: none on the strength of your declaration, which must be true (see the Form 15G and 15H checker).' : 'TDS: none, because the yearly interest is within the ' + H.inr(th) + ' threshold. The interest is still taxable in your return.') + ' There is no section 80C deduction on this deposit. Unclaimed monthly interest earns nothing more, so have it credited to a savings account.</p>' +
        '<p class="tiny">Source: National Savings (Monthly Income Account) Scheme, 2019 (G.S.R. 917(E) of 12 December 2019), paragraphs 4 to 7, read in the StaffNews reproduction on 13 December 2026 (its ₹4.5 lakh and ₹9 lakh limits were raised to ₹9 lakh and ₹15 lakh by a later amendment); current limits and the 7.4% rate for 1 October to 31 December 2026 from the National Savings Institute (nsiindia.gov.in, read 13 December 2026) and the Finance Ministry memorandum F. No. 1/4/2019-NS of 30 September 2026; TDS threshold from section 393(1) Table serial number 5(ii) of the Income-tax Act, 2025. Monthly interest is rounded to the rupee under paragraph 5(4).</p>';
    });
  },
  explainer: `
<h2>How the scheme pays</h2>
<p>The National Savings (Monthly Income Account) Scheme, 2019 takes one deposit, in multiples of ₹1,000, and pays interest on it every month from the date of deposit for five years, after which the deposit is returned. The rate is the one in force when the account is opened, 7.4 percent for October to December 2026 under the Finance Ministry’s order of 30 September 2026, and it stays fixed for the term. The interest is simple: paragraph 5 says an unclaimed monthly payment earns nothing more, so the scheme is for spending the income, not compounding it.</p>
<span class="formula">Monthly interest = deposit × rate ÷ 12, rounded to the rupee; five-year interest = monthly × 60; deposit repaid at maturity</span>
<h3>Limits and who can open</h3>
<p>The 2019 text allowed ₹4.5 lakh in a single account and ₹9 lakh in a joint account; the National Savings Institute now lists ₹9 lakh and ₹15 lakh after a later amendment, and the calculator uses the current limits. The cap applies across every MIS account a person holds, with a joint account’s balance shared equally between the holders for that test. An adult can open an account alone, jointly with up to two others, or for a minor or a person of unsound mind, and a child of ten or more can hold one.</p>
<h3>Tax</h3>
<p>There is no section 80C deduction, and the interest is taxable as income from other sources. Under the Income-tax Act, 2025 the post office deducts 10 percent once the year’s interest exceeds ₹50,000, or ₹1,00,000 for a senior citizen, which at 7.4 percent happens above about ₹6.76 lakh and ₹13.5 lakh respectively, unless a Form 15G or 15H declaration applies.</p>
<h3>Closing early</h3>
<p>Paragraph 6 bars any closure in the first year. From one year to three years the post office deducts 2 percent of the deposit; after three years, 1 percent. Interest already paid is yours to keep, and interest runs to the month before closure. A deposit above the ceiling, if accepted by mistake, is refunded with savings account interest only.</p>
<h3>What this does not do</h3>
<p>It does not handle the day-of-month rules for deposits made on the 29th to 31st, the deceased-holder provisions, or the split of a joint deposit between holders for the limit. For a senior citizen the <a href="/scss-calculator/">SCSS calculator</a> usually shows a higher payout on the same money, paid quarterly.</p>`,
  faq: [
    { q: 'What is the most a couple can put in?', a: '<p>₹15 lakh in a joint account, or ₹9 lakh each in single accounts; a person’s share of a joint account counts toward their own ₹9 lakh limit.</p>' },
    { q: 'Is the monthly interest fixed for five years?', a: '<p>Yes. The rate on the date of deposit applies for the whole term. Quarterly rate changes affect only new accounts.</p>' },
    { q: 'Can I withdraw after six months?', a: '<p>No. Paragraph 6 allows closure only after one year, with a 2 percent deduction up to three years and 1 percent after.</p>' },
    { q: 'MIS or SCSS for a retiree?', a: '<p>SCSS pays more and allows ₹30 lakh per person, but needs age 60 (55 for retirees) and pays quarterly. MIS is open to anyone and pays monthly. Many retirees hold both.</p>' },
  ],
};
