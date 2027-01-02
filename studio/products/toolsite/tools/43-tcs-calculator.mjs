export default {
  slug: 'tcs-calculator',
  title: 'TCS Calculator (Income-tax Act, 2025)',
  h1: 'TCS Calculator: tax collected at source on foreign remittances, tour packages, cars above ₹10 lakh, scrap, liquor, timber and minerals',
  summary: 'Pick the receipt, enter the amount, and see the tax the seller or bank must collect under section 394 of the Income-tax Act, 2025, the exemptions that switch it off and the higher rate when the buyer has no PAN.',
  description: 'Free TCS calculator for FY 2026-27 under section 394 of the Income-tax Act, 2025. Computes tax collected at source on remittances under the Liberalised Remittance Scheme (5% for education or medical treatment, 20% otherwise, above ₹10 lakh), overseas tour packages (5% up to ₹10 lakh, 20% above), motor vehicles above ₹10 lakh (1%), scrap, liquor, tendu leaves, timber, forest produce, coal and minerals, and parking lots, toll plazas, mines and quarries, with the manufacturing declaration, education loan and no-PAN rules.',
  category: 'tax',
  related: ['tds-rate-finder', 'advance-tax-calculator', 'income-tax-calculator', 'gst-calculator'],
  intro: 'Tax collected at source is the mirror of TDS: the seller or the bank adds tax to what you pay and deposits it against your PAN. Section 394 of the new Act lists nine kinds of receipt. Pick yours and enter the amount to see what will be collected and whether a declaration or exemption switches it off.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Receipt<select name="kind">
      <option value="lrs">Foreign remittance under the Liberalised Remittance Scheme</option>
      <option value="tour">Overseas tour programme package</option>
      <option value="car">Sale of a motor vehicle</option>
      <option value="scrap">Sale of scrap</option>
      <option value="liquor">Sale of alcoholic liquor for human consumption</option>
      <option value="tendu">Sale of tendu leaves</option>
      <option value="timber">Sale of timber or other forest produce under a forest lease</option>
      <option value="mineral">Sale of coal, lignite or iron ore</option>
      <option value="toll">Lease or licence of a parking lot, toll plaza, mine or quarry</option>
    </select></label>
    <label id="l-purpose">Purpose of the remittance<select name="purpose"><option value="other">Investment, gifts, maintenance of relatives, travel or anything else</option><option value="edu">Education</option><option value="med">Medical treatment</option></select></label>
    <label>Amount, or total for the year from this buyer or remitter (₹)<input type="number" name="amt" value="2500000" min="0" step="10000"></label>
  </div>
  <div class="options" style="display:block">
    <label class="chk"><input type="checkbox" name="pan" checked> The buyer or remitter has furnished a valid PAN</label>
    <label class="chk" id="l-loan"><input type="checkbox" name="loan"> The money remitted is an education loan from a financial institution</label>
    <label class="chk" id="l-tds"><input type="checkbox" name="tds"> The buyer has already deducted TDS on this payment under another provision</label>
    <label class="chk" id="l-decl"><input type="checkbox" name="decl"> The buyer has given the written declaration that the goods are for manufacturing, processing or generating power, not trading</label>
    <label class="chk" id="l-seller"><input type="checkbox" name="seller"> The tour seller has already collected TCS on this amount</label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const show = (id, on) => { document.getElementById(id).style.display = on ? '' : 'none'; };
    H.bind('f', (f) => {
      const k = f.elements.kind.value, purpose = f.elements.purpose.value, amt = H.val(f, 'amt');
      const pan = f.elements.pan.checked, loan = f.elements.loan.checked, tds = f.elements.tds.checked, decl = f.elements.decl.checked, seller = f.elements.seller.checked;
      show('l-purpose', k === 'lrs'); show('l-loan', k === 'lrs'); show('l-tds', k === 'lrs' || k === 'tour'); show('l-decl', ['scrap', 'liquor', 'tendu', 'timber', 'mineral'].includes(k)); show('l-seller', k === 'lrs');
      const flat = { scrap: [0.01, '4', 'Seller'], liquor: [0.01, '1', 'Seller'], tendu: [0.05, '2', 'Seller'], timber: [0.02, '3', 'Seller'], mineral: [0.01, '5', 'Seller'], toll: [0.02, '9', 'Licensor or lessor'] };
      let tax = 0, rateText, sl, who, how, off = '', rows = [];
      const pct = (x) => +(x * 100).toFixed(2);
      const noPan = (r) => pan ? r : Math.min(0.20, Math.max(2 * r, 0.05));
      if (k === 'lrs') {
        const r = purpose === 'other' ? 0.20 : 0.05, eff = noPan(r), excess = Math.max(0, amt - 1000000);
        sl = '7'; who = 'Authorised dealer (the bank)'; rateText = pct(eff) + '%';
        how = 'Collected on the remittance, or the year’s aggregate, exceeding ₹10 lakh: ' + pct(eff) + '% of ' + H.inr(excess) + ' (' + (purpose === 'other' ? '20% for purposes other than education or medical treatment' : '5% for education or medical treatment') + ').';
        if (loan) off = 'No collection: the amount is an education loan from a financial institution (section 394(4)(b)).';
        else if (seller) off = 'No collection by the bank on an amount on which the tour seller has already collected tax (section 394(4)(a)).';
        else if (tds) off = 'No collection: the remitter has deducted TDS under another provision (section 394(5)).';
        else tax = excess * eff;
        rows = [['Up to ₹10,00,000', 'Nil'], ['Above ₹10,00,000, education or medical', pct(noPan(0.05)) + '%'], ['Above ₹10,00,000, any other purpose', pct(noPan(0.20)) + '%']];
      } else if (k === 'tour') {
        const r1 = noPan(0.05), r2 = noPan(0.20), lo = Math.min(amt, 1000000), hi = Math.max(0, amt - 1000000);
        sl = '8'; who = 'Seller of the package'; rateText = pct(r1) + '% then ' + pct(r2) + '%';
        how = 'Collected on the whole price in two slabs: ' + pct(r1) + '% of the first ' + H.inr(lo) + ' and ' + pct(r2) + '% of the ' + H.inr(hi) + ' above ₹10 lakh (travel, hotel, boarding and similar costs included).';
        if (tds) off = 'No collection: the buyer has deducted TDS under another provision (section 394(5)).'; else tax = lo * r1 + hi * r2;
        rows = [['First ₹10,00,000 of the year’s packages', pct(r1) + '%'], ['Amount above ₹10,00,000', pct(r2) + '%']];
      } else if (k === 'car') {
        const eff = noPan(0.01); sl = '6'; who = 'Seller'; rateText = pct(eff) + '%';
        if (amt > 1000000) { tax = amt * eff; how = 'Collected at ' + pct(eff) + '% on the whole consideration of ' + H.inr(amt) + ' because it exceeds ₹10 lakh.'; } else how = 'The consideration does not exceed ₹10 lakh, so nothing is collected.';
        rows = [['Consideration up to ₹10,00,000', 'Nil'], ['Consideration above ₹10,00,000', pct(eff) + '% of the whole price']];
      } else {
        const [r, s, w] = flat[k], eff = noPan(r); sl = s; who = w; rateText = pct(eff) + '%';
        how = 'Collected at ' + pct(eff) + '% of ' + H.inr(amt) + ' at debit or receipt, whichever is earlier; there is no threshold.';
        if (decl && k !== 'toll') off = 'No collection: a resident buyer who declares in the prescribed form that the goods are for manufacturing, processing, producing articles or generating power, and not for trading, is exempt (section 394(2)). The seller files a copy of the declaration by the 7th of the next month.'; else tax = amt * eff;
        rows = [['Any amount', pct(eff) + '%']];
      }
      const panNote = pan ? '' : ' Without a valid PAN the rate is the higher of twice the Table rate and 5%, capped at 20% (section 397(2)(b)(ii)).';
      const out = document.getElementById('out');
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + (off ? 'Nil' : H.inr(tax)) + '</b><span>' + (off ? 'Exempt on these facts' : 'Tax collected at source on ' + H.inr(amt)) + '</span></div>' +
        '<div class="stat" id="rate"><b>' + rateText + '</b><span>Rate, serial number ' + sl + '</span></div>' +
        '<div class="stat" id="who"><b>' + who + '</b><span>Collects the tax</span></div></div>' +
        '<p class="note" id="how">' + (off || how) + panNote + ' The amount collected appears against the buyer’s PAN in Form 26AS and is credited against the buyer’s own income tax.</p>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Band</th><th>Rate</th></tr></thead><tbody>' + rows.map((x) => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>').join('') + '</tbody></table></div>' +
        '<p class="tiny">Source: section 394(1) Table and sub-sections (2) to (5), and section 397(2)(b)(ii), of the Income-tax Act, 2025 (Gazette of India CG-DL-E-22082025-265620, read 10 December 2026). Remittances are read as taxed on the amount exceeding ten lakh rupees, following the words of serial number 7. Any goods the Central Government notifies under serial number 6(b) are outside this tool.</p>';
    });
  },
  explainer: `
<h2>What tax collected at source is</h2>
<p>TDS is cut from money you receive; TCS is added to money you pay. Section 394 of the Income-tax Act, 2025, in force from 1 April 2026, lists nine receipts on which the seller, licensor or authorised dealer must collect income tax from the buyer at the time of debiting the amount or receiving it, whichever is earlier, and deposit it against the buyer’s PAN. The buyer sees it in Form 26AS and sets it off against the tax on their own return, or claims a refund. The collection is a cash-flow cost, not a final tax.</p>
<span class="formula">TCS = amount × Table rate; remittances: rate × (amount above ₹10 lakh); tour packages: 5% of the first ₹10 lakh + 20% of the rest; cars: 1% of the whole price once it exceeds ₹10 lakh</span>
<h3>The nine rows</h3>
<p>Liquor, scrap and coal, lignite or iron ore carry 1%; timber and other forest produce under a forest lease 2%; tendu leaves 5%. These five have no threshold, but a resident buyer who uses the goods for manufacturing, processing, producing articles or generating power, and not for trading, can give a written declaration in duplicate and nothing is collected; the seller sends one copy to the Commissioner by the 7th of the following month. A motor vehicle attracts 1% of the whole consideration once that exceeds ₹10 lakh. Remittances under the Liberalised Remittance Scheme above ₹10 lakh in a year attract 5% where the purpose is education or medical treatment and 20% for everything else, such as investing abroad, gifts or maintenance. An overseas tour package attracts 5% on the first ₹10 lakh of the year’s packages and 20% above that, on the whole price including travel and hotels. Use of a parking lot, toll plaza, mine or quarry for business carries 2%, except mining of mineral oil, petroleum and gas.</p>
<h3>Exemptions</h3>
<p>Sub-section (4) stops the bank collecting on a remittance that is an education loan from a financial institution, or on an amount on which the tour seller has already collected. Sub-section (5) stops both the bank and the tour seller where the buyer is liable to deduct TDS under another provision and has done so. The manufacturing declaration under sub-section (2) applies only to the first five rows of goods.</p>
<h3>No PAN</h3>
<p>Section 397(2)(b)(ii) says that if the buyer does not furnish a valid PAN, tax is collected at the higher of twice the Table rate and 5%, but never above 20%. Scrap goes from 1% to 5%; tendu leaves from 5% to 10%; a 20% remittance stays at 20%.</p>
<h3>What this does not do</h3>
<p>It does not cover goods the Central Government may notify under serial number 6(b), the special rows for non-residents, lower-collection certificates, or the GST that a marketplace collects, which is a different tax. For the deduction side use the <a href="/tds-rate-finder/">TDS rate finder</a>.</p>`,
  faq: [
    { q: 'I am sending ₹30 lakh abroad to buy shares. How much TCS?', a: '<p>20% of the ₹20 lakh above the ₹10 lakh limit, so ₹4,00,000, collected by the bank under serial number 7 and credited to your PAN. You claim it in your return.</p>' },
    { q: 'Is TCS on a foreign education remittance always 5%?', a: '<p>Only above ₹10 lakh in the year, and only if the money is not an education loan from a financial institution; a loan-funded remittance is fully exempt under section 394(4)(b).</p>' },
    { q: 'Is the 1% on a car charged on the full price or the excess?', a: '<p>On the whole consideration. Serial number 6 applies once the sale consideration exceeds ₹10 lakh, and the 1% is of the entire amount, so a ₹15 lakh car carries ₹15,000.</p>' },
    { q: 'Can I get the TCS back?', a: '<p>Yes. It is a credit against your own tax, like TDS. If your tax for the year is lower than the amount collected, the balance comes back as a refund when you file your return.</p>' },
  ],
};
