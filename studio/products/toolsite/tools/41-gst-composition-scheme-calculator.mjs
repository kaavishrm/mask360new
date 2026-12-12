export default {
  slug: 'gst-composition-scheme-calculator',
  title: 'GST Composition Scheme Calculator',
  h1: 'GST Composition Scheme Calculator: are you eligible, what tax you pay each quarter, and when CMP-08 and GSTR-4 are due',
  summary: 'Pick your business type and State, enter the turnover, and see the composition rate (1%, 5% or 6%), the quarterly tax, the eligibility checks and the filing dates.',
  description: 'Free GST composition scheme calculator for India. Check eligibility under section 10 of the CGST Act (₹1.5 crore limit, ₹75 lakh in eight north-eastern and hill States, ₹50 lakh for service providers, excluded goods, no inter-State or e-commerce supplies), compute the quarterly tax at 1% for manufacturers and traders, 5% for restaurants and 6% for service providers, and see the CMP-08 and GSTR-4 due dates.',
  category: 'tax',
  related: ['gst-calculator', 'gst-late-fee-and-interest-calculator', 'bill-of-supply-generator'],
  intro: 'The composition scheme trades input tax credit and inter-State sales for a flat rate on turnover and four simple quarterly statements. Choose what you do and where, enter the turnover, and the calculator says whether you qualify, what the quarter costs and when it is due.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Business<select name="kind"><option value="trader">Trader or other supplier of goods</option><option value="mfr">Manufacturer</option><option value="rest">Restaurant or caterer (no alcohol)</option><option value="svc">Service provider (section 10(2A))</option></select></label>
    <label>State<select name="st"><option value="n">Any other State or Union territory</option><option value="s">Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura or Uttarakhand</option></select></label>
    <label>Aggregate turnover in the previous financial year (₹)<input type="number" name="prev" value="9000000" min="0" step="100000"></label>
    <label>Turnover in the State this quarter (₹) <span class="hint">Taxable supplies for a trader; all supplies for the others</span><input type="number" name="q" value="2000000" min="0" step="10000"></label>
    <label id="l-svc">Services supplied in the previous year (₹) <span class="hint">Goods dealers may supply services up to 10% of turnover or ₹5 lakh, whichever is higher</span><input type="number" name="svc" value="0" min="0" step="10000"></label>
  </div>
  <div class="options" style="display:block">
    <label class="chk"><input type="checkbox" name="inter"> I make inter-State outward supplies</label>
    <label class="chk"><input type="checkbox" name="ecom"> I sell services through an e-commerce operator that collects tax at source</label>
    <label class="chk"><input type="checkbox" name="excl"> I manufacture ice cream, pan masala, aerated water, tobacco products or bricks</label>
    <label class="chk"><input type="checkbox" name="casual"> I am a casual or non-resident taxable person</label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const kind = f.elements.kind.value, special = f.elements.st.value === 's', prev = H.val(f, 'prev'), q = H.val(f, 'q'), svc = H.val(f, 'svc');
      const inter = f.elements.inter.checked, ecom = f.elements.ecom.checked, excl = f.elements.excl.checked, casual = f.elements.casual.checked;
      document.getElementById('l-svc').style.display = kind === 'svc' || kind === 'rest' ? 'none' : '';
      const out = document.getElementById('out');
      const limit = kind === 'svc' ? 5000000 : special ? 7500000 : 15000000;
      const rate = kind === 'rest' ? 0.05 : kind === 'svc' ? 0.06 : 0.01;
      const svcCap = Math.max(prev * 0.10, 500000);
      const fails = [];
      if (prev > limit) fails.push('aggregate turnover of ' + H.inr(prev) + ' in the previous year is above the ' + H.inr(limit) + ' limit' + (kind === 'svc' ? ' for the service providers’ scheme' : special ? ' for your State' : ''));
      if (inter) fails.push('inter-State outward supplies are not allowed (section 10(2)(c))');
      if (ecom) fails.push('services through an e-commerce operator collecting tax at source are not allowed (section 10(2)(d))');
      if (excl && kind === 'mfr') fails.push('manufacturers of ice cream, pan masala, aerated water, tobacco and the notified bricks are excluded (Notification 14/2019)');
      if (casual) fails.push('casual and non-resident taxable persons are excluded (section 10(2)(f))');
      if ((kind === 'trader' || kind === 'mfr') && svc > svcCap) fails.push('services of ' + H.inr(svc) + ' exceed the allowance of ' + H.inr(svcCap) + ' (10% of turnover or ₹5 lakh, whichever is higher)');
      const tax = q * rate;
      const kindLabel = { trader: 'traders and other suppliers of goods, 1% of the turnover of taxable supplies in the State', mfr: 'manufacturers, 1% of the turnover in the State', rest: 'restaurants and caterers (Schedule II, paragraph 6(b)), 5% of the turnover in the State', svc: 'service providers under section 10(2A), 6% of the turnover in the State' }[kind];
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + (fails.length ? 'Not eligible' : 'Eligible') + '</b><span>' + (fails.length ? 'Composition scheme not available on these facts' : 'Composition scheme available; limit ' + H.inr(limit)) + '</span></div>' +
        '<div class="stat" id="tax"><b>' + H.inr(tax) + '</b><span>Tax for the quarter at ' + (rate * 100) + '% (CGST ' + H.inr(tax / 2) + ' + SGST ' + H.inr(tax / 2) + ')</span></div>' +
        '<div class="stat" id="rate"><b>' + (rate * 100) + '%</b><span>Rate for ' + kindLabel.split(',')[0] + '</span></div></div>' +
        (fails.length ? '<ul class="note" id="fails">' + fails.map((x) => '<li>' + x.charAt(0).toUpperCase() + x.slice(1) + '.</li>').join('') + '</ul>' : '<p class="note" id="ok">Rate: ' + kindLabel + '. The option lapses from the day turnover in the year crosses ' + H.inr(limit) + '. You cannot collect tax from customers or take input tax credit, so the ' + H.inr(tax) + ' comes out of your margin; issue a bill of supply, not a tax invoice.</p>') +
        '<div class="tbl-wrap"><table><thead><tr><th>Filing</th><th>Due</th></tr></thead><tbody><tr><td>CMP-08 statement and payment for each quarter</td><td>18th of the month after the quarter (18 July, 18 October, 18 January, 18 April)</td></tr><tr><td>GSTR-4 annual return</td><td>30 June after the financial year (from FY 2024-25; earlier 30 April)</td></tr></tbody></table></div>' +
        '<p class="tiny">Source: section 10(1), (2), (2A), (3) and (4) of the CGST Act (rates are the central tax under rule 7 of the CGST Rules as substituted by Notification 50/2020-Central Tax, with the State levying the same again), Notification 14/2019-Central Tax of 7 March 2019 for the ₹1.5 crore and ₹75 lakh limits and the excluded goods (aerated water added by 43/2019, bricks by 04/2022 and 16/2022), and rule 62 for the CMP-08 and GSTR-4 dates (GSTR-4 to 30 June by Notification 12/2024), all read in the taxcode.in reproductions on 9 December 2026. Aggregate turnover is all-India, across all GSTINs under one PAN.</p>';
    });
  },
  explainer: `
<h2>What the composition scheme is</h2>
<p>Section 10 of the CGST Act lets a small taxpayer pay GST as a flat percentage of turnover instead of charging tax on each sale and claiming credit on purchases. The price is that the dealer cannot collect tax from customers, cannot take input tax credit, cannot sell outside the State, and must issue a bill of supply rather than a tax invoice. In return the compliance shrinks to a quarterly statement with payment in CMP-08 and one annual return in GSTR-4. The scheme suits a shop, a small manufacturer or a restaurant selling locally to consumers who cannot use credit anyway; it suits a business selling to other registered businesses badly, because they lose the credit they would have had.</p>
<span class="formula">Quarterly tax = turnover in the State for the quarter × rate (1% goods, 5% restaurants, 6% services), half CGST and half SGST, paid with CMP-08 by the 18th of the next month</span>
<h3>Limits and rates</h3>
<p>The scheme is open to a taxpayer whose aggregate turnover in the previous financial year did not exceed ₹1.5 crore, or ₹75 lakh in Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura and Uttarakhand, under Notification 14/2019 issued under the proviso to section 10(1). Manufacturers pay 1 percent of turnover in the State, other suppliers of goods 1 percent of the turnover of taxable supplies, and restaurants and caterers not serving alcohol 5 percent, in each case half as central tax under rule 7 and half as State tax. A goods dealer may also supply services up to 10 percent of the previous year’s turnover or ₹5 lakh, whichever is higher. Service providers and mixed suppliers who do not fit that are covered by section 10(2A), inserted from 1 January 2020, with a ₹50 lakh limit and a 6 percent rate.</p>
<h3>Who is kept out</h3>
<p>Section 10(2) bars anyone making inter-State outward supplies, supplying services through an e-commerce operator that collects tax at source, dealing in goods not leviable to GST, or registered as a casual or non-resident taxable person. Manufacturers of ice cream and other edible ice, pan masala, aerated water, tobacco and tobacco substitutes, and the bricks and tiles added in 2022 are excluded by notification. The option lapses from the day turnover in the year crosses the limit, and from then on the dealer must register normally, charge tax and file the regular returns.</p>
<h3>The paperwork</h3>
<p>CMP-08 is due by the 18th of the month after each quarter with the tax; GSTR-4 is the annual return, due by 30 June after the financial year from FY 2024-25 onward under the proviso added to rule 62 by Notification 12/2024, having been 30 April before. The <a href="/bill-of-supply-generator/">bill of supply generator</a> produces the document a composition dealer must issue, and the <a href="/gst-late-fee-and-interest-calculator/">late fee calculator</a> covers the cost of missing these dates.</p>
<h3>What this does not do</h3>
<p>It does not compare the scheme against regular registration for your margins, which depends on how much input tax credit you would otherwise claim and whether your customers can use credit; it does not cover reverse-charge purchases, on which a composition dealer still pays tax at the normal rate; and it uses the central tax figures with the State half assumed equal, which is the position in every State.</p>`,
  faq: [
    { q: 'Can a composition dealer charge GST on the bill?', a: '<p>No. Section 10(4) bars collecting tax from the recipient and taking input tax credit. The dealer issues a bill of supply that says composition taxable person, and the tax is paid out of the price.</p>' },
    { q: 'Can I sell online under the scheme?', a: '<p>Goods through an e-commerce operator are no longer barred since 1 October 2023, but services through an operator that collects tax at source are, and inter-State sales of any kind are not allowed, which rules out most marketplaces.</p>' },
    { q: 'What turnover counts toward the limit?', a: '<p>Aggregate turnover on an all-India basis across every registration under the same PAN, including exempt supplies and exports, in the previous financial year. The rate itself applies to turnover in the State.</p>' },
    { q: 'What happens when I cross the limit mid-year?', a: '<p>The option lapses from the day the limit is crossed. You must file the withdrawal form, start issuing tax invoices and charging GST, and file the regular monthly or quarterly returns from then on.</p>' },
  ],
};
