export default {
  slug: 'promissory-note-generator',
  title: 'Promissory Note Generator',
  h1: 'Promissory Note Generator: a demand or time promissory note in the words the Negotiable Instruments Act requires',
  summary: 'Maker, payee, amount, interest and the date of payment become a one-page promissory note with the amount in words, the revenue stamp block and a note on what makes it valid and how to keep it enforceable.',
  description: 'Free promissory note generator for India under section 4 of the Negotiable Instruments Act, 1881: an unconditional promise to pay a certain sum to a certain person or order, on demand or on a fixed date, with or without interest, the amount in figures and words, the revenue stamp and signature block, the account payee rule for loans of ₹20,000 or more and the points that make a note invalid.',
  category: 'documents',
  related: ['loan-agreement-generator', 'cash-receipt-generator', 'simple-interest-calculator', 'personal-loan-calculator'],
  print: true,
  intro: 'A promissory note is the shortest loan document there is: one unconditional promise, signed across a stamp. It is also the easiest to get wrong, because a condition, a missing sum or an IOU wording stops it being a note at all. Fill in the four facts and print it.',
  tool: `
<form id="f">
  <div class="grid-2">
  <fieldset><legend>Maker (the person who promises to pay)</legend><div class="grid">
    <label>Full name<input type="text" name="mk" placeholder="Arjun Nair"></label>
    <label>Age<input type="number" name="mkage" min="18" max="110" placeholder="29"></label>
    <label style="grid-column:1/-1">Address<textarea name="mkaddr" placeholder="Flat 4B, Palm Grove, Kochi 682020"></textarea></label>
  </div></fieldset>
  <fieldset><legend>Payee (the person to be paid)</legend><div class="grid">
    <label>Full name<input type="text" name="py" placeholder="Meera Iyer"></label>
    <label style="grid-column:1/-1">Address (optional)<textarea name="pyaddr" placeholder="12, Lake View Road, Chennai 600028"></textarea></label>
  </div></fieldset>
  </div>
  <fieldset><legend>Terms</legend><div class="grid">
    <label>Amount (₹)<input type="number" name="amt" value="250000" min="1" step="1000"></label>
    <label>Interest<select name="ikind"><option value="simple">Simple interest, per year</option><option value="none">Without interest</option></select></label>
    <label id="l-rate">Rate (% per year)<input type="number" name="rate" value="12" min="0" max="36" step="0.5"></label>
    <label>Payable<select name="when"><option value="demand">On demand</option><option value="date">On a fixed date</option></select></label>
    <label id="l-due">Date of payment<input type="date" name="due"></label>
    <label>Payable to<select name="order"><option value="order">the payee or order (transferable by endorsement)</option><option value="only">the payee only (not transferable)</option></select></label>
    <label>Date of the note<input type="date" name="date"></label>
    <label>Place<input type="text" name="place" placeholder="Kochi"></label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <p class="note tool-note" id="rules"></p>
  <div class="sheet letter" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f = document.getElementById('f'), sheet = document.getElementById('sheet'), rules = document.getElementById('rules');
    f.elements.date.value = H.today(); { const d = new Date(); d.setMonth(d.getMonth() + 6); f.elements.due.value = d.toISOString().slice(0, 10); }
    const long = (s) => { if (!s) return '____________'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + H.monthName(m - 1) + ' ' + y; };
    const show = (id, on) => { document.getElementById(id).style.display = on ? '' : 'none'; };
    H.bind(f, () => {
      const mk = H.esc(H.str(f, 'mk')) || '____________', py = H.esc(H.str(f, 'py')) || '____________', amt = H.val(f, 'amt');
      const noInt = f.elements.ikind.value === 'none', rate = H.val(f, 'rate'), demand = f.elements.when.value === 'demand', order = f.elements.order.value === 'order';
      show('l-rate', !noInt); show('l-due', !demand);
      const whenText = demand ? 'On demand' : 'On ' + long(H.str(f, 'due'));
      sheet.innerHTML = '<div class="row"><h2>PROMISSORY NOTE</h2><div><strong>₹ ' + H.inr(amt).slice(1) + '</strong></div></div>' +
        '<p class="muted">Place: ' + (H.esc(H.str(f, 'place')) || '____________') + ' &nbsp; Date: ' + long(H.str(f, 'date')) + '</p>' +
        '<p>' + whenText + ', I, <strong>' + mk + '</strong>' + (H.val(f, 'mkage') ? ', aged about ' + H.val(f, 'mkage') + ' years' : '') + (H.str(f, 'mkaddr') ? ', residing at ' + H.nl(H.str(f, 'mkaddr')) : '') + ', promise to pay <strong>' + py + '</strong>' + (H.str(f, 'pyaddr') ? ' of ' + H.nl(H.str(f, 'pyaddr')) : '') + (order ? ' or order' : ' only') + ' the sum of <strong>' + H.inr(amt) + '</strong> (' + H.words(amt) + ')' + (noInt ? ' without interest' : ' together with simple interest thereon at <strong>' + rate + '% per annum</strong> from the date of this note until payment in full') + ', for value received.</p>' +
        '<div class="row" style="align-items:flex-end;margin-top:36px"><div class="stamp">Revenue stamp<br>Sign across the stamp</div><div class="sig" style="margin-top:0"><div>' + mk + '<br><span class="muted">Maker</span></div></div></div>' +
        '<div class="sig" style="margin-top:28px"><div>Witness (optional)<br><span class="muted">Name, address and signature</span></div></div>';
      rules.innerHTML = '<strong>What makes it a note:</strong> section 4 of the Negotiable Instruments Act, 1881 requires an instrument in writing containing an unconditional undertaking, signed by the maker, to pay a certain sum of money only, to or to the order of a certain person or to the bearer. The text above has all five; do not add conditions ("if", "when I am able"), a set-off, or extra sums, which take it outside section 4. ' +
        (order ? '<strong>Negotiable:</strong> "or order" lets the payee transfer the note by endorsement; choose "only" if you do not want that. ' : '<strong>Not transferable:</strong> payable to the payee only, so it cannot be endorsed to anyone else. ') +
        '<strong>Stamp:</strong> a promissory note must be stamped under the Indian Stamp Act, 1899 (Schedule I, Article 49) before or at signing, usually with a revenue stamp across which the maker signs; the amount depends on the sum and the state, so check the current rate. An unstamped note cannot be used as evidence of the debt. ' +
        '<strong>Cash:</strong> if the money is a loan of ₹20,000 or more, sections 185 and 188 of the Income-tax Act, 2025 require it to be given and repaid by account payee cheque, draft or electronic transfer. ' +
        '<strong>Limitation:</strong> the right to sue on a note runs out after the period the Limitation Act, 1963 sets, counted from the date of a demand note or the due date of a time note; a part payment or a signed written acknowledgement before it expires starts the period again.';
    });
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>What a promissory note is</h2>
<p>Section 4 of the Negotiable Instruments Act, 1881 defines a promissory note as an instrument in writing, not being a bank-note or a currency-note, containing an unconditional undertaking signed by the maker to pay a certain sum of money only to, or to the order of, a certain person or to the bearer of the instrument. Each word does work. The undertaking must be unconditional, the sum must be certain, the payee must be certain, and the maker must sign. The Act’s own illustrations make the point: "I promise to pay B or order Rs. 500" is a note; "Mr. B, I O U Rs. 1,000" is not, because an IOU acknowledges a debt without promising to pay it; and "I promise to pay B Rs. 500, first deducting any money he may owe me" is not, because the sum is no longer certain.</p>
<span class="formula">On demand (or on a date), I, [maker], promise to pay [payee] or order ₹[sum] ([words]) with interest at [rate]% per annum, for value received. Signed across a revenue stamp.</span>
<h3>Demand or time, order or only</h3>
<p>A demand note is payable whenever the payee asks, and is the usual form between friends and relatives. A time note names a date. Writing "or order" makes the note negotiable: the payee can endorse it to someone else, who can then sue the maker on it. Writing "only" keeps it between the two of you. The generator offers order or only; it does not draft bearer notes.</p>
<h3>Stamp, cash and time</h3>
<p>A promissory note is a stamped instrument. The Indian Stamp Act, 1899 charges duty on it under Article 49 of Schedule I, and several states have their own figures; the usual practice is a revenue stamp of the required value with the maker’s signature running across it. Without the stamp the note cannot be admitted in evidence, so stamp it at signing rather than hoping to cure it later. The money itself, if it is a loan of ₹20,000 or more, must move by account payee cheque, draft or electronic transfer under sections 185 and 188 of the Income-tax Act, 2025. Finally, the right to sue on a note is subject to the Limitation Act, 1963, counted from the date of a demand note or the due date of a time note; a part payment or a written, signed acknowledgement of the debt before the period ends starts it afresh.</p>
<h3>Note or agreement</h3>
<p>A note records the promise; it does not record repayment terms, late interest, prepayment or jurisdiction. For a loan with instalments use the <a href="/loan-agreement-generator/">loan agreement generator</a>, and take a note alongside it if you want a negotiable instrument as well. Interest on a note is taxable in the payee’s hands, and a borrower who is a firm, a company or an audited individual deducts tax at source on it above ₹10,000 a year, as the agreement page explains.</p>
<h3>What this does not do</h3>
<p>It does not compute the stamp duty, which varies by sum and state; it does not create a bill of exchange or a cheque; and it does not record payments, which should be acknowledged on the back of the note or by a separate <a href="/cash-receipt-generator/">receipt</a>.</p>`,
  faq: [
    { q: 'Does a promissory note need witnesses?', a: '<p>No. Section 4 requires only the maker’s signature. A witness makes the signature easier to prove and costs nothing, so the page leaves a block for one.</p>' },
    { q: 'Is an IOU the same thing?', a: '<p>No. The Act’s own illustration says "Mr. B, I O U Rs. 1,000" is not a promissory note, because it admits a debt without an unconditional promise to pay it.</p>' },
    { q: 'What stamp does it need?', a: '<p>Duty under Article 49 of Schedule I to the Indian Stamp Act, 1899, usually paid with a revenue stamp signed across; the figure depends on the amount and your state, and an unstamped note is inadmissible, so check the current rate before signing.</p>' },
    { q: 'Can the lender demand the money any time?', a: '<p>On a demand note, yes, and the maker should pay on presentation. On a time note only on or after the date written.</p>' },
  ],
};
