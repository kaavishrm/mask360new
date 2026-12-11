export default {
  slug: 'partner-remuneration-calculator',
  title: 'Partner Remuneration and Interest Calculator (Section 35(e))',
  h1: 'Partner Remuneration Calculator: how much salary and interest a firm can deduct for its partners under section 35(e)',
  summary: 'Enter the firm’s net profit, the remuneration and interest paid to partners and the capital it is paid on, and see the book profit, the maximum deductible remuneration, the 12% interest cap and what gets added back.',
  description: 'Free partner remuneration calculator for Indian partnership firms and LLPs under section 35(e) of the Income-tax Act, 2025 (section 40(b) of the 1961 Act): book profit, the ₹3,00,000 or 90% limit on the first ₹6,00,000 and 60% on the balance, the 12% simple interest cap on partners’ capital, the working partner and partnership deed conditions, and the disallowance added back to the firm’s income.',
  category: 'tax',
  related: ['tds-rate-finder', 'advance-tax-calculator', 'gst-composition-scheme-calculator', 'income-tax-calculator'],
  intro: 'A firm can pay its partners whatever the deed says, but it can deduct only what section 35(e) allows: remuneration to working partners up to a slab of the book profit, and interest up to 12% a year. Anything above is added back to the firm’s taxable income, even though the partner still receives it. This calculator finds the limit and the add-back.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Net profit per the profit and loss account, after charging partner remuneration and interest (₹) <span class="hint">Enter a loss as a negative figure</span><input type="number" name="np" value="1000000" step="10000"></label>
    <label>Remuneration (salary, bonus, commission) to working partners debited (₹)<input type="number" name="rem" value="600000" min="0" step="10000"></label>
    <label>Remuneration to partners who are not working partners (₹)<input type="number" name="nonw" value="0" min="0" step="10000"></label>
    <label>Interest to partners debited (₹)<input type="number" name="int" value="150000" min="0" step="5000"></label>
    <label>Partners’ capital and loan balances the interest is paid on (₹)<input type="number" name="cap" value="1000000" min="0" step="50000"></label>
  </div>
  <div class="options" style="display:block">
    <label class="chk"><input type="checkbox" name="deed" checked> The remuneration and interest are authorised by the partnership deed for the period they relate to</label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const np = H.val(f, 'np'), rem = H.val(f, 'rem'), nonw = H.val(f, 'nonw'), int = H.val(f, 'int'), cap = H.val(f, 'cap'), deed = f.elements.deed.checked;
      const intAllowed = deed ? Math.min(int, cap * 0.12) : 0, intDis = int - intAllowed;
      // Book profit: net profit as computed under Chapter IV-D (so after disallowing excess interest) plus all partner remuneration that was deducted.
      const book = np + intDis + rem + nonw;
      const first = Math.min(Math.max(book, 0), 600000), balance = Math.max(book - 600000, 0);
      const limit = Math.max(300000, first * 0.90) + balance * 0.60;
      const remAllowed = deed ? Math.min(rem, limit) : 0, remDis = rem - remAllowed + nonw;
      const taxable = np + intDis + remDis;
      const out = document.getElementById('out');
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(limit) + '</b><span>Maximum deductible remuneration to working partners</span></div>' +
        '<div class="stat" id="book"><b>' + (book < 0 ? '-' + H.inr(-book) : H.inr(book)) + '</b><span>Book profit (net profit + remuneration + disallowed interest)</span></div>' +
        '<div class="stat" id="addback"><b>' + H.inr(remDis + intDis) + '</b><span>Added back: remuneration ' + H.inr(remDis) + ', interest ' + H.inr(intDis) + '</span></div>' +
        '<div class="stat" id="taxable"><b>' + (taxable < 0 ? '-' + H.inr(-taxable) : H.inr(taxable)) + '</b><span>Firm’s business income after the add-back</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Step</th><th>Amount</th></tr></thead><tbody>' +
        '<tr><td>Interest allowed: lower of ' + H.inr(int) + ' paid and 12% of ' + H.inr(cap) + '</td><td>' + H.inr(intAllowed) + '</td></tr>' +
        '<tr><td>Book profit: ' + (np < 0 ? '-' + H.inr(-np) : H.inr(np)) + ' + ' + H.inr(intDis) + ' interest disallowed + ' + H.inr(rem + nonw) + ' remuneration</td><td>' + (book < 0 ? '-' + H.inr(-book) : H.inr(book)) + '</td></tr>' +
        '<tr><td>On the first ₹6,00,000 of book profit (or a loss): ₹3,00,000 or 90% of ' + H.inr(first) + ', whichever is higher</td><td>' + H.inr(Math.max(300000, first * 0.90)) + '</td></tr>' +
        '<tr><td>On the balance of ' + H.inr(balance) + ' at 60%</td><td>' + H.inr(balance * 0.60) + '</td></tr>' +
        '<tr><td>Remuneration allowed: lower of ' + H.inr(rem) + ' paid to working partners and the limit' + (nonw ? '; ' + H.inr(nonw) + ' to non-working partners is never allowed' : '') + '</td><td>' + H.inr(remAllowed) + '</td></tr>' +
        '</tbody></table></div>' +
        (deed ? '' : '<p class="note" id="nodeed">Nothing is deductible: section 35(e)(ii) disallows remuneration and interest that the partnership deed for the period does not authorise, so the whole ' + H.inr(rem + nonw + int) + ' is added back.</p>') +
        '<p class="tiny">Source: section 35(e)(i) to (v) of the Income-tax Act, 2025 (Gazette of India CG-DL-E-22082025-265620, read 11 December 2026), which carries forward section 40(b) of the 1961 Act. The partner is taxed on the remuneration and interest the firm is allowed; the disallowed part is taxed in the firm. Interest paid to a partner who holds the capital for someone else is counted as the Act directs in clause (iv).</p>';
    });
  },
  explainer: `
<h2>Why there is a limit</h2>
<p>A partnership firm and an LLP pay tax on their own profit at 30%, and the partners pay tax on the salary and interest they draw from it, while the share of profit itself is exempt in their hands. Without a cap, a firm could turn all of its profit into partner salary and shift it to partners in lower brackets. Section 35(e) of the Income-tax Act, 2025, the successor to section 40(b), therefore allows the deduction only within limits and only when the deed authorises the payment.</p>
<span class="formula">Limit = max(₹3,00,000, 90% × first ₹6,00,000 of book profit) + 60% × balance; interest capped at 12% simple per year; book profit = net profit (after the interest cap) + partner remuneration deducted</span>
<h3>The four conditions</h3>
<p>First, remuneration is deductible only when paid to a working partner, an individual actively engaged in the firm’s business; anything paid to a sleeping partner is disallowed in full. Second, the deed in force for the period must authorise both the remuneration and the interest; a deed signed later cannot cure an earlier payment. Third, the aggregate remuneration to all working partners is capped by the slab: on the first ₹6,00,000 of book profit, or where there is a loss, the higher of ₹3,00,000 and 90% of the book profit; on the rest, 60%. A firm with a loss can still deduct up to ₹3,00,000. Fourth, interest to any partner is capped at 12% simple a year on the capital or loan it is paid on.</p>
<h3>Book profit</h3>
<p>Clause (v) defines book profit as the net profit shown in the profit and loss account, computed under Chapter IV-D, increased by the remuneration to all partners if it was deducted in arriving at that profit. Because the computation is under Chapter IV-D, the excess interest above 12% is already added back before the remuneration limit is worked out, which is why this page adds the disallowed interest first. Brought-forward losses and Chapter VIII deductions do not enter the book profit; it is the current year’s business figure.</p>
<h3>Where the money goes</h3>
<p>The allowed remuneration and interest are deducted by the firm and taxed as business income in the partner’s hands, alongside anything the TDS Table now deducts at 10% on partner payments above ₹20,000 (see the <a href="/tds-rate-finder/">TDS rate finder</a>). The disallowed part stays in the firm’s income and is taxed there; the partner does not pay tax on it again.</p>
<h3>What this does not do</h3>
<p>It does not compute the firm’s tax, surcharge or alternate minimum tax, does not apply the presumptive schemes, where the remuneration is not separately deductible, and treats the whole of the remuneration entered as paid to working partners unless you move part of it to the non-working field.</p>`,
  faq: [
    { q: 'The firm made a loss. Can it still pay partner salary?', a: '<p>It can pay what the deed says, and it can deduct up to ₹3,00,000 in total to working partners even in a loss year, because the first slab is ₹3,00,000 or 90% of book profit, whichever is higher.</p>' },
    { q: 'Is the 12% interest cap per partner or overall?', a: '<p>Per partner, on the capital or loan that partner has with the firm, as authorised by the deed. If the deed says 15%, the 3% excess is disallowed to the firm but still taxable for the partner only to the extent allowed to the firm.</p>' },
    { q: 'Does the limit apply to an LLP?', a: '<p>Yes. An LLP is a firm for income tax, and section 35(e) applies to it in the same way, including the working partner condition.</p>' },
    { q: 'What if the deed is silent on remuneration?', a: '<p>Then none of it is deductible under clause (ii), whatever the book profit. Amend the deed before the period the payment relates to, not after.</p>' },
  ],
};
