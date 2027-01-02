export default {
  slug: 'sukanya-samriddhi-calculator',
  title: 'Sukanya Samriddhi Yojana Calculator',
  h1: 'Sukanya Samriddhi Calculator: the maturity amount at 21 years, the year-by-year balance and the withdrawal allowed at 18',
  summary: 'Enter the yearly deposit, the rate and the girl’s age at opening, and see the balance each year through the 15 deposit years and the six interest-only years to maturity, the total you put in, the tax-free interest, and how much can be withdrawn for her education.',
  description: 'Free Sukanya Samriddhi Yojana calculator under the Sukanya Samriddhi Account Scheme, 2019. Maturity value at 8.2% compounded yearly over 21 years with deposits for 15 years (₹250 to ₹1,50,000 a year), the year-by-year table with the girl’s age, the 50% education withdrawal at 18 or after class 10, the marriage closure rule and the tax treatment.',
  category: 'investments',
  related: ['ppf-calculator', 'nsc-calculator', 'goal-planner-calculator', 'sip-calculator'],
  intro: 'A Sukanya Samriddhi account is opened for a girl before she turns ten, takes deposits for fifteen years and matures twenty-one years after opening, with the whole balance exempt from tax. Enter what you plan to deposit each year and the calculator shows the balance at every age and what can be drawn for her education.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Yearly deposit (₹) <span class="hint">Minimum ₹250, maximum ₹1,50,000 in a financial year</span><input type="number" name="d" value="150000" min="250" max="150000" step="50"></label>
    <label>Interest rate (% per year) <span class="hint">8.2% from 1 January 2024 to 31 December 2026; revised each quarter and applied to the balance</span><input type="number" name="r" value="8.2" min="0" step="0.1"></label>
    <label>Girl’s age when the account is opened<select name="age"><option value="0">Under 1</option><option value="1" selected>1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option></select></label>
    <label>Deposit timing<select name="when"><option value="start" selected>Before 5 April each year (full year’s interest)</option><option value="end">End of each year</option></select></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const d = Math.min(150000, Math.max(0, H.val(f, 'd'))), r = H.val(f, 'r') / 100, age = H.val(f, 'age'), start = f.elements.when.value === 'start';
      let bal = 0, inv = 0, rows = '', at18 = 0, prev = 0;
      for (let y = 1; y <= 21; y++) {
        const dep = y <= 15 ? d : 0;
        const i = start ? (bal + dep) * r : bal * r;
        prev = bal; bal = bal + dep + i; inv += dep;
        const a = age + y;
        if (a === 18) at18 = prev;
        rows += '<tr' + (a === 18 ? ' class="hl"' : '') + '><td>Year ' + y + ' (age ' + a + ')</td><td>' + (dep ? H.inr(dep) : 'No deposit') + '</td><td>' + H.inr(i) + '</td><td>' + H.inr(bal) + '</td></tr>';
      }
      if (!at18) at18 = bal;
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(bal) + '</b><span>Maturity at 21 years from opening (age ' + (age + 21) + '), tax free</span></div>' +
        '<div class="stat" id="inv"><b>' + H.inr(inv) + '</b><span>Total deposited over 15 years</span></div>' +
        '<div class="stat" id="int"><b>' + H.inr(bal - inv) + '</b><span>Interest earned, exempt from tax</span></div>' +
        '<div class="stat" id="w18"><b>' + H.inr(at18 * 0.5) + '</b><span>Education withdrawal allowed from age 18: half the balance at the end of the previous financial year</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Deposit</th><th>Interest</th><th>Balance at year end</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">Interest is worked out each month on the lowest balance between the 5th and the month end and credited at the financial year end, so deposit before the 5th; the “before 5 April” setting assumes the whole year’s deposit is in by then. The rate changes every quarter and applies to the balance, so the later years will differ from this table.</p>' +
        '<p class="tiny">Source: Sukanya Samriddhi Account Scheme, 2019 (G.S.R. 914(E) of 12 December 2019), paragraphs 2(i), 4, 5, 6 and 8, read in the StaffNews reproduction on 12 December 2026 (the 8.4% in that text has since been revised); 8.2% rate for 1 January 2024 to 31 December 2026, the ₹250 and ₹1.5 lakh limits and the tax exemption from the National Savings Institute (nsiindia.gov.in, read 12 December 2026); third-quarter rates kept unchanged by the Finance Ministry memorandum of 30 September 2026.</p>';
    });
  },
  explainer: `
<h2>How the account works</h2>
<p>The Sukanya Samriddhi Account Scheme, 2019 lets a guardian open one account for a girl at any time before she turns ten, with a second account allowed only for twins or triplets. The minimum is ₹250 in a year and the maximum ₹1,50,000; deposits above the maximum earn nothing and are returned. Deposits can be made for fifteen years from opening, after which the balance simply earns interest until the account matures twenty-one years from the opening date. If a year is missed the account falls into default and can be regularised with the missed ₹250 plus a ₹50 penalty for each year.</p>
<span class="formula">Balance at year end = (previous balance + deposit) × (1 + rate) for 15 years, then previous balance × (1 + rate) for 6 more years; interest is monthly on the lowest balance between the 5th and the month end, credited yearly</span>
<h3>The rate</h3>
<p>The Finance Ministry sets the rate every quarter and, unlike NSC or SCSS, the new rate applies to the whole balance, not just to new deposits. It has been 8.2 percent since 1 January 2024 and the ministry kept it there for October to December 2026. Over twenty-one years the rate will change many times, so treat the maturity figure as an illustration at today’s rate, not a promise.</p>
<h3>Taking money out</h3>
<p>Paragraph 6 allows a withdrawal of up to half the balance standing at the end of the previous financial year, once the girl is eighteen or has passed class ten, for her education, in one sum or in yearly instalments for up to five years. Paragraph 8 allows closure before maturity for her marriage once she is eighteen, between one month before and three months after the wedding. Otherwise the account runs to twenty-one years; closure for other reasons is allowed only on death or in cases of extreme hardship with the department’s approval. The account holder operates it herself from eighteen.</p>
<h3>Tax</h3>
<p>The deposit qualifies under section 80C in the old regime, and the National Savings Institute confirms that the interest is exempt from income tax, so the maturity amount comes out whole. For a parent in the 30 percent slab that makes 8.2 percent tax free worth more than a taxable deposit paying close to 12 percent.</p>
<h3>What this does not do</h3>
<p>It does not model monthly deposits made after the 5th of a month, which lose that month’s interest, does not apply future rate changes, and does not handle the default penalty arithmetic. For a goal that is not tied to a daughter’s age, the <a href="/goal-planner-calculator/">goal planner</a> and the <a href="/ppf-calculator/">PPF calculator</a> cover the general cases.</p>`,
  faq: [
    { q: 'Do I deposit for 21 years?', a: '<p>No. Deposits are allowed only for the first fifteen years. The account then earns interest with no deposits until it matures twenty-one years from opening.</p>' },
    { q: 'What if the girl is already 10?', a: '<p>The account cannot be opened. Paragraph 3 allows opening only until she attains ten years of age.</p>' },
    { q: 'How much can be withdrawn for college?', a: '<p>Up to 50 percent of the balance at the end of the previous financial year, once she is eighteen or has passed class ten, against proof of admission or a fee demand.</p>' },
    { q: 'Is the maturity amount taxable?', a: '<p>No. The deposit, the interest and the maturity amount are all exempt, which is why the scheme is often compared with PPF rather than with fixed deposits.</p>' },
  ],
};
