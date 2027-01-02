export default {
  slug: 'loan-agreement-generator',
  title: 'Loan Agreement Generator',
  h1: 'Loan Agreement Generator: a simple loan agreement between two people, with interest, repayment schedule and the cash and tax rules',
  summary: 'Lender, borrower, amount, interest, disbursal and repayment terms become a numbered loan agreement with signatures and witnesses, ready to print on stamp paper, with the rules on cash, TDS and the lender’s tax spelt out.',
  description: 'Free loan agreement generator for a personal loan between individuals, friends or family in India. Enter the lender, borrower, amount, interest rate or interest-free, disbursal mode, lump sum or monthly instalments, late interest and jurisdiction, and print a complete agreement with the account payee rule of sections 185 and 188 of the Income-tax Act, 2025, the TDS position and witness blocks.',
  category: 'documents',
  related: ['personal-loan-calculator', 'emi-calculator', 'noc-letter-generator', 'cash-receipt-generator'],
  print: true,
  intro: 'A loan between friends or relatives goes wrong when nothing is written down. Fill in the two parties and the terms, and the agreement updates as you type: the amount in words, the interest, a repayment schedule you can both point to, and the rules on paying by bank rather than cash.',
  tool: `
<form id="f">
  <div class="grid-2">
  <fieldset><legend>Lender</legend><div class="grid">
    <label>Full name<input type="text" name="ln" placeholder="Meera Iyer"></label>
    <label>Age<input type="number" name="lnage" min="18" max="110" placeholder="48"></label>
    <label style="grid-column:1/-1">Address<textarea name="lnaddr" placeholder="12, Lake View Road, Chennai 600028"></textarea></label>
    <label>PAN (optional)<input type="text" name="lnpan" placeholder="ABCDE1234F" maxlength="10" style="text-transform:uppercase"></label>
  </div></fieldset>
  <fieldset><legend>Borrower</legend><div class="grid">
    <label>Full name<input type="text" name="bn" placeholder="Arjun Nair"></label>
    <label>Age<input type="number" name="bnage" min="18" max="110" placeholder="29"></label>
    <label style="grid-column:1/-1">Address<textarea name="bnaddr" placeholder="Flat 4B, Palm Grove, Kochi 682020"></textarea></label>
    <label>Borrower is<select name="btype"><option value="ind">An individual or HUF not liable to tax audit</option><option value="spec">A firm, company, or an individual or HUF liable to tax audit</option></select></label>
  </div></fieldset>
  </div>
  <fieldset><legend>Loan terms</legend><div class="grid">
    <label>Loan amount (₹)<input type="number" name="amt" value="500000" min="1000" step="1000"></label>
    <label>Interest<select name="ikind"><option value="simple">Simple interest, per year, on the outstanding balance</option><option value="none">Interest-free</option></select></label>
    <label id="l-rate">Interest rate (% per year)<input type="number" name="rate" value="10" min="0" max="36" step="0.5"></label>
    <label>Purpose<input type="text" name="purpose" placeholder="personal and family expenses"></label>
    <label>Disbursal date<input type="date" name="ddate"></label>
    <label>Disbursal mode<select name="dmode"><option value="transfer">bank transfer to the Borrower’s account</option><option value="cheque">account payee cheque</option></select></label>
    <label>Repayment<select name="rkind"><option value="emi">Equal monthly instalments</option><option value="lump">One lump sum on a fixed date</option></select></label>
    <label id="l-months">Number of monthly instalments<input type="number" name="months" value="12" min="1" max="120" step="1"></label>
    <label id="l-first">First instalment date<input type="date" name="first"></label>
    <label id="l-rdate">Repayment date<input type="date" name="rdate"></label>
    <label>Interest on late payment (% per year) <span class="hint">0 for none</span><input type="number" name="late" value="12" min="0" max="36" step="0.5"></label>
    <label>Courts of<input type="text" name="city" placeholder="Chennai"></label>
    <label>Agreement date<input type="date" name="date"></label>
    <label>Place of signing<input type="text" name="place" placeholder="Chennai"></label>
  </div>
  <div class="options" style="display:block"><label class="chk"><input type="checkbox" name="prepay" checked> The Borrower may repay early without any charge</label></div>
  </fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <p class="note tool-note" id="rules"></p>
  <div class="sheet letter" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f = document.getElementById('f'), sheet = document.getElementById('sheet'), rules = document.getElementById('rules');
    f.elements.date.value = H.today(); f.elements.ddate.value = H.today();
    { const d = new Date(); d.setMonth(d.getMonth() + 1); f.elements.first.value = d.toISOString().slice(0, 10); const e = new Date(); e.setFullYear(e.getFullYear() + 1); f.elements.rdate.value = e.toISOString().slice(0, 10); }
    const long = (s) => { if (!s) return '____________'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + H.monthName(m - 1) + ' ' + y; };
    const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    const num = (n) => (n <= 12 ? NUM[n] : String(n));
    const show = (id, on) => { document.getElementById(id).style.display = on ? '' : 'none'; };
    H.bind(f, () => {
      const ln = H.esc(H.str(f, 'ln')) || '____________', bn = H.esc(H.str(f, 'bn')) || '____________';
      const amt = H.val(f, 'amt'), noInt = f.elements.ikind.value === 'none', rate = noInt ? 0 : H.val(f, 'rate'), emiMode = f.elements.rkind.value === 'emi', months = Math.max(1, Math.round(H.val(f, 'months'))), late = H.val(f, 'late'), prepay = f.elements.prepay.checked, spec = f.elements.btype.value === 'spec';
      show('l-rate', !noInt); show('l-months', emiMode); show('l-first', emiMode); show('l-rdate', !emiMode);
      const m = rate / 1200, emi = emiMode ? (m === 0 ? amt / months : amt * m * Math.pow(1 + m, months) / (Math.pow(1 + m, months) - 1)) : 0;
      const city = H.esc(H.str(f, 'city')) || '____________', purpose = H.esc(H.str(f, 'purpose')) || 'personal purposes';
      const party = (name, age, addr, pan) => '<strong>' + name + '</strong>' + (age ? ', aged about ' + age + ' years' : '') + (addr ? ', residing at ' + H.nl(addr) : '') + (pan ? ' (PAN ' + H.esc(pan.toUpperCase()) + ')' : '');
      const clauses = [
        'The Lender has, on ' + long(H.str(f, 'ddate')) + ', advanced to the Borrower a loan of <strong>' + H.inr(amt) + '</strong> (' + H.words(amt) + ') by ' + f.elements.dmode.value.replace('transfer', 'bank transfer to the Borrower’s account').replace('cheque', 'account payee cheque') + ', the receipt of which the Borrower acknowledges. The loan is for ' + purpose + '.',
        noInt ? 'The loan is interest-free. No interest shall be payable on the principal except as provided in clause 5.' : 'The loan shall carry simple interest at <strong>' + rate + '% per annum</strong> on the principal outstanding from the date of disbursal until repayment in full.',
        emiMode ? 'The Borrower shall repay the loan' + (noInt ? '' : ' with interest') + ' in <strong>' + num(months) + ' (' + months + ') equal monthly instalments of ' + H.inr(emi) + '</strong> (' + H.words(Math.round(emi)) + ') each, the first on ' + long(H.str(f, 'first')) + ' and the rest on the same day of each following month, the last instalment being adjusted for rounding.' : 'The Borrower shall repay the principal' + (noInt ? '' : ' together with all interest accrued') + ' in one sum on or before <strong>' + long(H.str(f, 'rdate')) + '</strong>.',
        'All payments under this agreement shall be made by account payee cheque, bank draft or electronic transfer to the Lender’s bank account, and never in cash, as sections 185 and 188 of the Income-tax Act, 2025 require for any loan of ₹20,000 or more. The Lender shall acknowledge each payment in writing.',
        (late > 0 ? 'Any amount not paid on its due date shall carry additional interest at ' + late + '% per annum from the due date until payment. ' : '') + 'If the Borrower fails to pay any amount within thirty days of a written reminder, the whole of the outstanding principal and interest shall become payable at once.',
        prepay ? 'The Borrower may repay the whole or any part of the loan before its due date without any charge; interest shall be computed only up to the date of such payment.' : 'The Borrower may repay the loan before its due date only with the Lender’s written consent.',
        'The loan is unsecured. The Borrower declares that the loan is taken in the Borrower’s own name and will be used for a lawful purpose, and that no other person has any claim over it.',
        'This agreement is governed by the laws of India. The courts at ' + city + ' alone shall have jurisdiction over any dispute under it.',
        'This document is the whole agreement between the parties on the loan and may be changed only in writing signed by both. It is executed in two counterparts, one for each party.',
      ];
      sheet.innerHTML = '<h2 style="text-align:center">LOAN AGREEMENT</h2>' +
        '<p>This Loan Agreement is made at ' + (H.esc(H.str(f, 'place')) || '____________') + ' on ' + long(H.str(f, 'date')) + ' between:</p>' +
        '<p>' + party(ln, H.val(f, 'lnage'), H.str(f, 'lnaddr'), H.str(f, 'lnpan')) + ', hereinafter the <strong>Lender</strong>, of the one part; and</p>' +
        '<p>' + party(bn, H.val(f, 'bnage'), H.str(f, 'bnaddr'), '') + ', hereinafter the <strong>Borrower</strong>, of the other part.</p>' +
        '<p>The Borrower has asked the Lender for a loan and the Lender has agreed to advance it on the terms below, which both parties accept.</p>' +
        '<ol>' + clauses.map((c) => '<li>' + c + '</li>').join('') + '</ol>' +
        '<p>In witness whereof the parties have signed this agreement on the date and at the place first written above.</p>' +
        '<div class="sig"><div>' + ln + '<br><span class="muted">Lender</span></div><div>' + bn + '<br><span class="muted">Borrower</span></div></div>' +
        '<div class="sig" style="margin-top:28px"><div>Witness 1<br><span class="muted">Name, address and signature</span></div><div>Witness 2<br><span class="muted">Name, address and signature</span></div></div>';
      rules.innerHTML = '<strong>Stamp paper:</strong> a loan agreement attracts stamp duty under the Stamp Act of the state where it is signed, at a rate each state sets; print it on non-judicial stamp paper or e-stamp of that value before signing, or it may not be accepted as evidence until the duty and penalty are paid. ' +
        '<strong>Cash:</strong> sections 185 and 188 of the Income-tax Act, 2025 bar taking or repaying a loan of ₹20,000 or more other than by account payee cheque, draft or electronic transfer; the agreement is drafted accordingly. ' +
        (noInt ? '<strong>Tax:</strong> an interest-free loan creates no income for the Lender; keep the bank records of disbursal and repayment to show the money was a loan, not a gift or income.' :
          '<strong>Tax:</strong> the interest is taxable in the Lender’s hands as income from other sources. ' + (spec ? '<strong>TDS applies:</strong> the Borrower, being a specified person, must deduct 10% once interest to the Lender exceeds ₹10,000 in the year (Income-tax Act, 2025, section 393(1), Table serial number 5(iii), at the rate in force) and give the Lender the certificate.' : '<strong>No TDS:</strong> only a specified person deducts tax on such interest (section 393(1), Table serial number 5(iii)), so an individual or HUF not liable to tax audit pays the interest gross; the Lender declares it in the return.'));
    });
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>Why write it down</h2>
<p>Money lent to a friend or relative is legally a loan whether or not there is paper, but without paper the lender cannot prove the terms, the borrower cannot prove what was repaid, and the tax department may read the transfer as a gift or unexplained income. A one-page agreement settles the amount, the interest, the dates and the mode of payment, and gives both sides a schedule to point to. This generator produces that page; it is not a substitute for a lawyer where the sum is large or security is involved.</p>
<span class="formula">Monthly instalment with interest = P × m × (1 + m)^n ÷ ((1 + m)^n − 1); interest-free = P ÷ n; all payments by cheque, draft or transfer once the loan is ₹20,000 or more</span>
<h3>The cash rule</h3>
<p>Section 185 of the Income-tax Act, 2025 bars taking a loan or deposit of ₹20,000 or more, counting any earlier unpaid balance from the same person, other than by account payee cheque, account payee bank draft or electronic transfer; section 188 applies the same rule to repayment. Loans from banks, post offices and the Government are exempt, and so are loans between two people who both have only agricultural income. The agreement therefore names the bank mode of disbursal and requires repayment the same way, which also leaves a record both parties can rely on.</p>
<h3>Interest and tax</h3>
<p>There is no legal minimum or maximum rate for a private loan, but several states regulate money lending as a business, so a one-off loan between individuals should stay well short of a lending trade. Interest received is taxable for the lender as income from other sources. Tax at source is deducted only by a specified person, which means a firm, a company, or an individual or HUF whose turnover crosses the audit thresholds; a salaried borrower pays the interest gross and the lender declares it. An interest-free loan creates no income, but the bank trail matters more, since a large unexplained credit in the lender’s or borrower’s account invites questions.</p>
<h3>Stamp duty and witnesses</h3>
<p>A loan agreement is an instrument under each state’s Stamp Act and must be stamped at the state’s rate before or at signing; an unstamped agreement can be impounded and admitted only on payment of the duty with penalty. The rate differs by state and by whether the document is treated as an agreement or a bond, so check the schedule or an e-stamp vendor for your state. Two witnesses are not strictly required for an unsecured loan but make the document far easier to prove.</p>
<h3>What this does not do</h3>
<p>It does not create security over property or a vehicle, which needs a mortgage or hypothecation and usually registration; it does not produce a promissory note, which some lenders take in addition; and it does not compute stamp duty. The <a href="/personal-loan-calculator/">personal loan calculator</a> shows what the same instalments would cost from a bank.</p>`,
  faq: [
    { q: 'Can I lend in cash?', a: '<p>Not ₹20,000 or more. Section 185 of the Income-tax Act, 2025 requires account payee cheque, draft or electronic transfer for the loan, and section 188 for its repayment.</p>' },
    { q: 'Does the borrower deduct TDS on the interest?', a: '<p>Only if the borrower is a firm, a company, or an individual or HUF liable to tax audit, and only once the year’s interest exceeds ₹10,000. A salaried borrower pays the interest without deduction.</p>' },
    { q: 'Is an interest-free loan allowed?', a: '<p>Yes. State it in the agreement and keep the bank records; the lender has no income to declare, and the repayment proves the money was a loan rather than a gift.</p>' },
    { q: 'Does the agreement need registration?', a: '<p>No. An unsecured loan agreement needs stamping under the state Stamp Act but not registration; registration applies to documents creating rights in immovable property.</p>' },
  ],
};
