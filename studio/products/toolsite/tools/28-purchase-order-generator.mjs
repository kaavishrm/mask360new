import invoiceDoc from './lib/invoice-doc.mjs';

export default {
  slug: 'purchase-order-generator',
  title: 'Purchase Order Generator',
  h1: 'Purchase Order Generator: a PO with items, GST, delivery and payment terms',
  summary: 'A numbered purchase order to send to a vendor, with line items, expected GST, delivery date, ship-to address and terms.',
  description: 'Free purchase order generator for India. Create a PO with your details and the vendor’s, line items with HSN or SAC and GST, a delivery date and address, payment terms and an authorisation block, then print or save as PDF. No signup, no watermark.',
  category: 'documents',
  lib: [invoiceDoc],
  related: ['quotation-generator', 'gst-invoice-generator', 'credit-note-generator', 'delivery-challan-generator'],
  print: true,
  intro: 'Fill in who is buying, who is supplying, what you are ordering and on what terms. The purchase order updates as you type and is ready to print or send as a PDF.',
  tool: `
<form id="f">
  <div class="grid-2">
  <fieldset><legend>Buyer (you)</legend><div class="grid">
    <label>Business name<input type="text" name="sname" placeholder="Hisaab Retail Pvt Ltd"></label>
    <label>GSTIN<input type="text" name="sgst" placeholder="27ABCDE1234F1Z5" maxlength="15" style="text-transform:uppercase"></label>
    <label style="grid-column:1/-1">Billing address<textarea name="saddr" placeholder="12, Link Road, Malad West, Mumbai 400064, Maharashtra"></textarea></label>
    <label>State<select name="sstate" id="sstate"></select></label>
    <label>Contact<input type="text" name="scontact" placeholder="purchase@example.in, 98200 00000"></label>
  </div></fieldset>
  <fieldset><legend>Vendor</legend><div class="grid">
    <label>Vendor name<input type="text" name="bname" placeholder="Sharma Steel Works"></label>
    <label>Vendor GSTIN<input type="text" name="bgst" placeholder="07PQRST5678G1Z2" maxlength="15" style="text-transform:uppercase"></label>
    <label style="grid-column:1/-1">Address<textarea name="baddr" placeholder="Plot 9, Okhla Phase II, New Delhi 110020"></textarea></label>
    <label>Vendor's state<select name="pos" id="pos"></select></label>
    <label>Vendor reference <span class="hint">Their quotation number</span><input type="text" name="vref" placeholder="QT-2026-014"></label>
  </div></fieldset>
  </div>
  <fieldset><legend>Order</legend><div class="grid">
    <label>PO number<input type="text" name="no" value="PO-2026-001"></label>
    <label>PO date<input type="date" name="date"></label>
    <label>Deliver by<input type="date" name="dby"></label>
    <label style="grid-column:1/-1">Ship to <span class="hint">Leave blank if same as billing address</span><textarea name="ship" placeholder="Warehouse 3, Bhiwandi, Thane 421302, Maharashtra"></textarea></label>
  </div></fieldset>
  <fieldset><legend>Items</legend>
    <div class="item-rows" id="items"></div>
    <div class="actions"><button type="button" class="btn small secondary" id="add">Add line</button></div>
  </fieldset>
  <fieldset><legend>Terms</legend><div class="grid-2">
    <label>Payment terms<textarea name="pay">30 days from receipt of goods and a valid tax invoice quoting this PO number.</textarea></label>
    <label>Other terms<textarea name="terms">Prices are firm for this order and inclusive of packing. Freight to the delivery address is on the vendor's account unless stated on a line.
Goods must match the specification and be accompanied by a delivery challan and test certificates where applicable.
Short or damaged supply will be returned at the vendor's cost.</textarea></label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <div class="sheet" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H, D = invoiceDoc();
    const f = document.getElementById('f'), items = document.getElementById('items'), sheet = document.getElementById('sheet');
    D.fillStates(f.elements.sstate, '27'); D.fillStates(f.elements.pos, '07');
    f.elements.date.value = H.today();
    const d = new Date(); d.setDate(d.getDate() + 14); f.elements.dby.value = d.toISOString().slice(0, 10);
    const addRow = (x) => D.addRow(items, x, { tax: true, onChange: render, placeholder: 'MS angle 40x40x5, IS 2062' });
    addRow({ desc: 'MS angle 40x40x5 mm, IS 2062 grade', hsn: '7216', qty: 500, unit: 'kg', rate: 62, gst: 18 });
    addRow({ desc: 'Zinc-plated hex bolts M10x40 with nuts', hsn: '7318', qty: 200, unit: 'nos', rate: 9, gst: 18 });
    document.getElementById('add').addEventListener('click', () => { addRow(); render(); });
    function render() {
      const inter = f.elements.sstate.value !== f.elements.pos.value;
      const it = D.readItems(items, true);
      const tot = D.totals('Subtotal', it.taxable, D.taxRows(it.tax, inter), it.taxable + it.tax);
      const ship = H.str(f, 'ship') || H.str(f, 'saddr');
      sheet.innerHTML = '<div class="row"><div><h2>Purchase Order</h2><div class="muted">PO no. <strong>' + H.esc(H.str(f, 'no')) + '</strong><br>Date: ' + D.dmy(H.str(f, 'date')) + (H.str(f, 'dby') ? '<br>Deliver by: <strong>' + D.dmy(H.str(f, 'dby')) + '</strong>' : '') + (H.str(f, 'vref') ? '<br>Your ref: ' + H.esc(H.str(f, 'vref')) : '') + '</div></div>' +
        '<div class="right">' + D.party(H.str(f, 'sname'), 'Your business name', H.str(f, 'saddr'), H.str(f, 'sgst'), (H.str(f, 'scontact') ? '<br>' + H.esc(H.str(f, 'scontact')) : '')) + '</div></div>' +
        '<div class="row" style="margin:14px 0"><div><strong>To (vendor)</strong><br>' + D.party(H.str(f, 'bname'), 'Vendor name', H.str(f, 'baddr'), H.str(f, 'bgst'), '') + '</div><div><strong>Ship to</strong><br><span class="muted">' + (H.nl(ship) || 'Billing address') + '</span></div></div>' +
        '<p class="muted">Please supply the following, and quote this PO number on your delivery challan and tax invoice. GST shown is our estimate at the rates entered; the vendor’s invoice governs.</p>' +
        it.table +
        '<div class="row" style="align-items:flex-start"><div style="flex:1;min-width:200px"><strong>Payment</strong><br><span class="muted">' + H.nl(H.str(f, 'pay')) + '</span>' + (H.str(f, 'terms') ? '<p><strong>Terms</strong><br><span class="muted">' + H.nl(H.str(f, 'terms')) + '</span></p>' : '') + '</div>' + tot.html + '</div>' +
        '<p><span class="muted">Order value in words:</span> ' + H.words(tot.rounded) + '</p>' +
        '<div class="sig"><div>Acknowledged for ' + (H.esc(H.str(f, 'bname')) || 'Vendor') + '<br><br><br>Signature and date</div><div>For ' + (H.esc(H.str(f, 'sname')) || 'Buyer') + '<br><br><br>Authorised signatory</div></div>';
    }
    H.bind(f, render);
    items.addEventListener('input', render); items.addEventListener('change', render);
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>What a purchase order does</h2>
<p>A purchase order is the buyer’s side of the paper trail: a numbered, dated instruction to a vendor to supply listed goods or services at stated prices on stated terms. Once the vendor accepts it, by acknowledgment or simply by supplying, the two documents together form the contract, and the PO number becomes the key that links the vendor’s delivery challan, tax invoice and your payment. Small businesses often skip it and order by phone or message; the PO exists for the moment a dispute arises about quantity, price, delivery date or who bears freight, and for the auditor who wants to see that a purchase was authorised before it was invoiced.</p>
<h3>What to put on it</h3>
<p>Your legal name, address and GSTIN so the vendor invoices the right entity and the credit flows to you; the vendor’s name, address and GSTIN; a unique PO number and date; the delivery date and the delivery address if it differs from the billing address, which matters for the place of supply and the e-way bill; the items with description, HSN or SAC, quantity, unit and rate; the GST you expect, so both sides agree the total before the invoice is raised; and the terms: payment period and trigger, who pays freight and insurance, packing, inspection, what happens on short or damaged supply, and any penalty for delay. The generator carries all of these, estimates GST at the rates you enter and splits it by whether the vendor is in your state, and prints the order value in words.</p>
<h3>Numbering and control</h3>
<p>Keep one consecutive series per financial year and never reuse a number; a cancelled PO stays in the series with a note. When a vendor’s invoice arrives, match it to the PO and the delivery challan on quantity, rate and tax before paying: the three-way match is the single control that catches most purchasing errors. If the price or quantity changes after issue, amend the PO with a revision number rather than editing it silently.</p>
<h3>Purchase order, quotation, invoice</h3>
<p>The sequence usually runs quotation from the vendor, purchase order from the buyer, delivery challan with the goods, tax invoice from the vendor, and payment against the invoice. A PO is not a tax document: no GST is paid on it and no credit arises from it, which is why the footer says the vendor’s invoice governs. If you also sell, the <a href="/quotation-generator/">quotation generator</a> and <a href="/gst-invoice-generator/">GST invoice generator</a> cover the other side of the same chain.</p>
<p class="tiny">The generator does not number orders automatically; keep your own series. GST rates are the ones you enter; confirm them with the vendor.</p>`,
  faq: [
    { q: 'Is a purchase order legally binding?', a: '<p>Once accepted it is an offer and acceptance on its terms, so yes in substance. Until the vendor accepts, you can cancel it. State the terms you care about on the PO itself, because the vendor’s invoice may carry different ones.</p>' },
    { q: 'Should the PO show GST?', a: '<p>Showing the expected GST avoids surprises at invoice time and lets finance budget the full outflow. The vendor’s invoice is what determines the tax actually payable, and the footer says so.</p>' },
    { q: 'What if the delivery address is in another state?', a: '<p>For goods the place of supply is where delivery ends, so an inter-state delivery attracts IGST even if your billing address is in the vendor’s state. Choose the states to match the actual movement and check the vendor’s invoice does the same.</p>' },
    { q: 'Do I need a PO for services?', a: '<p>A work order or engagement letter does the same job. This generator works for services too: use the SAC code and the unit as hours, days or a lump sum.</p>' },
  ],
};
