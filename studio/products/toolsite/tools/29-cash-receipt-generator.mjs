export default {
  slug: 'cash-receipt-generator',
  title: 'Payment Receipt Generator',
  h1: 'Payment Receipt Generator: a cash, UPI or cheque receipt with the amount in words',
  summary: 'A numbered receipt for money received, by any mode, against an invoice or on account, with the balance due and the revenue stamp rule.',
  description: 'Free payment receipt generator for India. Issue a receipt for cash, UPI, bank transfer or cheque, with the payer, the amount in figures and words, what it is for, the invoice it settles, the balance due, the reference number and a signature block, and the revenue stamp and cash limit rules applied. Print or save as PDF.',
  category: 'documents',
  related: ['rent-receipt-generator', 'gst-invoice-generator', 'credit-note-generator', 'quotation-generator'],
  print: true,
  intro: 'Enter who paid, how much, how and for what. The receipt updates as you type, shows the amount in words, flags when a revenue stamp is needed and when a cash amount crosses the legal limit, and prints on half a page.',
  tool: `
<form id="f">
  <div class="grid-2">
  <fieldset><legend>Received by (you)</legend><div class="grid">
    <label>Business or person<input type="text" name="sname" placeholder="Hisaab Consulting"></label>
    <label>GSTIN or PAN (optional)<input type="text" name="sid" placeholder="27ABCDE1234F1Z5" maxlength="15" style="text-transform:uppercase"></label>
    <label style="grid-column:1/-1">Address<textarea name="saddr" placeholder="12, Link Road, Malad West, Mumbai 400064"></textarea></label>
  </div></fieldset>
  <fieldset><legend>Received from</legend><div class="grid">
    <label>Name<input type="text" name="bname" placeholder="Sharma Traders"></label>
    <label style="grid-column:1/-1">Address (optional)<textarea name="baddr" placeholder="Shop 4, Karol Bagh, New Delhi 110005"></textarea></label>
  </div></fieldset>
  </div>
  <fieldset><legend>Payment</legend><div class="grid">
    <label>Receipt number<input type="text" name="no" value="RCT-2026-001"></label>
    <label>Date<input type="date" name="date"></label>
    <label>Amount received (₹)<input type="number" name="amt" value="25000" min="0" step="1"></label>
    <label>Mode<select name="mode"><option>UPI</option><option>Bank transfer (NEFT/IMPS/RTGS)</option><option>Cheque</option><option>Cash</option><option>Card</option></select></label>
    <label>Reference <span class="hint">UPI or UTR number, cheque number and bank</span><input type="text" name="ref" placeholder="UTR 2345678901"></label>
    <label>Towards<select name="for"><option>Invoice</option><option>Advance against order</option><option>On account</option><option>Security deposit</option><option>Full and final settlement</option><option>Other (state in description)</option></select></label>
    <label>Invoice or order number<input type="text" name="ino" value="INV-2026-001"></label>
    <label>Invoice total (₹) <span class="hint">For the balance due line; 0 to skip</span><input type="number" name="itotal" value="29500" min="0" step="1"></label>
    <label>Previously received against it (₹)<input type="number" name="prev" value="0" min="0" step="1"></label>
    <label style="grid-column:1/-1">Description<input type="text" name="desc" placeholder="Website design services, October 2026"></label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <div class="sheet" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f = document.getElementById('f'), sheet = document.getElementById('sheet');
    f.elements.date.value = H.today();
    const dmy = (s) => (s ? s.split('-').reverse().join('/') : '');
    function render() {
      const amt = H.val(f, 'amt'), mode = H.str(f, 'mode'), cash = mode === 'Cash', itotal = H.val(f, 'itotal'), prev = H.val(f, 'prev');
      const balance = itotal ? Math.max(0, itotal - prev - amt) : null;
      const purpose = H.str(f, 'for'), ino = H.str(f, 'ino');
      const stamp = amt > 5000, overCash = cash && amt >= 200000;
      sheet.innerHTML = '<div class="row"><div><h2>Receipt</h2><div class="muted">Receipt no. <strong>' + H.esc(H.str(f, 'no')) + '</strong><br>Date: ' + dmy(H.str(f, 'date')) + '</div></div>' +
        '<div class="right"><strong>' + (H.esc(H.str(f, 'sname')) || 'Your business name') + '</strong><br><span class="muted">' + H.nl(H.str(f, 'saddr')) + (H.str(f, 'sid') ? '<br>' + H.esc(H.str(f, 'sid').toUpperCase()) : '') + '</span></div></div>' +
        '<p style="margin-top:16px">Received with thanks from <strong>' + (H.esc(H.str(f, 'bname')) || '____________') + '</strong>' + (H.str(f, 'baddr') ? ' of ' + H.nl(H.str(f, 'baddr')) : '') + ' a sum of <strong>' + H.inr(amt, 2) + '</strong> (' + H.words(Math.round(amt)) + ') by <strong>' + H.esc(mode) + '</strong>' + (H.str(f, 'ref') ? ' (' + H.esc(H.str(f, 'ref')) + ')' : '') +
        ' towards ' + H.esc(purpose.toLowerCase()) + (ino && purpose !== 'On account' ? ' no. <strong>' + H.esc(ino) + '</strong>' : '') + (H.str(f, 'desc') ? ', ' + H.esc(H.str(f, 'desc')) : '') + '.</p>' +
        (balance !== null ? '<table style="width:auto;min-width:260px;margin-top:10px"><tbody><tr><td>Invoice total</td><td>' + H.inr(itotal, 2) + '</td></tr>' + (prev ? '<tr><td>Received earlier</td><td>' + H.inr(prev, 2) + '</td></tr>' : '') + '<tr><td>This receipt</td><td>' + H.inr(amt, 2) + '</td></tr><tr><td><strong>Balance due</strong></td><td><strong>' + H.inr(balance, 2) + '</strong></td></tr></tbody></table>' : '') +
        '<p class="muted" style="margin-top:12px">' + (mode === 'Cheque' ? 'Subject to realisation of the cheque. ' : '') + 'This receipt acknowledges payment only; the tax invoice remains the document for GST.</p>' +
        '<div class="row" style="align-items:flex-end;margin-top:28px">' + (stamp ? '<div class="stamp">Affix ₹1 revenue stamp</div>' : '<div></div>') + '<div class="sig" style="margin-top:0"><div>For ' + (H.esc(H.str(f, 'sname')) || 'Payee') + '<br><br><br>Authorised signatory</div></div></div>';
      const note = document.getElementById('cashnote') || (() => { const n = document.createElement('p'); n.id = 'cashnote'; n.className = 'note tool-note'; sheet.parentNode.insertBefore(n, sheet); return n; })();
      note.textContent = overCash ? 'Cash of ₹2,00,000 or more from one person in a day, in one transaction or for one event is prohibited by Section 186 of the Income-tax Act, 2025 (Section 269ST of the 1961 Act); the receiver faces a penalty equal to the amount under Section 451. Take this payment by bank transfer, cheque or UPI instead.' : stamp ? 'A receipt for more than ₹5,000 needs a one-rupee revenue stamp under Article 53 of Schedule I to the Indian Stamp Act, 1899 (some states vary); the payer may insist on it. The space is marked on the receipt.' : '';
      note.hidden = !note.textContent;
    }
    H.bind(f, render);
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>What a receipt is for</h2>
<p>A receipt is the payee’s written acknowledgment that money was received: from whom, how much, by what mode, on what date and for what. It is not an invoice and it is not a GST document; the tax invoice fixes what is owed, the receipt records what was paid against it. For the payer it is proof of discharge, and for both sides it is the document that reconciles the ledger when a dispute arises about whether and when a bill was settled. In the age of UPI it is tempting to treat the bank entry as the receipt, but the bank entry does not say what the payment was for or what balance remains, and a customer paying in cash has nothing else.</p>
<h3>What to put on it</h3>
<p>A serial number and date; the payee’s name and address, with GSTIN or PAN where the payer will need it for their books; the payer’s name; the amount in figures and in words, which prevents a later alteration; the mode and its reference (the UPI or UTR number, or the cheque number and bank); what the payment is towards, naming the invoice or order; the balance still due if any; and a signature. The generator prints all of these on a half-page sheet, with the invoice total, earlier receipts, this receipt and the balance in a small table when you enter the invoice total.</p>
<h3>Revenue stamp</h3>
<p>Under Article 53 of Schedule I to the Indian Stamp Act, 1899, a receipt for an amount above ₹5,000 attracts a stamp duty of one rupee, paid by affixing a revenue stamp that the payee signs across; the payer may insist on a stamped receipt under Section 30 of the Act. The rule applies to the receipt as a document whatever the mode of payment, though in practice it is enforced for cash and cheque receipts. Several states have their own schedules with the same threshold. The generator marks the space for the stamp whenever the amount is above ₹5,000.</p>
<h3>The cash limit</h3>
<p>Section 186 of the Income-tax Act, 2025, which replaced Section 269ST of the 1961 Act on 1 April 2026, bars anyone from receiving ₹2,00,000 or more from one person in a day, in respect of a single transaction, or in respect of transactions relating to one event or occasion, other than by account payee cheque or draft, electronic clearing through a bank account or a prescribed electronic mode; the Government, banks, post office savings banks and co-operative banks are exempt. Under Section 451 (the old 271DA) the Assessing Officer may impose on the receiver a penalty equal to the sum received, unless there were good and sufficient reasons. The generator shows a warning when a cash receipt reaches the limit; split payments on different days for the same bill do not escape it, since the single-transaction limb still applies.</p>
<h3>Cheques and advances</h3>
<p>A receipt for a cheque should say it is subject to realisation, which the generator adds automatically, so that a bounced cheque does not leave the payer holding an unconditional discharge. A receipt for an advance should name the order or quotation and state that the balance falls due on delivery; when the invoice is raised, the advance is shown on it and the final receipt closes the balance.</p>
<p class="tiny">Keep your own receipt series; the generator does not number automatically. Amounts in words follow the Indian system of lakhs and crores.</p>`,
  faq: [
    { q: 'Is a UPI payment receipt necessary?', a: '<p>Not legally, but useful. The bank record proves the transfer; the receipt proves what it was for and what remains due. Businesses that issue receipts for every payment have far fewer reconciliation disputes.</p>' },
    { q: 'Who buys the revenue stamp?', a: '<p>The payee, who affixes it and signs across it. The cost is one rupee. If the payee refuses to give a stamped receipt for a payment above ₹5,000, the payer can insist on it.</p>' },
    { q: 'Can I take ₹2 lakh in cash if the customer pays in two instalments?', a: '<p>No. The limit applies per person per day, per transaction and per event, so two cash payments of ₹1 lakh against one invoice still breach it. Take anything of ₹2 lakh or more by bank transfer, cheque or UPI.</p>' },
    { q: 'Does a receipt need GST details?', a: '<p>No tax is charged on a receipt. Quote the invoice number so the payment can be matched; the GST was already on the invoice. For an advance on goods, GST may be payable at the time of the advance in some cases, which belongs on a receipt voucher under the GST rules rather than on this receipt.</p>' },
  ],
};
