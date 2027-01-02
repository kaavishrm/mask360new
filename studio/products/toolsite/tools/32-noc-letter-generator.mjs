export default {
  slug: 'noc-letter-generator',
  title: 'NOC Letter Generator',
  h1: 'NOC Letter Generator: a no objection certificate for employment, property, vehicle or bank purposes',
  summary: 'A no objection certificate for the common Indian situations: an employee taking up other work or a visa, a landlord’s NOC for a tenant, a society NOC, a vehicle transfer or loan, written to the right addressee.',
  description: 'Free NOC letter generator for India. Pick the purpose (employee, landlord to tenant, housing society, vehicle transfer, bank loan or other), enter the parties and details, and get a dated no objection certificate on a letterhead block to print or save as PDF. No signup, no watermark.',
  category: 'documents',
  related: ['experience-letter-generator', 'offer-letter-generator', 'rent-agreement-generator', 'rent-receipt-generator'],
  print: true,
  intro: 'Choose what the certificate is for and fill in the parties. The letter updates as you type with wording that fits the purpose, and prints on a single page.',
  tool: `
<form id="f">
  <fieldset><legend>Purpose</legend><div class="grid">
    <label>No objection to<select name="purpose">
      <option value="emp-visa">Employee applying for a visa or travel</option>
      <option value="emp-other">Employee taking up part-time work, study or a side project</option>
      <option value="emp-transfer">Employee transferring to another company or department</option>
      <option value="tenant">Landlord to tenant: use of address for registration, licence or bank account</option>
      <option value="society">Housing society: letting, sale or renovation of a flat</option>
      <option value="vehicle">Vehicle: transfer, re-registration in another state or hypothecation removal</option>
      <option value="bank">Bank loan: borrower or co-owner has no objection to the loan or mortgage</option>
      <option value="other">Other (write the purpose below)</option>
    </select></label>
    <label style="grid-column:1/-1">Purpose in your words (used for the other option, and added as detail otherwise)<input type="text" name="ptext" placeholder="participating in a 10-day conference in Singapore from 10 January 2027"></label>
  </div></fieldset>
  <fieldset><legend>Issued by</legend><div class="grid">
    <label>Name of organisation or person<input type="text" name="co" placeholder="Acme Technologies Pvt Ltd"></label>
    <label>Signatory name<input type="text" name="sig" placeholder="Meera Iyer"></label>
    <label>Signatory designation<input type="text" name="sigd" placeholder="Head of People"></label>
    <label style="grid-column:1/-1">Address<textarea name="coaddr" placeholder="4th Floor, Prestige Tower, MG Road, Bengaluru 560001"></textarea></label>
    <label>Letter date<input type="date" name="date"></label>
    <label>Reference number (optional)<input type="text" name="ref" placeholder="NOC/2026/014"></label>
  </div></fieldset>
  <fieldset><legend>Concerning</legend><div class="grid">
    <label>Name of the person<input type="text" name="who" placeholder="Priya Nair"></label>
    <label>Their relationship or role<input type="text" name="role" placeholder="Senior Analyst, Employee ID EMP-0142"></label>
    <label>Addressee <span class="hint">Who the letter is for</span><input type="text" name="to" placeholder="The Visa Officer, Embassy of Japan, New Delhi"></label>
    <label>Property, vehicle or other subject (if any)<input type="text" name="subject" placeholder="Flat 12, Lake View CHS, Powai, Mumbai 400076"></label>
    <label>Period or dates (if any)<input type="text" name="period" placeholder="10 to 20 January 2027"></label>
    <label style="grid-column:1/-1">Additional statement (optional)<textarea name="extra" placeholder="The employee will resume duties on 21 January 2027 and the company will continue to pay salary during this period."></textarea></label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <div class="sheet letter" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f = document.getElementById('f'), sheet = document.getElementById('sheet');
    f.elements.date.value = H.today();
    const long = (s) => { if (!s) return '____________'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + H.monthName(m - 1) + ' ' + y; };
    H.bind(f, () => {
      const p = f.elements.purpose.value, co = H.esc(H.str(f, 'co')) || '____________', who = H.esc(H.str(f, 'who')) || '____________', role = H.esc(H.str(f, 'role')), subject = H.esc(H.str(f, 'subject')), period = H.esc(H.str(f, 'period')), ptext = H.esc(H.str(f, 'ptext'));
      const rel = role ? ', ' + role + ',' : '';
      let body;
      if (p === 'emp-visa') body = 'This is to certify that <strong>' + who + '</strong>' + rel + ' is a permanent employee of ' + co + '. We have no objection to ' + who + ' travelling abroad' + (ptext ? ' for ' + ptext : '') + (period ? ' during ' + period : '') + '. The employee will resume duties on return, and this certificate is issued for the purpose of a visa application at the employee’s request.';
      else if (p === 'emp-other') body = 'This is to certify that <strong>' + who + '</strong>' + rel + ' is employed with ' + co + '. We have no objection to ' + who + (ptext ? ' ' + ptext : ' taking up the activity described to us') + (period ? ' during ' + period : '') + ', provided it does not conflict with the employee’s duties and obligations to the company, including those of confidentiality.';
      else if (p === 'emp-transfer') body = 'This is to certify that <strong>' + who + '</strong>' + rel + ' is employed with ' + co + '. We have no objection to ' + who + (ptext ? ' ' + ptext : ' being transferred or taking up the position described') + (period ? ' with effect from ' + period : '') + '. All dues with the company are settled and no amount is outstanding.';
      else if (p === 'tenant') body = 'I, the owner of the premises at <strong>' + (subject || '____________') + '</strong>, have no objection to <strong>' + who + '</strong>' + rel + ' who occupies the premises as my tenant' + (period ? ' under an agreement for ' + period : '') + ', using the address of the premises' + (ptext ? ' for ' + ptext : ' for the purpose stated in their application') + '. This certificate does not create any right, title or interest in the premises in favour of the tenant.';
      else if (p === 'society') body = 'The managing committee of ' + co + ' has no objection to <strong>' + who + '</strong>' + rel + ', member in respect of <strong>' + (subject || '____________') + '</strong>, ' + (ptext || 'proceeding as described in the member’s application') + (period ? ' during ' + period : '') + '. The member has no outstanding dues to the society as on the date of this certificate, and the society’s bye-laws and the applicable law continue to apply.';
      else if (p === 'vehicle') body = co + ' has no objection to <strong>' + who + '</strong>' + rel + ' ' + (ptext || 'transferring or re-registering') + ' the vehicle <strong>' + (subject || '____________') + '</strong>' + (period ? ' (' + period + ')' : '') + '. No amount is outstanding in respect of the vehicle and no claim or lien of ours subsists on it.';
      else if (p === 'bank') body = 'I, <strong>' + co + '</strong>, have no objection to <strong>' + who + '</strong>' + rel + ' ' + (ptext || 'availing the loan applied for') + ' against the property <strong>' + (subject || '____________') + '</strong>, and to the creation of a charge or mortgage over it in favour of the lender' + (period ? ' for ' + period : '') + '. I undertake not to deal with the property in a manner inconsistent with that charge while the loan is outstanding.';
      else body = co + ' has no objection to <strong>' + who + '</strong>' + rel + ' ' + (ptext || '____________') + (subject ? ' in respect of ' + subject : '') + (period ? ' during ' + period : '') + '.';
      sheet.innerHTML = '<div class="head"><div><h2>' + co + '</h2><div class="muted">' + H.nl(H.str(f, 'coaddr')) + '</div></div><div class="muted">Date: ' + long(H.str(f, 'date')) + (H.str(f, 'ref') ? '<br>Ref: ' + H.esc(H.str(f, 'ref')) : '') + '</div></div>' +
        '<p>To<br><strong>' + (H.esc(H.str(f, 'to')) || 'Whomsoever it may concern') + '</strong></p>' +
        '<p style="text-align:center"><strong>NO OBJECTION CERTIFICATE</strong></p>' +
        '<p>' + body + '</p>' + (H.str(f, 'extra') ? '<p>' + H.nl(H.str(f, 'extra')) + '</p>' : '') +
        '<p>This certificate is issued at the request of ' + who + ' for the purpose stated above and does not constitute a guarantee or an undertaking of any other kind.</p>' +
        '<div class="sig"><div>For ' + co + '<br><br><br>' + (H.esc(H.str(f, 'sig')) || '____________') + '<br><span class="muted">' + (H.esc(H.str(f, 'sigd')) || 'Authorised signatory') + '</span></div></div>';
    });
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>What a no objection certificate is</h2>
<p>A no objection certificate is a short letter in which a person or organisation with a say in something states that it does not object to a particular act. It has no single legal form; it exists because the body on the other side of a transaction, an embassy, a registrar, a bank, a transport office or a housing society, wants to know that someone who could later complain has agreed in advance. The letter is therefore about three things: who is issuing it and in what capacity, exactly what act they are not objecting to, and any condition attached. The generator writes the body to match the purpose you pick, keeps the parties and dates in the places those bodies expect, and ends with a sentence that limits the letter to the purpose stated, so that it is not later read as a guarantee.</p>
<h3>The common purposes</h3>
<p>An employer issues one for an employee’s visa application, confirming employment and that the person will return; for a side engagement or a course, confirming it does not conflict with the job; or for a transfer. A landlord issues one so a tenant can use the address for a company registration, a licence or a bank account, without granting any interest in the property. A housing society issues one for a member to let, sell or renovate a flat, usually after checking that no dues are outstanding. A vehicle owner, financier or employer issues one for transfer, re-registration in another state or the removal of hypothecation. A co-owner or family member issues one so that a bank may lend against a shared property and take a charge over it. The wording differs in each case, and the generator carries a version for each, with a free-text purpose for anything else.</p>
<h3>Writing one that works</h3>
<p>Address it to the body that asked for it, name the person in full with the relationship or role, describe the act precisely including dates and the property or vehicle concerned, and date and sign it on letterhead with the signatory’s designation. A society certificate should state the resolution or the committee that approved it; a bank certificate should name the property as it appears in the title documents. Keep it to one page. If the recipient has its own format, as some embassies and transport offices do, use that format and this letter as the draft.</p>
<h3>What it does not do</h3>
<p>A no objection certificate does not transfer any right, waive a debt, or bind the issuer to anything beyond the act stated, and the closing sentence says so. A landlord’s certificate does not make the tenant a licensee of the address for all purposes; a society’s certificate does not replace the registrar’s or municipality’s permission; an employer’s certificate for a side project does not alter the employment contract. Where money is at stake, a formal agreement or deed is needed in addition.</p>
<p class="tiny">The letter is a template. Bodies that ask for a no objection certificate may have their own format or require notarisation. Nothing on this page is legal advice.</p>`,
  faq: [
    { q: 'Does an NOC need to be notarised or on stamp paper?', a: '<p>Usually not; a signed letter on letterhead is enough for employers, societies and most embassies. Some registrars and transport offices ask for notarisation or a stamp paper affidavit instead; use their format where they do.</p>' },
    { q: 'Can a tenant get a GST registration on a rented address with this?', a: '<p>The registration needs proof of the premises, typically the rent agreement plus the owner’s consent letter and a utility bill. The landlord-to-tenant option here produces that consent letter; attach the agreement and the bill.</p>' },
    { q: 'Who signs an NOC from a housing society?', a: '<p>The secretary or chairman on behalf of the managing committee, after a resolution if the bye-laws require one. State the committee’s approval in the additional statement.</p>' },
    { q: 'Is an NOC the same as a consent letter?', a: '<p>For most purposes, yes; the names are used interchangeably. A consent letter sometimes grants a positive permission (for example, to use an address) while an NOC records the absence of objection. The wording here does both where the purpose needs it.</p>' },
  ],
};
