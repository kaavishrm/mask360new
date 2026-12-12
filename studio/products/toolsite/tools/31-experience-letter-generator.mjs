export default {
  slug: 'experience-letter-generator',
  title: 'Experience Letter Generator',
  h1: 'Experience Letter Generator: a relieving and experience certificate for a departing employee',
  summary: 'A letter confirming designation, dates of employment, last drawn salary if wanted, conduct and that dues are settled, on the company’s letterhead block.',
  description: 'Free experience letter and relieving letter generator for employers in India. Enter the company, the employee, designation, dates of employment, last salary and conduct, and get a signed-style experience certificate to print or save as PDF. No signup, no watermark.',
  category: 'documents',
  related: ['offer-letter-generator', 'salary-slip-generator', 'noc-letter-generator', 'gratuity-calculator'],
  print: true,
  intro: 'Enter the company, the employee and the dates. The letter updates as you type and can be issued as an experience certificate, a relieving letter, or both in one.',
  tool: `
<form id="f">
  <fieldset><legend>Company</legend><div class="grid">
    <label>Company name<input type="text" name="co" placeholder="Acme Technologies Pvt Ltd"></label>
    <label>Signatory name<input type="text" name="sig" placeholder="Meera Iyer"></label>
    <label>Signatory designation<input type="text" name="sigd" placeholder="Head of People"></label>
    <label style="grid-column:1/-1">Address<textarea name="coaddr" placeholder="4th Floor, Prestige Tower, MG Road, Bengaluru 560001"></textarea></label>
  </div></fieldset>
  <fieldset><legend>Employee</legend><div class="grid">
    <label>Employee name<input type="text" name="emp" placeholder="Priya Nair"></label>
    <label>Employee ID<input type="text" name="eid" placeholder="EMP-0142"></label>
    <label>Designation at leaving<input type="text" name="desig" placeholder="Senior Analyst"></label>
    <label>Department<input type="text" name="dept" placeholder="Finance"></label>
    <label>Date of joining<input type="date" name="from" value="2022-07-01"></label>
    <label>Last working day<input type="date" name="to" value="2026-11-30"></label>
    <label>Letter type<select name="kind"><option value="both">Experience and relieving letter</option><option value="exp">Experience certificate only</option><option value="rel">Relieving letter only</option></select></label>
    <label>Letter date<input type="date" name="date"></label>
    <label>Last drawn CTC (₹ per year) <span class="hint">0 to leave it out</span><input type="number" name="ctc" value="0" min="0" step="1000"></label>
    <label>Reason for leaving<select name="reason"><option>resigned</option><option>completed the contract term</option><option>retired</option><option>was relieved on mutual agreement</option></select></label>
    <label style="grid-column:1/-1">Responsibilities (one per line, optional)<textarea name="duties" placeholder="Monthly closing and MIS reporting
GST and TDS compliance
Audit coordination"></textarea></label>
    <label class="chk"><input type="checkbox" name="conduct" checked> Include a line on conduct and performance</label>
    <label class="chk"><input type="checkbox" name="dues" checked> State that all dues are settled and no amount is outstanding either way</label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <div class="sheet letter" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f = document.getElementById('f'), sheet = document.getElementById('sheet');
    f.elements.date.value = H.today();
    const long = (s) => { if (!s) return '____________'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + H.monthName(m - 1) + ' ' + y; };
    function tenure(a, b) {
      if (!a || !b) return '';
      // Inclusive of both days: count to the day after the last working day.
      const [y1, m1, d1] = a.split('-').map(Number); const e = new Date(b + 'T00:00:00'); e.setDate(e.getDate() + 1);
      let months = (e.getFullYear() - y1) * 12 + (e.getMonth() + 1 - m1); if (e.getDate() < d1) months--; if (months < 0) return '';
      const yy = Math.floor(months / 12), mm = months % 12;
      return (yy ? yy + ' year' + (yy > 1 ? 's' : '') : '') + (yy && mm ? ' and ' : '') + (mm ? mm + ' month' + (mm > 1 ? 's' : '') : '') || 'less than a month';
    }
    H.bind(f, () => {
      const co = H.esc(H.str(f, 'co')) || 'Company name', emp = H.esc(H.str(f, 'emp')) || '____________', desig = H.esc(H.str(f, 'desig')) || '____________';
      const kind = f.elements.kind.value, from = H.str(f, 'from'), to = H.str(f, 'to'), ten = tenure(from, to), ctc = H.val(f, 'ctc');
      const duties = H.str(f, 'duties').split('\n').map((s) => s.trim()).filter(Boolean);
      const title = kind === 'exp' ? 'Experience Certificate' : kind === 'rel' ? 'Relieving Letter' : 'Experience and Relieving Letter';
      sheet.innerHTML = '<div class="head"><div><h2>' + co + '</h2><div class="muted">' + H.nl(H.str(f, 'coaddr')) + '</div></div><div class="muted">Date: ' + long(H.str(f, 'date')) + (H.str(f, 'eid') ? '<br>Ref: ' + H.esc(H.str(f, 'eid')) : '') + '</div></div>' +
        '<p style="text-align:center"><strong>' + title.toUpperCase() + '</strong></p>' +
        '<p><strong>TO WHOMSOEVER IT MAY CONCERN</strong></p>' +
        '<p>This is to certify that <strong>' + emp + '</strong>' + (H.str(f, 'eid') ? ' (Employee ID ' + H.esc(H.str(f, 'eid')) + ')' : '') + ' was employed with ' + co + ' from <strong>' + long(from) + '</strong> to <strong>' + long(to) + '</strong>' + (ten ? ', a period of ' + ten : '') + '. At the time of leaving, ' + (f.elements.emp.value ? emp.split(' ')[0] : 'the employee') + ' held the position of <strong>' + desig + '</strong>' + (H.str(f, 'dept') ? ' in the ' + H.esc(H.str(f, 'dept')) + ' department' : '') + (ctc ? ', with a last drawn cost to company of ' + H.inr(ctc) + ' per year' : '') + '.</p>' +
        (duties.length && kind !== 'rel' ? '<p>During this period the responsibilities included:</p><ol>' + duties.map((d) => '<li>' + H.esc(d) + '</li>').join('') + '</ol>' : '') +
        (f.elements.conduct.checked && kind !== 'rel' ? '<p>We found ' + (f.elements.emp.value ? emp.split(' ')[0] : 'the employee') + ' to be sincere, hardworking and professional, and the conduct and performance during the period of employment were satisfactory.</p>' : '') +
        (kind !== 'exp' ? '<p>' + (f.elements.emp.value ? emp : 'The employee') + ' ' + H.esc(H.str(f, 'reason')) + ' and has been relieved from the services of the company with effect from the close of business on <strong>' + long(to) + '</strong>, after completing the handover of responsibilities and company property.</p>' : '') +
        (f.elements.dues.checked ? '<p>All dues have been settled and there is no amount outstanding from either side' + (kind === 'exp' ? '.' : ' as on the date of relieving.') + '</p>' : '') +
        '<p>We wish ' + (f.elements.emp.value ? emp.split(' ')[0] : 'the employee') + ' every success in future endeavours.</p>' +
        '<div class="sig"><div>For ' + co + '<br><br><br>' + (H.esc(H.str(f, 'sig')) || '____________') + '<br><span class="muted">' + (H.esc(H.str(f, 'sigd')) || 'Authorised signatory') + '</span></div></div>';
    });
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>Experience letter and relieving letter</h2>
<p>Two documents close an employment, and they are often combined. The experience certificate states the facts a future employer will check: the dates of employment, the designation held and, where the company is willing to state it, the responsibilities and the last salary. The relieving letter states that the employee has been released from service on a particular date after handing over, which is what the next employer’s onboarding asks for and what proves the person is not still bound to you. Neither has a statutory format in India, but every background verification agency looks for the same lines, and a letter that is vague on dates or designation causes the departing employee real trouble. The generator produces either letter or a combined one on the company’s letterhead block, calculates the tenure in years and months, and keeps the wording factual.</p>
<h3>What to include and what to leave out</h3>
<p>Include the full name, the employee ID if you use one, the exact dates, the final designation and department, and the reason for leaving in neutral terms. The last drawn salary is optional; many companies leave it to the payslips, and the generator omits it when the field is zero. The line on conduct is a courtesy that most employers extend to anyone who left in good standing; leave it unticked rather than write something qualified, because a lukewarm sentence does more harm than silence. Do not include grievances, the circumstances of a dismissal or health information. If the departure was for cause, a bare relieving letter with dates and designation is the usual course.</p>
<h3>Dues and the no-objection line</h3>
<p>The settlement sentence tells the next employer that there is no recovery pending, no bond outstanding and no company property unreturned, and tells the employee that the company has no further claim. Issue it only once the full and final settlement is actually paid and the laptop, cards and documents are back. Where a training bond or an advance is still being recovered, delete the line and address it in the settlement letter instead.</p>
<h3>Timing and signing</h3>
<p>The letter should carry the last working day as the relieving date and be issued on or shortly after it; a dated, signed copy on letterhead is what verification agencies accept, and an email from an official address with the same content is generally accepted as well. Sign it by a person authorised to do so, usually HR or a director, and keep a copy in the personnel file. A former employee who asks years later is entitled to the same facts, so the file matters.</p>
<p class="tiny">The letter is a template for ordinary private-sector employment. Nothing on this page is legal advice.</p>`,
  faq: [
    { q: 'Is an employer required to give an experience letter?', a: '<p>No central law requires it, though some state Shops and Establishments rules and standing orders provide for a service certificate on request, and it is the universal practice. Refusing one is a poor way to end a relationship and invites a complaint.</p>' },
    { q: 'Should the letter mention the reason for leaving?', a: '<p>A neutral reason (resigned, completed the term, retired) is normal and expected. The generator offers those and avoids anything evaluative.</p>' },
    { q: 'The employee left without serving notice. What do we write?', a: '<p>State the dates and designation and leave out the conduct and dues lines. Many companies issue only a relieving letter in that case and settle recovery of notice pay separately.</p>' },
    { q: 'Can we backdate or extend the dates as a favour?', a: '<p>No. The letter is relied on by third parties and a false certificate exposes the company and the signatory. State the actual dates.</p>' },
  ],
};
