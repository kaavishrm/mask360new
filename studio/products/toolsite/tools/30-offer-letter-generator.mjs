export default {
  slug: 'offer-letter-generator',
  title: 'Offer Letter Generator',
  h1: 'Offer Letter Generator: a job offer with CTC, joining date, probation and notice period',
  summary: 'A clean offer letter for an Indian employer: role, CTC with its split, joining date, probation, notice period, documents to bring and an acceptance block.',
  description: 'Free offer letter generator for employers in India. Enter the company, candidate, designation, CTC and its components, joining date, location, probation and notice period, and get a complete offer letter with an acceptance block to print or save as PDF. No signup, no watermark.',
  category: 'documents',
  related: ['experience-letter-generator', 'salary-slip-generator', 'in-hand-salary-calculator', 'noc-letter-generator'],
  print: true,
  intro: 'Fill in the company, the candidate and the terms. The letter updates as you type and prints on a single page with an acceptance block for the candidate to sign.',
  tool: `
<form id="f">
  <fieldset><legend>Company</legend><div class="grid">
    <label>Company name<input type="text" name="co" placeholder="Acme Technologies Pvt Ltd"></label>
    <label>Signatory name<input type="text" name="sig" placeholder="Meera Iyer"></label>
    <label>Signatory designation<input type="text" name="sigd" placeholder="Head of People"></label>
    <label style="grid-column:1/-1">Address<textarea name="coaddr" placeholder="4th Floor, Prestige Tower, MG Road, Bengaluru 560001"></textarea></label>
  </div></fieldset>
  <fieldset><legend>Candidate and role</legend><div class="grid">
    <label>Candidate name<input type="text" name="cand" placeholder="Priya Nair"></label>
    <label>Candidate address (optional)<input type="text" name="caddr" placeholder="Flat 12, Lake View, Powai, Mumbai 400076"></label>
    <label>Designation<input type="text" name="desig" placeholder="Senior Analyst"></label>
    <label>Department<input type="text" name="dept" placeholder="Finance"></label>
    <label>Reporting to<input type="text" name="mgr" placeholder="Finance Controller"></label>
    <label>Work location<input type="text" name="loc" placeholder="Bengaluru"></label>
    <label>Letter date<input type="date" name="date"></label>
    <label>Joining date<input type="date" name="join"></label>
    <label>Offer valid until<input type="date" name="valid"></label>
    <label>Employment type<select name="type"><option>Full-time, permanent</option><option>Full-time, fixed term</option><option>Part-time</option><option>Internship</option></select></label>
  </div></fieldset>
  <fieldset><legend>Compensation (₹ per year)</legend><div class="grid">
    <label>Basic<input type="number" name="basic" value="480000" min="0" step="1000"></label>
    <label>HRA<input type="number" name="hra" value="240000" min="0" step="1000"></label>
    <label>Special allowance<input type="number" name="spl" value="362400" min="0" step="1000"></label>
    <label>Employer PF<input type="number" name="pf" value="57600" min="0" step="100"></label>
    <label>Gratuity provision<input type="number" name="grat" value="0" min="0" step="100"></label>
    <label>Variable pay (at target)<input type="number" name="vp" value="60000" min="0" step="1000"></label>
    <label>Other (insurance, meals)<input type="number" name="oth" value="0" min="0" step="100"></label>
  </div></fieldset>
  <fieldset><legend>Terms</legend><div class="grid">
    <label>Probation (months)<input type="number" name="prob" value="6" min="0" max="12" step="1"></label>
    <label>Notice period (days)<input type="number" name="notice" value="60" min="0" max="180" step="1"></label>
    <label>Notice period during probation (days)<input type="number" name="pnotice" value="15" min="0" max="90" step="1"></label>
    <label>Working days<select name="wd"><option>Monday to Friday</option><option>Monday to Saturday</option><option>Six days, alternate Saturdays off</option></select></label>
    <label style="grid-column:1/-1">Additional terms (one per line, optional)<textarea name="extra" placeholder="Background verification will be completed within 30 days of joining.
Laptop and tools will be provided by the company."></textarea></label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <div class="sheet letter" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f = document.getElementById('f'), sheet = document.getElementById('sheet');
    f.elements.date.value = H.today();
    const j = new Date(); j.setDate(j.getDate() + 30); f.elements.join.value = j.toISOString().slice(0, 10);
    const v = new Date(); v.setDate(v.getDate() + 7); f.elements.valid.value = v.toISOString().slice(0, 10);
    const long = (s) => { if (!s) return '____________'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + H.monthName(m - 1) + ' ' + y; };
    H.bind(f, () => {
      const co = H.esc(H.str(f, 'co')) || 'Company name', cand = H.esc(H.str(f, 'cand')) || '____________', desig = H.esc(H.str(f, 'desig')) || '____________';
      const parts = [['Basic salary', H.val(f, 'basic')], ['House rent allowance', H.val(f, 'hra')], ['Special allowance', H.val(f, 'spl')], ['Employer’s provident fund contribution', H.val(f, 'pf')], ['Gratuity provision', H.val(f, 'grat')], ['Variable pay at target', H.val(f, 'vp')], ['Other benefits', H.val(f, 'oth')]].filter(([, v]) => v > 0);
      const ctc = parts.reduce((a, [, v]) => a + v, 0), fixed = ctc - H.val(f, 'vp');
      const prob = H.val(f, 'prob'), notice = H.val(f, 'notice'), pnotice = H.val(f, 'pnotice');
      const extra = H.str(f, 'extra').split('\n').map((s) => s.trim()).filter(Boolean);
      sheet.innerHTML = '<div class="head"><div><h2>' + co + '</h2><div class="muted">' + H.nl(H.str(f, 'coaddr')) + '</div></div><div class="muted">Date: ' + long(H.str(f, 'date')) + '</div></div>' +
        '<p>To<br><strong>' + cand + '</strong>' + (H.str(f, 'caddr') ? '<br>' + H.esc(H.str(f, 'caddr')) : '') + '</p>' +
        '<p><strong>Subject: Offer of employment as ' + desig + '</strong></p>' +
        '<p>Dear ' + cand + ',</p>' +
        '<p>We are pleased to offer you the position of <strong>' + desig + '</strong>' + (H.str(f, 'dept') ? ' in the ' + H.esc(H.str(f, 'dept')) + ' department' : '') + ' at ' + co + (H.str(f, 'loc') ? ', based at ' + H.esc(H.str(f, 'loc')) : '') + (H.str(f, 'mgr') ? ', reporting to the ' + H.esc(H.str(f, 'mgr')) : '') + '. This is a ' + H.esc(H.str(f, 'type')).toLowerCase() + ' position. Your expected date of joining is <strong>' + long(H.str(f, 'join')) + '</strong>.</p>' +
        '<p><strong>1. Compensation.</strong> Your annual cost to company will be <strong>' + H.inr(ctc) + '</strong> (' + H.words(ctc) + '), made up as follows:</p>' +
        '<table style="width:auto;min-width:320px;margin-bottom:12px"><tbody>' + parts.map(([k, v]) => '<tr><td>' + k + '</td><td>' + H.inr(v) + '</td></tr>').join('') + '<tr><td><strong>Total cost to company</strong></td><td><strong>' + H.inr(ctc) + '</strong></td></tr></tbody></table>' +
        '<p>' + (H.val(f, 'vp') ? 'Variable pay is payable on the achievement of individual and company targets as per the applicable policy; the fixed component is ' + H.inr(fixed) + ' a year. ' : '') + 'Salary is paid monthly in arrears by bank transfer, subject to deduction of tax at source and statutory contributions.</p>' +
        '<p><strong>2. Probation.</strong> ' + (prob ? 'You will be on probation for ' + prob + ' months from the date of joining, which may be extended at the company’s discretion. On satisfactory completion you will be confirmed in writing.' : 'There is no probation period for this position.') + '</p>' +
        '<p><strong>3. Notice period.</strong> Either party may end the employment by giving ' + notice + ' days’ written notice' + (prob && pnotice !== notice ? ', or ' + pnotice + ' days’ notice during probation' : '') + ', or salary in lieu of the notice not served, subject to applicable law. The company may terminate employment without notice for misconduct.</p>' +
        '<p><strong>4. Working hours and leave.</strong> The working week is ' + H.esc(H.str(f, 'wd')).toLowerCase() + '. Leave, holidays and other benefits are as per the company’s policies, which may change from time to time.</p>' +
        '<p><strong>5. Confidentiality and conduct.</strong> You will keep the company’s information confidential during and after your employment, will not engage in any other employment or business while employed, and will follow the company’s policies and code of conduct.</p>' +
        '<p><strong>6. Documents.</strong> Please bring on joining: proof of identity and address, PAN, educational certificates, the relieving letter and last payslips from your previous employer, bank details and passport-size photographs. This offer is subject to verification of these documents and your background.</p>' +
        (extra.length ? '<p><strong>7. Other terms.</strong></p><ol>' + extra.map((t) => '<li>' + H.esc(t) + '</li>').join('') + '</ol>' : '') +
        '<p>Please sign and return a copy of this letter by <strong>' + long(H.str(f, 'valid')) + '</strong> to confirm your acceptance. We look forward to welcoming you.</p>' +
        '<div class="sig"><div>For ' + co + '<br><br><br>' + (H.esc(H.str(f, 'sig')) || '____________') + '<br><span class="muted">' + (H.esc(H.str(f, 'sigd')) || 'Authorised signatory') + '</span></div><div>Accepted<br><br><br>' + cand + '<br><span class="muted">Signature and date</span></div></div>';
    });
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>What an offer letter should settle</h2>
<p>An offer letter is the first written statement of the terms on which someone will work for you, and in a small company it is often the only one until a formal appointment letter or contract follows. It should leave no room for the four conversations that sour a new hire’s first months: what the CTC actually contains, when the probation ends and what confirmation means, how much notice either side owes, and what the company expects of conduct and confidentiality. The generator produces a letter that covers each of these in plain numbered clauses, with the cost to company broken into its components and stated in words, and an acceptance block so the candidate’s signed copy becomes the record.</p>
<h3>Cost to company</h3>
<p>State every component the company counts in the CTC, including the employer’s provident fund share, any gratuity provision and insurance, because that is what a candidate will compare against the number in their head and against the in-hand figure they later see. Separate variable pay from fixed pay and say what the variable depends on. A candidate can check what the offer means in hand with the <a href="/in-hand-salary-calculator/">in-hand salary calculator</a>, which uses the same components.</p>
<h3>Probation and notice</h3>
<p>Probation of three to six months is usual, with a shorter notice period during it. India has no single statute fixing notice periods for private employment; the state Shops and Establishments Act may set a minimum for covered employees, the standing orders apply to larger industrial establishments, and otherwise the contract governs, which is why the letter should state the period clearly and apply it to both sides. Salary in lieu of notice is the common settlement; state it so there is no argument when someone leaves early.</p>
<h3>What this letter is not</h3>
<p>It is not a full employment agreement: intellectual property assignment, non-solicitation, data protection obligations and detailed policies belong in an appointment letter or employee handbook that the employee signs on joining. It is also not a substitute for statutory registrations; the employer still needs to enrol the employee for provident fund and ESI where applicable and to deduct tax at source. Use the additional-terms box for anything specific to the role, such as a bond for training costs or a relocation allowance, and have a lawyer review any clause that restricts the employee after leaving, since such restrictions are largely unenforceable in India.</p>
<p class="tiny">The letter is a template for an ordinary private-sector offer. Government, public-sector and unionised employment have their own rules. Nothing on this page is legal advice.</p>`,
  faq: [
    { q: 'Is an offer letter legally binding?', a: '<p>Once the candidate accepts it, it is a contract of employment on the terms it states, enforceable by either side. That is why the terms should be complete and the acceptance signed and dated.</p>' },
    { q: 'Should the letter show the monthly salary or the annual CTC?', a: '<p>Annual CTC with its components is the convention in India and is what the generator produces. Add a line on the monthly gross if candidates ask; the in-hand calculator shows what it comes to after PF, professional tax and TDS.</p>' },
    { q: 'Can we withdraw an offer after it is accepted?', a: '<p>Withdrawing an accepted offer is a breach and the candidate may claim damages, usually limited to the notice period pay. Make the offer subject to document and background verification, as this letter does, so that a failed check is a lawful ground.</p>' },
    { q: 'Do interns get an offer letter?', a: '<p>Yes, with a stipend in place of CTC and the internship period in place of probation. Choose the internship type above and enter the stipend as the only component.</p>' },
  ],
};
