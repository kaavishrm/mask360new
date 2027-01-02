export default {
  slug: 'rent-agreement-generator',
  title: 'Rent Agreement Generator',
  h1: 'Rent Agreement Generator: an 11-month residential rent or leave and licence agreement with the standard clauses',
  summary: 'Parties, premises, rent, deposit, term, lock-in, notice, maintenance and use clauses, with the registration, stamp duty and TDS rules that apply.',
  description: 'Free rent agreement generator for India. Enter the landlord, tenant, premises, monthly rent, deposit, start date and term, and get a complete residential rent agreement or leave and licence agreement with numbered clauses, witnesses and signature blocks to print on stamp paper or save as PDF, plus the registration, stamp duty and TDS rules that apply.',
  category: 'documents',
  related: ['rent-receipt-generator', 'noc-letter-generator', 'hra-calculator', 'tds-on-salary-calculator'],
  print: true,
  intro: 'Fill in the two parties, the premises and the money terms. The agreement updates as you type with the clauses landlords and tenants in India actually argue about, and tells you whether it needs registration and whether the tenant must deduct tax on the rent.',
  tool: `
<form id="f">
  <div class="grid-2">
  <fieldset><legend>Landlord (owner)</legend><div class="grid">
    <label>Full name<input type="text" name="ll" placeholder="Sunita Verma"></label>
    <label>Age<input type="number" name="llage" value="" min="18" max="110" placeholder="52"></label>
    <label style="grid-column:1/-1">Address<textarea name="lladdr" placeholder="Bungalow 7, Model Colony, Pune 411016"></textarea></label>
    <label>PAN (optional)<input type="text" name="llpan" placeholder="ABCDE1234F" maxlength="10" style="text-transform:uppercase"></label>
  </div></fieldset>
  <fieldset><legend>Tenant (licensee)</legend><div class="grid">
    <label>Full name<input type="text" name="tn" placeholder="Rahul Sharma"></label>
    <label>Age<input type="number" name="tnage" value="" min="18" max="110" placeholder="31"></label>
    <label style="grid-column:1/-1">Permanent address<textarea name="tnaddr" placeholder="H. No. 22, Sector 15, Rohini, Delhi 110085"></textarea></label>
    <label>Occupation<input type="text" name="tnocc" placeholder="Software engineer"></label>
  </div></fieldset>
  </div>
  <fieldset><legend>Premises and term</legend><div class="grid">
    <label style="grid-column:1/-1">Premises<textarea name="prem" placeholder="Flat 302, 3rd floor, Sunrise Apartments, Baner Road, Pune 411045, with one covered car park"></textarea></label>
    <label>State<select name="state"><option value="MH">Maharashtra (leave and licence)</option><option value="KA">Karnataka</option><option value="DL">Delhi</option><option value="TN">Tamil Nadu</option><option value="TG">Telangana</option><option value="GJ">Gujarat</option><option value="UP">Uttar Pradesh</option><option value="WB">West Bengal</option><option value="OT">Other state</option></select></label>
    <label>Furnishing<select name="furn"><option>unfurnished</option><option>semi-furnished</option><option>fully furnished</option></select></label>
    <label>Start date<input type="date" name="start" value="2026-12-01"></label>
    <label>Term (months)<input type="number" name="term" value="11" min="1" max="60" step="1"></label>
    <label>Lock-in period (months) <span class="hint">0 for none</span><input type="number" name="lock" value="6" min="0" max="60" step="1"></label>
    <label>Notice period (months)<input type="number" name="notice" value="1" min="0" max="6" step="1"></label>
  </div></fieldset>
  <fieldset><legend>Money</legend><div class="grid">
    <label>Monthly rent (₹)<input type="number" name="rent" value="25000" min="0" step="500"></label>
    <label>Rent due on the<select name="due"><option value="1">1st</option><option value="5" selected>5th</option><option value="7">7th</option><option value="10">10th</option></select> of each month</label>
    <label>Security deposit (₹)<input type="number" name="dep" value="50000" min="0" step="1000"></label>
    <label>Maintenance charges paid by<select name="maint"><option value="tenant">tenant, to the society</option><option value="landlord">landlord (included in rent)</option></select></label>
    <label>Electricity, water, gas and internet paid by<select name="util"><option value="tenant">tenant, as per bills</option><option value="landlord">landlord</option></select></label>
    <label>Rent increase on renewal (%)<input type="number" name="esc" value="5" min="0" max="50" step="1"></label>
    <label>Agreement date<input type="date" name="date"></label>
    <label>Place of signing<input type="text" name="place" placeholder="Pune"></label>
  </div></fieldset>
  <div class="actions"><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <p class="note tool-note" id="rules"></p>
  <div class="sheet letter" id="sheet"></div>
</form>`,
  script: function () {
    const H = window.H;
    const f = document.getElementById('f'), sheet = document.getElementById('sheet'), rules = document.getElementById('rules');
    f.elements.date.value = H.today();
    const long = (s) => { if (!s) return '____________'; const [y, m, d] = s.split('-').map(Number); return d + ' ' + H.monthName(m - 1) + ' ' + y; };
    const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
    const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    const num = (n) => (n <= 12 ? NUM[n] : String(n));
    H.bind(f, () => {
      const mh = f.elements.state.value === 'MH', ll = H.esc(H.str(f, 'll')) || '____________', tn = H.esc(H.str(f, 'tn')) || '____________';
      const rent = H.val(f, 'rent'), dep = H.val(f, 'dep'), term = Math.round(H.val(f, 'term')), lock = Math.round(H.val(f, 'lock')), notice = Math.round(H.val(f, 'notice')), esc = H.val(f, 'esc');
      const start = H.str(f, 'start'); let end = '';
      if (start) { const [y, m, d] = start.split('-').map(Number); const e = new Date(y, m - 1 + term, d); e.setDate(e.getDate() - 1); end = e.getFullYear() + '-' + String(e.getMonth() + 1).padStart(2, '0') + '-' + String(e.getDate()).padStart(2, '0'); }
      const who = mh ? ['Licensor', 'Licensee', 'LEAVE AND LICENCE AGREEMENT', 'licence'] : ['Landlord', 'Tenant', 'RENT AGREEMENT', 'tenancy'];
      const tds = rent > 50000;
      const party = (name, age, addr, extra) => '<strong>' + name + '</strong>' + (age ? ', aged about ' + age + ' years' : '') + (addr ? ', residing at ' + H.nl(addr) : '') + (extra || '');
      const clauses = [
        'The ' + who[0] + ' grants to the ' + who[1] + ' the ' + who[3] + ' of the ' + H.esc(H.str(f, 'furn')) + ' premises at <strong>' + (H.nl(H.str(f, 'prem')) || '____________') + '</strong> (the Premises) for residential use by the ' + who[1] + ' and the ' + who[1] + '’s family only, for a period of <strong>' + num(term) + ' (' + term + ') months</strong> from <strong>' + long(start) + '</strong> to <strong>' + long(end) + '</strong>.',
        'The ' + who[1] + ' shall pay a monthly ' + (mh ? 'licence fee' : 'rent') + ' of <strong>' + H.inr(rent) + '</strong> (' + H.words(rent) + ') on or before the ' + ord(H.val(f, 'due')) + ' day of each month by bank transfer to the ' + who[0] + '’s account, and the ' + who[0] + ' shall issue a receipt for each payment.',
        'The ' + who[1] + ' has paid an interest-free refundable security deposit of <strong>' + H.inr(dep) + '</strong> (' + H.words(dep) + '), which the ' + who[0] + ' shall refund within fifteen days of the ' + who[1] + ' vacating and handing over possession, after deducting unpaid ' + (mh ? 'licence fee' : 'rent') + ', unpaid bills and the cost of repairing damage beyond normal wear and tear, with an itemised statement of any deduction.',
        (lock ? 'Neither party shall terminate this agreement during the first ' + num(lock) + ' (' + lock + ') months (the lock-in period). ' : '') + (notice ? 'After ' + (lock ? 'the lock-in period' : 'the commencement') + ', either party may terminate it by giving ' + num(notice) + ' (' + notice + ') month' + (notice > 1 ? 's’' : '’s') + ' written notice to the other' + (lock ? ', and a ' + who[1] + ' who leaves during the lock-in period shall pay the ' + (mh ? 'licence fee' : 'rent') + ' for the unexpired lock-in period' : '') + '.' : 'Either party may terminate this agreement by written notice as agreed between them.'),
        'Maintenance charges of the society or building shall be paid by the ' + (f.elements.maint.value === 'tenant' ? who[1] : who[0]) + '. Electricity, water, gas, internet and similar charges for the period of occupation shall be paid by the ' + (f.elements.util.value === 'tenant' ? who[1] + ' as per the bills' : who[0]) + '. Property tax shall be paid by the ' + who[0] + '.',
        'The ' + who[1] + ' shall use the Premises only for residence, shall not sublet, assign or part with possession of any part of it, shall not carry on any business or unlawful activity in it, shall not make structural changes or alterations without the ' + who[0] + '’s written consent, and shall keep the Premises and its fittings in good condition, minor day-to-day repairs being at the ' + who[1] + '’s cost and major and structural repairs at the ' + who[0] + '’s cost.',
        'The ' + who[0] + ' may inspect the Premises at a reasonable time after giving at least twenty-four hours’ notice. The ' + who[0] + ' confirms that the ' + who[0] + ' has the right to let the Premises and shall ensure the ' + who[1] + '’s peaceful possession during the term provided the ' + who[1] + ' performs these terms.',
        'The ' + who[1] + ' shall hand over vacant possession of the Premises with the fittings listed in the annexure on expiry or earlier termination, in the condition received save for normal wear and tear. If the ' + who[1] + ' fails to vacate, the ' + who[1] + ' shall pay ' + (mh ? 'compensation' : 'mesne profits') + ' at twice the monthly ' + (mh ? 'licence fee' : 'rent') + ' for the period of overstay, without prejudice to the ' + who[0] + '’s other remedies.',
        'This agreement may be renewed for a further term by mutual written agreement' + (esc ? ', with the monthly ' + (mh ? 'licence fee' : 'rent') + ' increased by ' + esc + ' per cent' : '') + '. ' + (mh ? 'This agreement creates a licence only and does not create any tenancy or other interest in the Premises in favour of the Licensee; the Licensor retains possession and control of the Premises.' : 'This agreement does not create any right, title or interest in the Premises in favour of the Tenant beyond the tenancy for the term stated.'),
        (tds ? 'As the monthly ' + (mh ? 'licence fee' : 'rent') + ' exceeds fifty thousand rupees, the ' + who[1] + ' shall deduct tax at source at the applicable rate under the Income-tax Act, 2025 on the ' + (mh ? 'licence fee' : 'rent') + ' and furnish the certificate of deduction to the ' + who[0] + '. ' : '') + 'Any dispute shall be resolved amicably, failing which the courts at ' + (H.esc(H.str(f, 'place')) || '____________') + ' shall have jurisdiction. Stamp duty and registration charges shall be ' + (mh ? 'borne as agreed between the parties, the Licensor being responsible for registration under Section 55 of the Maharashtra Rent Control Act, 1999' : 'borne equally by the parties') + '.',
      ];
      sheet.innerHTML = '<p style="text-align:center"><strong>' + who[2] + '</strong></p>' +
        '<p>This agreement is made at ' + (H.esc(H.str(f, 'place')) || '____________') + ' on ' + long(H.str(f, 'date')) + ' between</p>' +
        '<p>' + party(ll, H.val(f, 'llage'), H.str(f, 'lladdr'), H.str(f, 'llpan') ? ', PAN ' + H.esc(H.str(f, 'llpan').toUpperCase()) : '') + ' (the <strong>' + who[0] + '</strong>, which expression includes heirs, successors and assigns) of the one part, and</p>' +
        '<p>' + party(tn, H.val(f, 'tnage'), H.str(f, 'tnaddr'), H.str(f, 'tnocc') ? ', ' + H.esc(H.str(f, 'tnocc')) : '') + ' (the <strong>' + who[1] + '</strong>) of the other part.</p>' +
        '<p>The ' + who[0] + ' is the owner of the Premises described below and has agreed to give it on ' + who[3] + ' to the ' + who[1] + ', and the parties agree as follows:</p>' +
        '<ol>' + clauses.map((c) => '<li>' + c + '</li>').join('') + '</ol>' +
        '<p><strong>Annexure: fittings and fixtures.</strong> ____________________________________________</p>' +
        '<p>In witness whereof the parties have signed this agreement on the date first written above.</p>' +
        '<div class="sig"><div>' + ll + '<br><span class="muted">' + who[0] + '</span></div><div>' + tn + '<br><span class="muted">' + who[1] + '</span></div></div>' +
        '<div class="sig" style="margin-top:28px"><div>Witness 1<br><span class="muted">Name, address and signature</span></div><div>Witness 2<br><span class="muted">Name, address and signature</span></div></div>';
      rules.innerHTML = (mh ? '<strong>Maharashtra:</strong> every leave and licence agreement must be in writing and registered, the responsibility is the licensor’s, and an unregistered agreement lets the licensee’s version of the terms prevail (Section 55, Maharashtra Rent Control Act, 1999; punishable with up to three months’ imprisonment or a fine up to ₹5,000). ' :
        (term > 12 ? '<strong>Registration required:</strong> a lease for a term exceeding one year must be registered under Section 17(1)(d) of the Registration Act, 1908; an unregistered one cannot be used as evidence of its terms. ' : '<strong>Registration:</strong> a term of ' + term + ' months with monthly rent is outside compulsory registration under Section 17(1)(d) of the Registration Act, 1908, which is why eleven months is the convention; some states (Uttar Pradesh among them) and most lenders and licensing bodies still want it registered, and a registered agreement is far easier to enforce. ')) +
        'Stamp duty is set by each state and is usually paid by printing the agreement on stamp paper or e-stamp of the required value before signing. ' +
        (tds ? '<strong>TDS applies:</strong> the tenant, if an individual or HUF not liable to tax audit, must deduct 2 per cent of the rent for the year in the last month of the tenancy or the financial year, because the rent exceeds ₹50,000 a month (Section 393(1), Table Sl. No. 2(i) of the Income-tax Act, 2025, the former Section 194-IB), without a TAN, and give the landlord the certificate.' : 'No TDS by an individual tenant: the rent is ₹50,000 a month or less.');
    });
    document.getElementById('pr').addEventListener('click', () => H.print());
  },
  explainer: `
<h2>What the agreement covers</h2>
<p>A residential rent agreement in India does three jobs: it proves the tenancy exists and on what terms, it sets the rules both sides will be held to when they disagree, and it is the document a bank, a registrar, a gas connection or a passport office will ask for as proof of address. The generator produces a complete agreement with the ten clauses that matter: the premises and term, the rent and its due date, the deposit and the rules for its refund, the lock-in and notice periods, who pays maintenance and utilities, use and subletting, inspection and quiet enjoyment, handover and overstay, renewal and the nature of the right granted, and tax, disputes and stamp duty. In Maharashtra it switches to the leave and licence form, where the owner keeps possession and the occupant has a licence, which is the form the state’s law expects and the form registrars there process.</p>
<h3>Eleven months and registration</h3>
<p>Under Section 17(1)(d) of the Registration Act, 1908, a lease of immovable property from year to year, for a term exceeding one year, or reserving a yearly rent must be registered, and an unregistered document that should have been registered cannot be used as evidence of the lease it records. An agreement for eleven months with monthly rent falls outside that rule, which is why the eleven-month agreement became the convention: it can be signed on stamp paper without a visit to the registrar. Maharashtra is the exception: Section 55 of the Maharashtra Rent Control Act, 1999 requires every leave and licence or letting agreement to be in writing and registered whatever its term, makes the landlord responsible for doing so, lets the tenant’s version of the terms prevail if it is not, and punishes a defaulting landlord with imprisonment of up to three months or a fine of up to ₹5,000. The generator states the rule that applies to the state and term you choose.</p>
<h3>Stamp duty</h3>
<p>Stamp duty on a rent agreement is a state matter and the amount depends on the state, the rent, the deposit and the term. The agreement is printed on non-judicial stamp paper or e-stamp of the required value before signing, or stamped at registration where it is registered; an under-stamped agreement attracts a penalty and may be refused as evidence until the duty and penalty are paid. The generator does not calculate stamp duty; check the state’s schedule or the e-stamping portal for the figure.</p>
<h3>Tax on the rent</h3>
<p>An individual or Hindu undivided family tenant who is not liable to tax audit must deduct tax at 2 per cent when the rent exceeds ₹50,000 for a month or part of a month, once a year in the last month of the tenancy or of the financial year, under the Income-tax Act, 2025 (the former Section 194-IB), without needing a tax deduction account number, and give the landlord the certificate. The generator adds a clause and a note when the rent you enter crosses the threshold. The landlord declares the rent as income from house property; a tenant claiming house rent allowance needs the landlord’s PAN where the rent exceeds ₹1 lakh a year, which is why the PAN field is on the form.</p>
<h3>Deposit, lock-in and notice</h3>
<p>Two to three months’ rent is the usual deposit outside Mumbai and Bengaluru, where larger deposits are common; the agreement makes it refundable within fifteen days of handover with an itemised statement of deductions. A lock-in protects the landlord against an early exit and the tenant against early eviction, and the clause makes a tenant who leaves early liable for the balance of the lock-in. A notice period of one month after the lock-in is standard. Change any of these in the form.</p>
<p class="tiny">The agreement is a template for an ordinary residential letting between individuals. Commercial premises, paying-guest arrangements and tenancies under a state rent control law need different terms. Nothing on this page is legal advice.</p>`,
  faq: [
    { q: 'Do I have to register an 11-month agreement?', a: '<p>Not under the Registration Act, since the term does not exceed one year, but Maharashtra requires it for every leave and licence agreement, Uttar Pradesh requires it under its 2021 tenancy law, and banks and licensing bodies often insist on it. Registration also makes the agreement far easier to enforce.</p>' },
    { q: 'Why does the Maharashtra version say licence instead of tenancy?', a: '<p>Maharashtra practice uses leave and licence so that the occupant gets no tenancy rights under the Rent Control Act; the owner keeps legal possession and the occupant has permission to use the premises. The registrar’s online system is built for that form.</p>' },
    { q: 'Can the landlord keep the deposit for repainting?', a: '<p>Only for damage beyond normal wear and tear, which the clause states. Routine repainting between tenants is the landlord’s cost unless the agreement says otherwise. Take dated photographs at move-in and move-out.</p>' },
    { q: 'What if the rent is above ₹50,000 a month?', a: '<p>The tenant, if an individual not under tax audit, deducts 2 per cent of the year’s rent in the last month and pays it to the Government with the prescribed challan-cum-statement, then gives the landlord the certificate. The generator adds the clause and a note when the rent crosses the threshold.</p>' },
  ],
};
