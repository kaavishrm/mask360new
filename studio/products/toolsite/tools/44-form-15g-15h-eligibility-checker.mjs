import taxEngine from './lib/income-tax.mjs';
export default {
  slug: 'form-15g-15h-eligibility-checker',
  title: 'Form 15G and 15H Eligibility Checker FY 2026-27',
  h1: 'Form 15G and 15H Eligibility Checker: can you ask the bank not to deduct TDS this year?',
  summary: 'Enter who you are, the interest or other income the declaration covers and your other income, and see whether section 393(6) of the Income-tax Act, 2025 lets you give the no-deduction declaration, with the estimated tax and the exemption limit it is tested against.',
  description: 'Free Form 15G and 15H eligibility checker for FY 2026-27 under section 393(6) of the Income-tax Act, 2025. Checks the two conditions: tax on estimated total income must be nil, and for anyone under 60 the covered income must not exceed the basic exemption limit (₹4,00,000 in the new regime, ₹2,50,000 in the old). Covers bank and other interest, dividend, mutual fund income, rent, insurance commission, life insurance payouts and provident fund withdrawals.',
  category: 'tax',
  related: ['tds-rate-finder', 'fd-calculator', 'income-tax-calculator', 'advance-tax-calculator'],
  intro: 'Banks deduct 10% from deposit interest above ₹50,000 a year (₹1,00,000 for senior citizens) unless you hand in a declaration that your tax for the year will be nil. From FY 2026-27 the rule is section 393(6) of the new Act, and it has a catch for people under 60: the income you are declaring must also stay within the basic exemption limit. This checker runs both tests.',
  lib: [taxEngine],
  tool: `
<form id="f">
  <div class="grid">
    <label>Who is giving the declaration<select name="who"><option value="0">Resident individual under 60</option><option value="1">Resident individual aged 60 to 79</option><option value="2">Resident individual aged 80 or more</option><option value="huf">HUF, trust, AOP or other person (not a company or firm)</option><option value="nr">Non-resident</option><option value="co">Company or firm</option></select></label>
    <label>Regime<select name="regime"><option value="new">New regime (default)</option><option value="old">Old regime</option></select></label>
    <label>Income the declaration covers<select name="kind"><option value="bank">Interest from a bank, co-operative bank or post office</option><option value="sec">Interest on securities</option><option value="oth">Other interest (company deposits, loans)</option><option value="div">Dividend</option><option value="mf">Income from mutual fund units</option><option value="rent">Rent paid by a company, firm or other specified person</option><option value="ins">Insurance commission</option><option value="lic">Life insurance policy payout (taxable part)</option><option value="pf">Accumulated provident fund balance paid early</option></select></label>
    <label>That income expected in the year, from all payers (₹)<input type="number" name="cov" value="300000" min="0" step="10000"></label>
    <label>All other income in the year: pension, salary, rent, business and so on (₹)<input type="number" name="oth" value="600000" min="0" step="10000"></label>
    <label id="l-ded">Deductions you will claim under Chapter VIII (old regime only) (₹)<input type="number" name="ded" value="0" min="0" step="10000"></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H, T = taxEngine();
    H.bind('f', (f) => {
      const who = f.elements.who.value, isNew = f.elements.regime.value === 'new', kind = f.elements.kind.value;
      const cov = H.val(f, 'cov'), oth = H.val(f, 'oth'), ded = isNew ? 0 : H.val(f, 'ded');
      document.getElementById('l-ded').style.display = isNew ? 'none' : '';
      const age = who === '1' ? 1 : who === '2' ? 2 : 0, senior = who === '1' || who === '2';
      const total = Math.max(0, cov + oth - ded);
      const r = T.compute(total, isNew, age, '2026-27');
      const limit = isNew ? 400000 : age === 2 ? 500000 : age === 1 ? 300000 : 250000;
      const form = senior ? '15H' : '15G';
      const fails = [];
      if (who === 'co') fails.push('a company or a firm cannot give the declaration (section 393(6), Table serial number 2 excludes them)');
      if (who === 'nr') fails.push('the declaration is open only to a resident individual (serial number 1) or another resident person that is not a company or firm (serial number 2)');
      if (who === 'huf' && kind === 'div') fails.push('a person other than an individual may declare only for serial numbers 1.C(a) to (f); dividend is (g) and is open to individuals alone');
      if (r.total > 0) fails.push('tax on the estimated total income of ' + H.inr(total) + ' is ' + H.inr(Math.round(r.total)) + ', not nil');
      if (!senior && cov > limit) fails.push('the income covered (' + H.inr(cov) + ') exceeds the maximum amount not chargeable to tax (' + H.inr(limit) + '), which the Note to section 393(6) requires for anyone who is not 60 or older');
      const out = document.getElementById('out');
      out.innerHTML = '<div class="big"><div class="stat best' + (fails.length ? ' warn' : '') + '"><b>' + (fails.length ? 'Not eligible' : 'Eligible: Form ' + form) + '</b><span>' + (fails.length ? 'TDS will be deducted at the Table rate' : 'Give the declaration in duplicate to each payer; no TDS') + '</span></div>' +
        '<div class="stat" id="tax"><b>' + H.inr(Math.round(r.total)) + '</b><span>Tax on estimated total income of ' + H.inr(total) + (r.rebate ? ' after the section 156 rebate' : '') + '</span></div>' +
        '<div class="stat" id="limit"><b>' + H.inr(limit) + '</b><span>Maximum amount not chargeable to tax' + (senior ? ' (not a test for a senior citizen)' : '') + '</span></div></div>' +
        (fails.length ? '<ul class="note" id="fails">' + fails.map((x) => '<li>' + x.charAt(0).toUpperCase() + x.slice(1) + '.</li>').join('') + '</ul>' : '<p class="note" id="ok">Both tests pass: tax on your estimated total income is nil' + (senior ? ', which is the only test for a senior citizen' : ', and the covered income is within the exemption limit') + '. Give a fresh declaration each tax year and to each payer separately; the payer sends a copy to the Commissioner by the 7th of the next month (section 393(7)).</p>') +
        '<p class="tiny">Source: section 393(6) and (7) of the Income-tax Act, 2025 and the Note to its Table (Gazette of India CG-DL-E-22082025-265620, read 11 December 2026); tax computed with the FY 2026-27 slabs and the section 156 rebate as in the income tax calculator. The Act leaves the form to the rules; Form 15G and Form 15H are the names used until 31 March 2026 and this page assumes the banks keep them. A false declaration is an offence, so estimate the whole year honestly.</p>';
    });
  },
  explainer: `
<h2>What the declaration does</h2>
<p>Tax deducted at source is only a prepayment, but for a retired person living on deposit interest or a student with a small income it is money locked up until a refund arrives. Section 393(6) of the Income-tax Act, 2025 lets certain people hand the payer a written declaration, in duplicate, that the tax on their estimated total income for the year will be nil. Once the payer has it, no tax is deducted from the income it covers. The 1961 Act did the same through section 197A, with Form 15G for people under 60 and Form 15H for senior citizens, and those names are what banks still use.</p>
<span class="formula">Eligible if tax on (covered income + other income − old-regime deductions) is nil after the rebate; and, if under 60, covered income ≤ basic exemption (₹4,00,000 new regime)</span>
<h3>Who may declare, and for what</h3>
<p>Serial number 1 of the Table covers a resident individual, for interest of every kind in serial numbers 5(i) to (iii), dividend, income from mutual fund units, rent paid by a specified person under serial number 2(ii), insurance commission, the taxable part of a life insurance payout and an early withdrawal of a provident fund balance under section 392(7). Serial number 2 extends the same list, minus dividend, to any other person that is not a company or a firm, which in practice means an HUF, a trust or an association of persons. A non-resident cannot declare, and neither can a company or a firm.</p>
<h3>The two tests</h3>
<p>The first test applies to everyone: the tax on the estimated total income of the year must be nil. Under the new regime the section 156 rebate makes tax nil up to a total income of ₹12,00,000, so most retirees with pension and interest together under that figure pass. Under the old regime the rebate stops at ₹5,00,000. The second test comes from the Note to the sub-section and applies to anyone who is not 60 or older at any time in the year: the aggregate of the covered income expected in the year must not exceed the maximum amount not chargeable to tax, which is ₹4,00,000 in the new regime and ₹2,50,000 in the old. So a 35-year-old with ₹4,50,000 of interest and no other income owes no tax but still cannot give Form 15G; the bank deducts and the refund comes with the return.</p>
<h3>Practicalities</h3>
<p>The declaration is per payer and per year, and the payer must deliver one copy to the Commissioner by the 7th of the month after receiving it. Estimate the whole year, including interest that will accrue after the declaration. If the estimate turns out wrong the tax is still due with the return, and a knowingly false declaration is an offence. The <a href="/tds-rate-finder/">TDS rate finder</a> shows what is deducted without a declaration and the <a href="/fd-calculator/">FD calculator</a> shows the interest a deposit will earn.</p>
<h3>What this does not do</h3>
<p>It does not handle the special rows for securitisation trusts or specified senior citizens, income taxed at special rates, or a lower-deduction certificate, which is the route for people who fail these tests but have little tax to pay.</p>`,
  faq: [
    { q: 'Is Form 15H only about age?', a: '<p>Age gets you the lighter test. A resident aged 60 or more needs only nil tax on estimated total income; the second test on the covered income does not apply. Under 60 you need both.</p>' },
    { q: 'My interest is ₹5 lakh and my tax is nil under the new regime. Why am I not eligible?', a: '<p>Because the Note to section 393(6) requires the covered income of a person under 60 to stay within the maximum amount not chargeable to tax, ₹4,00,000 in the new regime. The bank deducts 10% and you claim the refund in your return.</p>' },
    { q: 'Do I give one form or one per bank?', a: '<p>One to each payer, each year, covering the whole year’s income from that payer. Add up all of them when you estimate your total income.</p>' },
    { q: 'Can an HUF give the declaration?', a: '<p>Yes, under serial number 2, for interest, mutual fund income, rent, insurance commission, life insurance payouts and provident fund balances, but not for dividend. A company or a firm cannot.</p>' },
  ],
};
