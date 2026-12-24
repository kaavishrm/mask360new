export default {
  slug: 'tds-rate-finder',
  title: 'TDS Rate Finder (Income-tax Act, 2025)',
  h1: 'TDS Rate Finder: the rate, the threshold and the amount to deduct for any payment to a resident from 1 April 2026',
  summary: 'Pick the kind of payment, say who is paying and who is receiving, enter the amount, and see the TDS rate, the threshold, whether tax must be deducted and how much, with the serial number of the section 393 Table it comes from.',
  description: 'Free TDS rate finder for FY 2026-27 under the Income-tax Act, 2025. Covers rent, contractors, professional and technical fees, commission, insurance commission, bank interest, interest on securities, dividend, mutual fund income, property purchase, compulsory acquisition, life insurance payouts, purchase of goods, business perquisites, e-commerce, virtual digital assets, lottery and game winnings, cash withdrawals and partner payments, with the higher rate when the payee has no PAN.',
  category: 'tax',
  related: ['tds-on-salary-calculator', 'advance-tax-calculator', 'income-tax-calculator', 'rent-receipt-generator'],
  intro: 'From 1 April 2026 the familiar section numbers (194C, 194J, 194-I and the rest) are gone. Every TDS rule for payments to residents now sits in one Table under section 393 of the Income-tax Act, 2025, and the thresholds for individuals and small firms depend on turnover tests in section 402. Pick the payment and the finder reads the Table for you.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Nature of payment<select name="kind">
      <option value="prof">Fees for professional or technical services, royalty, director fees</option>
      <option value="cont">Payment to a contractor (work or supply of labour)</option>
      <option value="comm">Commission or brokerage (not insurance)</option>
      <option value="rent">Rent</option>
      <option value="inscomm">Insurance commission</option>
      <option value="bankint">Interest from a bank, co-operative bank or post office</option>
      <option value="secint">Interest on securities</option>
      <option value="othint">Other interest (loan from a company, firm or other specified person)</option>
      <option value="div">Dividend</option>
      <option value="mf">Income from mutual fund units</option>
      <option value="prop">Purchase of immovable property (not agricultural land)</option>
      <option value="acq">Compensation on compulsory acquisition of immovable property</option>
      <option value="lic">Life insurance policy payout (taxable part)</option>
      <option value="goods">Purchase of goods</option>
      <option value="perq">Business benefit or perquisite</option>
      <option value="ecom">Sale through an e-commerce operator</option>
      <option value="vda">Transfer of a virtual digital asset</option>
      <option value="lottery">Winnings from lottery, puzzle, card game or other game</option>
      <option value="online">Net winnings from online games</option>
      <option value="horse">Winnings from horse races</option>
      <option value="lotcomm">Commission on sale of lottery tickets</option>
      <option value="cash">Cash withdrawal from a bank or post office</option>
      <option value="partner">Salary, remuneration, commission, bonus or interest paid by a firm to a partner</option>
    </select></label>
    <label id="l-payer">Who is paying<select name="payer"><option value="spec">A company, firm, LLP, trust, society, Government or an individual/HUF whose business turnover was above ₹1 crore (₹50 lakh for a profession) last year</option><option value="ind">An individual or HUF below those turnover limits (no tax audit)</option></select></label>
    <label id="l-payee">Who is receiving<select name="payee"><option value="ind">An individual or HUF</option><option value="other">A firm, LLP, company or any other person</option></select></label>
    <label id="l-sub">Type of fee<select name="sub"><option value="p">Professional services (legal, medical, accountancy, consultancy and so on)</option><option value="t">Technical services (not professional)</option><option value="d">Director’s fees or commission (not salary)</option><option value="r">Royalty</option><option value="f">Royalty for sale, distribution or exhibition of films</option><option value="c">Fees to a payee engaged only in running a call centre</option></select></label>
    <label id="l-amt">Amount paid or credited to this payee in the year (₹)<input type="number" name="amt" value="120000" min="0" step="1000"></label>
    <label id="l-single">Largest single payment in the year (₹)<input type="number" name="single" value="40000" min="0" step="1000"></label>
    <label id="l-rent">Monthly rent (₹)<input type="number" name="rent" value="60000" min="0" step="1000"></label>
    <label id="l-months">Months of rent paid this year<input type="number" name="months" value="12" min="1" max="12" step="1"></label>
    <label id="l-sdv">Stamp duty value of the property (₹)<input type="number" name="sdv" value="6500000" min="0" step="100000"></label>
    <label id="l-rentkind">What is rented<select name="rentkind"><option value="land">Land, building, factory, furniture or fittings</option><option value="mach">Plant, machinery or equipment</option></select></label>
  </div>
  <div class="options" style="display:block">
    <label class="chk"><input type="checkbox" name="pan" checked> The payee has furnished a valid PAN</label>
    <label class="chk" id="l-senior"><input type="checkbox" name="senior"> The depositor is a senior citizen (60 or above)</label>
    <label class="chk" id="l-coy"><input type="checkbox" name="coy"> The agent is a company</label>
    <label class="chk" id="l-big"><input type="checkbox" name="big" checked> The buyer’s turnover was above ₹10 crore in the previous year</label>
    <label class="chk" id="l-coop"><input type="checkbox" name="coop"> The account holder is a co-operative society</label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const show = (id, on) => { document.getElementById(id).style.display = on ? '' : 'none'; };
    H.bind('f', (f) => {
      const k = f.elements.kind.value, payer = f.elements.payer.value, payee = f.elements.payee.value, sub = f.elements.sub.value;
      const amt = H.val(f, 'amt'), single = H.val(f, 'single'), rent = H.val(f, 'rent'), months = Math.min(12, Math.max(1, H.val(f, 'months') || 1)), sdv = H.val(f, 'sdv');
      const pan = f.elements.pan.checked, senior = f.elements.senior.checked, coy = f.elements.coy.checked, big = f.elements.big.checked, coop = f.elements.coop.checked;
      show('l-payer', ['prof', 'cont', 'comm', 'rent', 'othint'].includes(k));
      show('l-payee', k === 'cont' && payer === 'spec');
      show('l-sub', k === 'prof' && payer === 'spec');
      show('l-amt', k !== 'rent');
      show('l-single', k === 'cont' && payer === 'spec');
      show('l-rent', k === 'rent'); show('l-months', k === 'rent'); show('l-rentkind', k === 'rent' && payer === 'spec');
      show('l-sdv', k === 'prop');
      show('l-senior', k === 'bankint'); show('l-coy', k === 'inscomm'); show('l-big', k === 'goods'); show('l-coop', k === 'cash');
      // r: rate, th: threshold on the year's aggregate, base: the sum tax is computed on, sl: serial number, how: words for the threshold
      let r, th, base = amt, sl, how, extra = '', applies, inforce = false, noPanFloor = 0.20;
      const thAgg = (t) => { th = t; how = 'when the amount or aggregate paid in the year exceeds ' + H.inr(t); applies = amt > t; };
      if (k === 'prof') {
        if (payer === 'ind') { r = 0.02; sl = '6(ii)'; thAgg(5000000); extra = 'An individual or HUF below the turnover limits deducts a flat 2% once payments for work, professional fees or commission to one payee cross ₹50 lakh in the year.'; }
        else { r = sub === 't' || sub === 'f' || sub === 'c' ? 0.02 : 0.10; sl = '6(iii)'; if (sub === 'd') { th = 0; how = 'on any amount (no threshold for a director’s remuneration that is not salary)'; applies = amt > 0; } else thAgg(50000); }
      } else if (k === 'cont') {
        if (payer === 'ind') { r = 0.02; sl = '6(ii)'; thAgg(5000000); }
        else { r = payee === 'ind' ? 0.01 : 0.02; sl = '6(i)'; th = 100000; how = 'when a single sum exceeds ₹30,000 or the aggregate for the year exceeds ₹1,00,000'; applies = single > 30000 || amt > 100000; extra = 'Where material is billed separately, tax is deducted on the invoice value excluding the material (Note to serial number 6(i)).'; }
      } else if (k === 'comm') {
        if (payer === 'ind') { r = 0.02; sl = '6(ii)'; thAgg(5000000); } else { r = 0.02; sl = '1(ii)'; thAgg(20000); }
      } else if (k === 'rent') {
        base = rent * months; applies = rent > 50000; th = 50000; how = 'when the rent exceeds ₹50,000 for a month or part of a month';
        if (payer === 'ind') { r = 0.02; sl = '2(i)'; extra = 'An individual or HUF without a tax audit deducts once, from the rent of the last month of the year or of the tenancy, and needs no TAN (section 397(1)(c)).'; }
        else { r = f.elements.rentkind.value === 'mach' ? 0.02 : 0.10; sl = '2(ii)'; }
      } else if (k === 'inscomm') { r = coy ? 0.10 : 0.02; inforce = true; sl = '1(i)'; thAgg(20000); }
      else if (k === 'bankint') { r = 0.10; inforce = true; sl = '5(ii)'; thAgg(senior ? 100000 : 50000); extra = 'The limit is ₹1,00,000 for a senior citizen and ₹50,000 for anyone else, counted per bank (per branch if the bank has no core banking). Form 15G or 15H stops the deduction where the depositor’s tax is nil.'; }
      else if (k === 'secint') { r = 0.10; inforce = true; sl = '5(i)'; thAgg(10000); }
      else if (k === 'othint') { r = 0.10; inforce = true; sl = '5(iii)'; if (payer === 'ind') { applies = false; th = 0; how = 'never, because only a specified person deducts under serial number 5(iii)'; extra = 'An individual or HUF below the turnover limits does not deduct tax on interest it pays.'; } else thAgg(10000); }
      else if (k === 'div') { r = 0.10; sl = '7'; th = 0; how = 'on any amount (threshold nil)'; applies = amt > 0; extra = 'Deducted by the company before paying the dividend.'; }
      else if (k === 'mf') { r = 0.10; sl = '4(i)'; thAgg(10000); }
      else if (k === 'prop') { r = 0.01; sl = '3(i)'; base = Math.max(amt, sdv); th = 5000000; how = 'when the consideration or the stamp duty value is ₹50 lakh or more'; applies = Math.max(amt, sdv) >= 5000000; extra = 'Tax is 1% of the higher of the consideration and the stamp duty value, deducted by every buyer, who needs no TAN (section 397(1)(c)). The ₹50 lakh test uses the total paid by all buyers to all sellers for the property (Note 1).'; }
      else if (k === 'acq') { r = 0.10; sl = '3(iii)'; thAgg(500000); }
      else if (k === 'lic') { r = 0.02; sl = '8(i)'; thAgg(100000); extra = 'The 2% applies to the income comprised in the payout, not the whole sum; enter the taxable income part as the amount and the threshold is tested on the sum paid.'; }
      else if (k === 'goods') { r = 0.001; sl = '8(ii)'; noPanFloor = 0.05; th = 5000000; base = Math.max(0, amt - 5000000); how = 'on the part of the year’s purchases from one seller above ₹50 lakh'; applies = big && amt > 5000000; extra = big ? 'Only a buyer whose turnover exceeded ₹10 crore in the previous year is a buyer for this row (section 402(6)), and not where tax is already deductible or collectible under another provision (Note 1).' : 'The buyer’s turnover must have exceeded ₹10 crore in the previous year for this row to apply (section 402(6)).'; }
      else if (k === 'perq') { r = 0.10; sl = '8(iv)'; thAgg(20000); }
      else if (k === 'ecom') { r = 0.001; sl = '8(v)'; noPanFloor = 0.05; th = 0; how = 'on the gross amount of sales or services (threshold nil)'; applies = amt > 0; }
      else if (k === 'vda') { r = 0.01; sl = '8(vi)'; th = 0; how = 'on any consideration (threshold nil)'; applies = amt > 0; }
      else if (k === 'lottery') { r = 0.30; inforce = true; sl = '393(3) Table 1'; th = 10000; how = 'when a single transaction exceeds ₹10,000'; applies = amt > 10000; }
      else if (k === 'online') { r = 0.30; inforce = true; sl = '393(3) Table 2'; th = 0; how = 'on net winnings in the user account, at withdrawal and at the year end (threshold nil)'; applies = amt > 0; }
      else if (k === 'horse') { r = 0.30; inforce = true; sl = '393(3) Table 3'; thAgg(10000); }
      else if (k === 'lotcomm') { r = 0.02; sl = '393(3) Table 4'; thAgg(20000); }
      else if (k === 'cash') { r = 0.02; sl = '393(3) Table 5'; th = coop ? 30000000 : 10000000; how = 'when cash withdrawn from the accounts in the year exceeds ' + H.inr(th); applies = amt > th; extra = 'The rate column of the Table carries a single 2%; this tool does not cover any separate rule for account holders who have not filed returns.'; }
      else if (k === 'partner') { r = 0.10; sl = '393(3) Table 7'; thAgg(20000); }
      let eff = r, panNote = '';
      if (!pan && applies) { eff = Math.max(r, noPanFloor); panNote = ' Without a valid PAN the rate is the higher of the Table rate, the rate in force and ' + (noPanFloor * 100) + '% (section 397(2)(b)), so ' + (eff * 100) + '% applies.'; }
      const tds = applies ? base * eff : 0;
      const pct = (x) => +(x * 100).toFixed(2);
      const out = document.getElementById('out');
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + (applies ? H.inr(tds) : 'Nil') + '</b><span>' + (applies ? 'TDS at ' + pct(eff) + '% on ' + H.inr(base) : 'No deduction: the threshold is not crossed') + '</span></div>' +
        '<div class="stat" id="rate"><b>' + pct(r) + '%</b><span>Table rate' + (inforce ? ' (rate in force, First Schedule Part II, Finance Act 2026)' : '') + '</span></div>' +
        '<div class="stat" id="th"><b>' + (th ? H.inr(th) : 'Nil') + '</b><span>Threshold, serial number ' + sl + '</span></div></div>' +
        '<p class="note" id="how">Deduct ' + how + '.' + (extra ? ' ' + extra : '') + panNote + ' Tax is deducted at credit or payment, whichever is earlier, and once the threshold is crossed it applies to the entire amount for the year' + (k === 'goods' ? ' above ₹50 lakh' : '') + ' (section 393(1)(a)).</p>' +
        '<p class="tiny">Source: section 393(1) and (3) Tables, section 397(1)(c) and (2)(b), and the definitions of buyer, designated person and specified person in section 402(6), (11) and (37) of the Income-tax Act, 2025 (Gazette of India CG-DL-E-22082025-265620, read 10 December 2026); rates in force from Part II of the First Schedule to the Finance Act, 2026 (Gazette 269757, read 10 December 2026). Payments to non-residents, salary (section 392) and tax collected at source (section 394) are outside this tool.</p>';
    });
  },
  explainer: `
<h2>How TDS is organised from FY 2026-27</h2>
<p>The Income-tax Act, 2025 applies from 1 April 2026 and replaces the 1961 Act. Instead of a separate section for each kind of payment, section 393(1) carries one Table for payments to residents with four columns: the nature of the payment, who must deduct, the rate and the threshold. Section 393(3) carries a second Table for winnings, lottery commission, cash withdrawals, partner payments and a few others. Where the Table says “rates in force”, the rate comes from Part II of the First Schedule to the year’s Finance Act, which for 2026-27 sets 10% on interest, 2% on insurance commission paid to anyone other than a company (10% for a company) and 30% on winnings.</p>
<span class="formula">TDS = amount for the year × Table rate, once the amount or the year’s aggregate exceeds the threshold; no PAN: higher of the rate and 20% (5% for purchase of goods and e-commerce)</span>
<h3>Who must deduct</h3>
<p>Two definitions in section 402 decide the small-payer rules. A “specified person” is any person other than an individual or HUF, plus an individual or HUF whose business turnover exceeded ₹1 crore, or professional receipts ₹50 lakh, in the previous year. A “designated person” for contractor payments is a company, firm, Government body, society, trust, university or similar, or an individual or HUF above the same turnover limits. An individual or HUF below those limits deducts only under serial number 2(i) on rent above ₹50,000 a month, under 6(ii) at 2% once work, professional fees or commission to one payee cross ₹50 lakh in a year, and under 3(i) on buying property worth ₹50 lakh or more; none of these three needs a TAN.</p>
<h3>Reading the threshold</h3>
<p>Section 393(1)(a) says tax is deducted on the entire amount once the amount or aggregate for the year exceeds the threshold. So professional fees of ₹60,000 to one consultant attract tax on all ₹60,000, not on the ₹10,000 above the limit. Contractor payments have a double test, any single sum above ₹30,000 or a yearly total above ₹1,00,000. Purchase of goods is the exception: tax is 0.1% only of the part above ₹50 lakh, and only a buyer with turnover above ₹10 crore deducts. For property the test is whether the consideration or the stamp duty value is ₹50 lakh or more, and the 1% is charged on the higher of the two.</p>
<h3>No PAN</h3>
<p>Under section 397(2) the payee must furnish a PAN. If not, the deductor applies the highest of the Table rate, the rate in force and 20%, with 5% as the floor for purchase of goods and e-commerce sales. The finder applies this when you untick the PAN box.</p>
<h3>What this does not do</h3>
<p>It covers payments to residents only; salary is handled by the <a href="/tds-on-salary-calculator/">TDS on salary calculator</a>, and payments to non-residents, tax collected at source under section 394, lower-deduction certificates and the special rows for securitisation trusts and specified senior citizens are outside it. The thresholds are per payee for the year; keep your own running total.</p>`,
  faq: [
    { q: 'I pay ₹55,000 rent a month for my flat. Do I deduct TDS?', a: '<p>Yes. Serial number 2(i) applies to any individual or HUF, even without a business, once rent exceeds ₹50,000 for a month. Deduct 2% from the last month’s rent for the whole year (₹13,200 on ₹6,60,000) and pay it with your PAN; no TAN is needed.</p>' },
    { q: 'What is the TDS rate on professional fees in FY 2026-27?', a: '<p>10% under serial number 6(iii) once fees to one person exceed ₹50,000 in the year, or 2% for technical services, call centre payees and film royalty. An individual or HUF below the turnover limits deducts 2% only after ₹50 lakh under serial number 6(ii).</p>' },
    { q: 'Does the bank deduct TDS on my fixed deposit interest?', a: '<p>Only when interest from that bank in the year exceeds ₹50,000, or ₹1,00,000 if you are 60 or above, and then at 10% on the whole amount. Submitting Form 15G or 15H stops the deduction if your total tax is nil.</p>' },
    { q: 'What happens if the payee has no PAN?', a: '<p>Section 397(2)(b) raises the rate to the higher of the Table rate, the rate in force and 20%. For purchase of goods and e-commerce sales the floor is 5% instead of 20%.</p>' },
  ],
};
