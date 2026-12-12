import invoiceDoc from './lib/invoice-doc.mjs';

export default {
  slug: 'credit-note-generator',
  title: 'GST Credit Note Generator',
  h1: 'GST Credit Note Generator: reduce an invoice for returns, discounts or errors, with the tax adjusted',
  summary: 'A credit note against an original invoice with the taxable value and GST reversed, the reason, and the amount in words.',
  description: 'Free GST credit note generator for India. Reference the original tax invoice, list the goods returned or the value reduced with HSN or SAC and GST, show CGST and SGST or IGST reversed, the reason, the net credit in words, and print or save as PDF. Also works as a debit note.',
  category: 'documents',
  lib: [invoiceDoc],
  related: ['gst-invoice-generator', 'cash-receipt-generator', 'purchase-order-generator', 'gst-calculator'],
  print: true,
  intro: 'Enter your details, the customer, the original invoice and the lines being credited. The note updates as you type, splits the tax the way the invoice did, and is ready to print or send as a PDF. Switch the type to issue a debit note instead.',
  tool: `
<form id="f">
  <div class="grid-2">
  <fieldset><legend>Supplier (you)</legend><div class="grid">
    <label>Business name<input type="text" name="sname" placeholder="Hisaab Consulting"></label>
    <label>GSTIN<input type="text" name="sgst" placeholder="27ABCDE1234F1Z5" maxlength="15" style="text-transform:uppercase"></label>
    <label style="grid-column:1/-1">Address<textarea name="saddr" placeholder="12, Link Road, Malad West, Mumbai 400064, Maharashtra"></textarea></label>
    <label>State<select name="sstate" id="sstate"></select></label>
    <label>Email or phone<input type="text" name="scontact" placeholder="billing@example.in"></label>
  </div></fieldset>
  <fieldset><legend>Recipient</legend><div class="grid">
    <label>Name<input type="text" name="bname" placeholder="Sharma Traders"></label>
    <label>GSTIN (if registered)<input type="text" name="bgst" placeholder="07PQRST5678G1Z2" maxlength="15" style="text-transform:uppercase"></label>
    <label style="grid-column:1/-1">Address<textarea name="baddr" placeholder="Shop 4, Karol Bagh, New Delhi 110005"></textarea></label>
    <label>Place of supply<select name="pos" id="pos"></select></label>
  </div></fieldset>
  </div>
  <fieldset><legend>Note</legend><div class="grid">
    <label>Type<select name="kind"><option value="credit">Credit note (reduces the invoice)</option><option value="debit">Debit note (increases the invoice)</option></select></label>
    <label>Note number<input type="text" name="no" value="CN-2026-001"></label>
    <label>Note date<input type="date" name="date"></label>
    <label>Original invoice number<input type="text" name="ino" value="INV-2026-001"></label>
    <label>Original invoice date<input type="date" name="idate"></label>
    <label>Reason<select name="reason"><option>Goods returned by the recipient</option><option>Post-sale discount agreed in writing</option><option>Deficiency in services supplied</option><option>Taxable value charged in excess</option><option>Tax rate charged in excess</option><option>Quantity short supplied</option><option>Price revision after supply</option><option>Other (state below)</option></select></label>
    <label style="grid-column:1/-1">Details of the reason<input type="text" name="rdetail" placeholder="12 units returned on 20 November 2026, GRN 45"></label>
  </div></fieldset>
  <fieldset><legend>Lines being credited</legend>
    <div class="item-rows" id="items"></div>
    <div class="actions"><button type="button" class="btn small secondary" id="add">Add line</button></div>
  </fieldset>
  <fieldset><legend>Settlement</legend><div class="grid">
    <label>How the amount is settled<select name="settle"><option>Adjusted against the next invoice</option><option>Refunded by bank transfer</option><option>Adjusted against outstanding dues</option></select></label>
    <label>Notes<input type="text" name="notes" placeholder="Please reverse the corresponding input tax credit."></label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <div class="sheet" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H, D = invoiceDoc();
    const f = document.getElementById('f'), items = document.getElementById('items'), sheet = document.getElementById('sheet');
    D.fillStates(f.elements.sstate, '27'); D.fillStates(f.elements.pos, '27');
    f.elements.date.value = H.today();
    const d0 = new Date(); d0.setDate(d0.getDate() - 20); f.elements.idate.value = d0.toISOString().slice(0, 10);
    const addRow = (d) => D.addRow(items, d, { tax: true, onChange: render, placeholder: 'Goods returned: steel chairs' });
    addRow({ desc: 'Steel chairs returned, damaged in transit', hsn: '9401', qty: 12, unit: 'nos', rate: 1500, gst: 18 });
    document.getElementById('add').addEventListener('click', () => { addRow(); render(); });
    function render() {
      const credit = f.elements.kind.value === 'credit', inter = f.elements.sstate.value !== f.elements.pos.value;
      const it = D.readItems(items, true);
      const tot = D.totals('Taxable value ' + (credit ? 'reduced' : 'added'), it.taxable, D.taxRows(it.tax, inter), it.taxable + it.tax);
      f.elements.no.placeholder = credit ? 'CN-2026-001' : 'DN-2026-001';
      sheet.innerHTML = '<div class="row"><div><h2>' + (credit ? 'Credit Note' : 'Debit Note') + '</h2><div class="muted">' + (credit ? 'Credit' : 'Debit') + ' note no. <strong>' + H.esc(H.str(f, 'no')) + '</strong><br>Date: ' + D.dmy(H.str(f, 'date')) + '<br>Against tax invoice no. <strong>' + H.esc(H.str(f, 'ino')) + '</strong>' + (H.str(f, 'idate') ? ' dated ' + D.dmy(H.str(f, 'idate')) : '') + '</div></div>' +
        '<div class="right">' + D.party(H.str(f, 'sname'), 'Your business name', H.str(f, 'saddr'), H.str(f, 'sgst'), (H.str(f, 'scontact') ? '<br>' + H.esc(H.str(f, 'scontact')) : '')) + '</div></div>' +
        '<div class="row" style="margin:14px 0"><div><strong>Recipient</strong><br>' + D.party(H.str(f, 'bname'), 'Recipient name', H.str(f, 'baddr'), H.str(f, 'bgst'), '') + '</div><div><strong>Place of supply</strong><br>' + D.stateName(f.elements.pos) + ' (' + f.elements.pos.value + ')<br><span class="muted">' + (inter ? 'Inter-state: IGST' : 'Intra-state: CGST and SGST') + '</span></div></div>' +
        '<p><strong>Reason:</strong> ' + H.esc(H.str(f, 'reason')) + (H.str(f, 'rdetail') ? '. ' + H.esc(H.str(f, 'rdetail')) : '') + '</p>' +
        it.table +
        '<div class="row" style="align-items:flex-start"><div style="flex:1;min-width:200px"><strong>Settlement</strong><br><span class="muted">' + H.esc(H.str(f, 'settle')) + '</span>' + (H.str(f, 'notes') ? '<p class="muted">' + H.esc(H.str(f, 'notes')) + '</p>' : '') + '</div>' + tot.html + '</div>' +
        '<p><span class="muted">Amount in words:</span> ' + H.words(tot.rounded) + '</p>' +
        '<p class="muted">' + (credit ? 'Issued under Section 34(1) of the CGST Act, 2017. The recipient should reverse the corresponding input tax credit. This note will be declared in the supplier’s return for the month of issue, and not later than 30 November following the end of the financial year of the original supply or the filing of the annual return, whichever is earlier.' : 'Issued under Section 34(3) of the CGST Act, 2017. The additional tax is payable by the supplier in the return for the month of issue, and the recipient may take credit of it on the strength of this note.') + '</p>' +
        D.signature('Received and accepted for ' + (H.esc(H.str(f, 'bname')) || 'Recipient') + '<br><br><br>Signature and date', H.str(f, 'sname'));
    }
    H.bind(f, render);
    items.addEventListener('input', render); items.addEventListener('change', render);
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>When a credit note is the right document</h2>
<p>A tax invoice, once issued, is not edited; it is corrected with a note. Section 34 of the CGST Act lets a supplier issue a credit note when the taxable value or the tax charged on an invoice turns out to be more than what is payable, when the recipient returns the goods, or when the goods or services are found deficient. The commonest cases are returns, a discount agreed after the sale, a pricing or quantity error, and a wrong GST rate. One credit note may cover several invoices of the same financial year. A debit note is the mirror image: the invoice undercharged, and the note adds value and tax. The generator produces either; the title, number prefix and footer change with the type.</p>
<h3>What the note must carry</h3>
<p>The GST rules prescribe the contents: the words credit note or debit note, the supplier’s name, address and GSTIN, a consecutive serial number unique for the financial year, the date, the recipient’s name, address and GSTIN (or delivery address and state if unregistered), the serial number and date of the original invoice, the taxable value and the rate and amount of tax credited or debited, and the signature. The generator lays those out in the same order as the invoice it corrects and splits the tax into CGST and SGST or IGST by the place of supply, which must match the original invoice.</p>
<h3>The time limit</h3>
<p>There is no time limit on issuing a credit note, but there is one on using it to reduce tax. Under Section 34(2) the note has to be declared in the return for the month in which it is issued, and not later than 30 November following the end of the financial year in which the original supply was made, or the date of filing the annual return for that year, whichever comes first. A credit note for an invoice of March 2026 therefore has to be in a return filed by 30 November 2026. After that date a commercial credit note can still settle the account between the parties, but the supplier cannot reduce its output tax and the recipient need not reverse credit. The supplier also cannot reduce its tax if it has already passed the tax on to the customer and not refunded it.</p>
<h3>What happens on the other side</h3>
<p>A credit note with tax reduces the recipient’s input tax credit by the same amount, and the recipient has to reverse it; the note appears in the recipient’s auto-drafted statement once the supplier reports it. For that reason the footer asks the recipient to reverse the credit and the acceptance block lets them acknowledge it. A financial credit note, one with no GST adjustment, is used where the supplier chooses not to reduce tax (for instance a discount that was not agreed before supply and so cannot reduce the taxable value under Section 15); set every line to 0% GST to produce one.</p>
<p class="tiny">The generator does not number notes automatically or file anything; keep your own series and report the note in your return. Rules are those in force on the date at the bottom of the page. The time limit was read on 29 November 2026 in practitioner summaries of Section 34(2) that agree with each other; the CBIC text was unavailable that day.</p>`,
  faq: [
    { q: 'Can I issue a credit note for a discount given after the sale?', a: '<p>You can always issue one commercially. Whether it may reduce GST depends on Section 15(3)(b): the discount must have been agreed before or at the time of supply and be linked to the invoice, and the recipient must reverse the credit. A discount decided afterwards goes on a financial credit note with no tax adjustment.</p>' },
    { q: 'Do I need the customer’s signature?', a: '<p>No, but an acknowledgment helps when the customer must reverse credit and when the amount is adjusted against future invoices. The block at the bottom is for that.</p>' },
    { q: 'The original invoice was last financial year. Can I still reduce the tax?', a: '<p>Only if you declare the note in a return filed by 30 November following that financial year, or before your annual return for it if that is earlier. After that, issue a financial credit note without tax.</p>' },
    { q: 'What number should a credit note have?', a: '<p>Its own consecutive series for the financial year, separate from invoices, up to 16 characters, letters, digits and hyphens or slashes. CN-2026-001 onwards is a common pattern.</p>' },
  ],
};
