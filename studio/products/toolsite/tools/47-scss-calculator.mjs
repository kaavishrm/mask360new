export default {
  slug: 'scss-calculator',
  title: 'SCSS Calculator (Senior Citizens’ Savings Scheme)',
  h1: 'SCSS Calculator: quarterly interest, five-year total, TDS and the cost of closing a Senior Citizens’ Savings Scheme account early',
  summary: 'Enter the deposit and the rate and see the interest paid every quarter, the total over five years, whether the post office or bank will deduct TDS, and the deduction if you close the account before maturity.',
  description: 'Free SCSS calculator for the Senior Citizens’ Savings Scheme, 2019. Quarterly interest at 8.2% on deposits up to ₹30 lakh, the five-year total, the TDS threshold of ₹1,00,000 for senior citizens and the Form 15H route, the premature closure deductions (interest recovered within a year, 1.5% in the second year, 1% after two years, 1% in the first year of an extension) and the three-year extension blocks.',
  category: 'investments',
  related: ['fd-calculator', 'nsc-calculator', 'form-15g-15h-eligibility-checker', 'tds-rate-finder'],
  intro: 'The Senior Citizens’ Savings Scheme pays the highest guaranteed rate among the small savings schemes, every quarter, on up to ₹30 lakh per person. The interest is not compounded and is fully taxable, and leaving early costs a slice of the deposit. Enter your figures to see the quarterly income and the exit cost.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Deposit (₹) <span class="hint">Multiples of ₹1,000, maximum ₹30,00,000 per person across all SCSS accounts</span><input type="number" name="p" value="3000000" min="1000" step="1000"></label>
    <label>Interest rate (% per year) <span class="hint">8.2% from 1 April 2023 to 31 December 2026; fixed for the five-year term at the rate on the date of deposit</span><input type="number" name="r" value="8.2" min="0" step="0.1"></label>
    <label>Closing the account<select name="close"><option value="none">At maturity after five years</option><option value="lt1">Before one year</option><option value="y1">After one year but before two</option><option value="y2">Two years or later, before maturity</option><option value="extlt1">Within one year of an extension</option><option value="extge1">After one year of an extension</option></select></label>
    <label id="l-q">Quarterly interest payments already received<input type="number" name="q" value="2" min="0" max="3" step="1"></label>
  </div>
  <div class="options" style="display:block">
    <label class="chk"><input type="checkbox" name="h15"> I will give Form 15H (my tax for the year is nil)</label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const p = H.val(f, 'p'), r = H.val(f, 'r') / 100, close = f.elements.close.value, q = Math.min(3, Math.max(0, H.val(f, 'q'))), h15 = f.elements.h15.checked;
      document.getElementById('l-q').style.display = close === 'lt1' ? '' : 'none';
      const quarterly = Math.round(p * r / 4), yearly = quarterly * 4, total = yearly * 5;
      const over = p > 3000000;
      const tds = !h15 && yearly > 100000;
      let ded = 0, how = '';
      if (close === 'lt1') { ded = quarterly * q; how = 'Closed before one year: the ' + q + ' quarterly payment' + (q === 1 ? '' : 's') + ' already received (' + H.inr(ded) + ') are recovered from the deposit (paragraph 6(1)(i)).'; }
      else if (close === 'y1') { ded = p * 0.015; how = 'Closed after one year but before two: 1.5% of the deposit, ' + H.inr(ded) + ', is deducted (paragraph 6(1)(ii)).'; }
      else if (close === 'y2') { ded = p * 0.01; how = 'Closed two years or more after opening: 1% of the deposit, ' + H.inr(ded) + ', is deducted (paragraph 6(1)(iii)).'; }
      else if (close === 'extlt1') { ded = p * 0.01; how = 'Closed within one year of an extension: 1% of the deposit, ' + H.inr(ded) + ', is deducted (paragraph 6(1)(iv), added in November 2023).'; }
      else if (close === 'extge1') { how = 'Closed a year or more into an extension: no deduction (paragraph 6(2)).'; }
      if (close !== 'none' && close !== 'lt1') how += ' Interest up to the day before closure is still paid, pro rata for the broken quarter (paragraph 6(3)).';
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best' + (over ? ' warn' : '') + '"><b>' + (over ? 'Above the limit' : H.inr(quarterly)) + '</b><span>' + (over ? 'Deposits cannot exceed ₹30,00,000 per person (paragraph 4(1))' : 'Interest every quarter, paid on the first working day of April, July, October and January') + '</span></div>' +
        '<div class="stat" id="yr"><b>' + H.inr(yearly) + '</b><span>Interest a year, simple, fully taxable</span></div>' +
        '<div class="stat" id="total"><b>' + H.inr(total) + '</b><span>Interest over the five-year term; the deposit comes back at the end</span></div>' +
        '<div class="stat" id="paid"><b>' + H.inr(p - ded) + '</b><span>' + (close === 'none' ? 'Deposit repaid at maturity' : 'Deposit repaid on early closure after a deduction of ' + H.inr(ded)) + '</span></div></div>' +
        (how ? '<p class="note" id="how">' + how + '</p>' : '') +
        '<p class="note" id="tds">' + (tds ? 'TDS: the yearly interest of ' + H.inr(yearly) + ' exceeds the ₹1,00,000 threshold for a senior citizen, so the post office or bank deducts 10% (' + H.inr(yearly * 0.10) + ' a year) unless you give Form 15H and your tax for the year is nil.' : h15 ? 'TDS: none, on the strength of your Form 15H; it must be true that your tax for the year is nil (see the Form 15G and 15H checker).' : 'TDS: none, because the yearly interest is within the ₹1,00,000 threshold for a senior citizen. The interest is still taxable in your return.') + ' The deposit qualifies under section 80C in the old regime.</p>' +
        '<p class="tiny">Source: Senior Citizens’ Savings Scheme, 2019 (G.S.R. 916(E) of 12 December 2019) as amended, paragraphs 4, 5, 6, 7 and 8, read on 12 December 2026 in the LegitQuest consolidated text and the Department of Posts SB Order 22/2023 of 14 November 2023 carrying the fourth amendment (G.S.R. 829(E) of 7 November 2023); ₹30 lakh limit and 8.2% rate for 1 April 2023 to 31 December 2026 from the National Savings Institute (nsiindia.gov.in, read 12 December 2026); third-quarter rates kept unchanged by the Finance Ministry memorandum of 30 September 2026; TDS threshold from section 393(1) Table serial number 5(ii) of the Income-tax Act, 2025.</p>';
    });
  },
  explainer: `
<h2>How SCSS pays</h2>
<p>The Senior Citizens’ Savings Scheme, 2019 takes a single deposit, in multiples of ₹1,000 up to ₹30 lakh per person, and pays interest on it every quarter at the rate in force on the day of deposit, fixed for the five-year term. Interest runs from the date of deposit to the quarter end and is paid on the first working day of April, July, October and January, straight to a savings account if you ask. It is simple interest: an unclaimed quarterly payment earns nothing more, so the scheme is an income product, not a compounding one. The rate has been 8.2 percent since 1 April 2023 and the Finance Ministry kept it there for October to December 2026.</p>
<span class="formula">Quarterly interest = deposit × rate ÷ 4; five-year interest = deposit × rate × 5; part quarter = days ÷ days in the quarter × quarterly interest</span>
<h3>Who can open one</h3>
<p>Anyone aged 60 or more, alone or jointly with a spouse. A person aged 55 to 59 who has retired on superannuation or otherwise can open one within three months of receiving retirement benefits, with the deposit limited to those benefits; retired defence personnel qualify at 50; and since November 2023 the spouse of a government employee who died in harness at 50 or above can open one too. The ₹30 lakh cap counts every SCSS account a person holds; in a joint account the whole deposit is attributed to the first holder.</p>
<h3>Tax</h3>
<p>The deposit qualifies under section 80C in the old regime. The interest is fully taxable. Under the Income-tax Act, 2025 the post office or bank deducts 10 percent once the year’s interest to a senior citizen exceeds ₹1,00,000, which happens on any deposit above about ₹12.2 lakh at 8.2 percent, unless you file Form 15H declaring that your tax for the year is nil. The <a href="/form-15g-15h-eligibility-checker/">Form 15G and 15H checker</a> tests that.</p>
<h3>Leaving early and staying longer</h3>
<p>You can close at any time, at a price. Before one year the interest already paid is recovered from the deposit. Between one and two years 1.5 percent of the deposit is deducted; from two years on, 1 percent. At maturity you can extend for three years, and again for further three-year blocks, at the rate in force on the date of extension; closing within a year of an extension costs 1 percent, and after that nothing. Interest to the day before closure is paid in every case.</p>
<h3>What this does not do</h3>
<p>It does not split a joint deposit between spouses, compute the part-quarter interest on your actual dates, or handle the deceased-holder rules. The <a href="/fd-calculator/">FD calculator</a> covers bank deposits for comparison.</p>`,
  faq: [
    { q: 'Can a couple invest ₹60 lakh?', a: '<p>Yes, ₹30 lakh each in separate accounts, if both qualify by age. A joint account counts entirely against the first holder’s limit.</p>' },
    { q: 'Is the interest compounded?', a: '<p>No. It is paid out every quarter and unclaimed interest earns nothing further. Move it to a savings account or a recurring deposit if you want it to grow.</p>' },
    { q: 'What rate applies after an extension?', a: '<p>The rate in force on the date of maturity or extended maturity, not the original rate, for each three-year block.</p>' },
    { q: 'Will TDS be deducted?', a: '<p>Only if the interest from that post office or bank exceeds ₹1,00,000 in the year and you have not given Form 15H. The threshold is tested per payer.</p>' },
  ],
};
