import noticeRules, { noticeMath } from './lib/notice-rules.mjs';

export default {
  slug: 'notice-to-vacate-letter-generator',
  title: 'Notice to Vacate Letter Generator',
  h1: 'Notice to Vacate Letter Generator: a tenant’s notice of intent to vacate or a landlord’s notice to quit, dated to your state’s rule',
  summary: 'Pick the state and who is giving notice. Get the earliest legal last day, choose a later one if you like, and print a letter that cites the statute.',
  description: 'Free notice to vacate letter generator for month-to-month tenancies in 50 US states, in a tenant version (notice of intent to vacate, with forwarding address and inspection request) and a landlord version (notice of termination of tenancy). The tool applies the state’s notice period and rent-day alignment, sets the last day of the tenancy, and writes a letter citing the statute to print or save as PDF.',
  category: 'documents',
  lib: [noticeRules, noticeMath],
  related: ['notice-to-vacate-date-calculator', 'move-out-inspection-checklist', 'security-deposit-return-deadline-calculator', 'rent-increase-notice-generator'],
  intro: 'A notice to vacate is only as good as its date. Choose the state and whether you are the tenant or the landlord, enter the day you will deliver the notice and the rent due day, and the tool works out the earliest last day the statute allows. Pick a later day if you want one, fill in the names, and print. Everything stays in your browser.',
  tool: `
<form id="f">
  <div class="grid-2">
    <label>State<select name="state" id="state"></select></label>
    <label>Who is giving notice<select name="who"><option value="tenant">Tenant (moving out)</option><option value="landlord">Landlord (ending the tenancy)</option></select></label>
    <label>Notice will be delivered on<input type="date" name="date"></label>
    <label>Rent is due on the<select name="due"></select></label>
    <label>How long the tenant has lived there (months) <span class="hint">Sets the period in California and New York</span><input type="number" name="months" value="18" min="0" step="1"></label>
    <label>Last day you want (optional) <span class="hint">Leave blank for the earliest day the law allows</span><input type="date" name="want"></label>
    <label id="tn-l">Tenant name(s)<input type="text" name="tn" placeholder="Sam Rivera"></label>
    <label id="ll-l">Landlord or manager name<input type="text" name="ll" placeholder="Jordan Lee"></label>
    <label>Rental property address<textarea name="prop" placeholder="Apt 4B, 88 Elm Avenue, Columbus, OH 43215"></textarea></label>
    <label>Address of the person receiving the notice<textarea name="toaddr" placeholder="12 Oak Street, Columbus, OH 43215"></textarea></label>
    <label id="fwd-l">Forwarding address for the deposit <span class="hint">Tenant letters only</span><textarea name="fwd" placeholder="Your new address"></textarea></label>
    <label id="why-l" hidden>Reason (optional, required where the state needs cause)<input type="text" name="why" placeholder="Owner will occupy the unit"></label>
    <label>Delivery<select name="how"><option>Hand delivered</option><option>First-class mail</option><option>Certified mail</option><option>Email, as the lease allows</option></select></label>
  </div>
  <div class="result" id="out"></div>
  <div class="actions"><button type="button" class="btn" id="go">Generate letter</button><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <p class="tool-note note">Tip: in the print dialog, set destination to Save as PDF. Sign it, keep a copy and keep proof of delivery.</p>
  <div class="sheet" id="sheet" hidden></div>
</form>`,
  script: function () {
    const H = window.H, RULES = noticeRules(), M = noticeMath();
    const f = document.getElementById('f'), out = document.getElementById('out'), sheet = document.getElementById('sheet');
    f.elements.state.innerHTML = RULES.slice().sort((a, b) => a.name.localeCompare(b.name)).map((r) => '<option value="' + r.code + '">' + r.name + '</option>').join('');
    f.elements.state.value = 'OH';
    f.elements.date.value = H.today();
    const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
    f.elements.due.innerHTML = Array.from({ length: 28 }, (_, i) => '<option value="' + (i + 1) + '">' + ord(i + 1) + ' of the month</option>').join('');
    let last = null;
    function compute() {
      const r = RULES.find((x) => x.code === f.elements.state.value), who = H.str(f, 'who'), notice = H.parse(H.str(f, 'date')), due = H.val(f, 'due'), months = H.val(f, 'months'), want = H.parse(H.str(f, 'want'));
      if (!notice) return null;
      const spec = who === 'tenant' ? r.tenant : r.landlord, req = M.pick(spec, months);
      const align = who === 'landlord' && r.landlordAlign ? r.landlordAlign : r.align;
      if (req.cause && req.days == null && req.months == null) return { r, who, notice, req, blocked: true };
      if (req.lease) return want ? { r, who, notice, due, months, req, align, e: { ends: want, target: want, due: null }, ends: want, warn: '' } : { r, who, notice, req, lease: true };
      const e = M.endDate(notice, req, align, due);
      let ends = e.ends, warn = '';
      if (want && want > ends) { ends = want; if (align === 'period' && M.addDays(want, 1).getDate() !== due) warn = 'In ' + r.name + ' the notice runs to the end of a rental period, and ' + H.mdy(want) + ' is not the day before the rent day. The letter uses your date; check that the lease allows ending mid-period, or pick ' + H.mdy(M.addDays(M.nextDue(M.addDays(want, 1), due), -1)) + ' instead.'; }
      else if (want && want <= ends && want.getTime() !== e.ends.getTime()) warn = H.mdy(want) + ' is earlier than the statute allows for a notice delivered on ' + H.mdy(notice) + ', so the earliest lawful day, ' + H.mdy(e.ends) + ', is used. Deliver the notice sooner to end earlier.';
      return { r, who, notice, due, months, req, align, e, ends, warn };
    }
    function show() {
      const c = compute(); last = c;
      f.elements.who.value === 'tenant' ? (document.getElementById('fwd-l').hidden = false, document.getElementById('why-l').hidden = true) : (document.getElementById('fwd-l').hidden = true, document.getElementById('why-l').hidden = false);
      if (!c) { out.innerHTML = '<p class="note">Enter the date the notice will be delivered.</p>'; return; }
      const src = '<p class="tiny">Source: ' + c.r.cite + ', read in the ' + c.r.source + ' on ' + c.r.verified + '. <a href="' + c.r.url + '" rel="noopener">Read the section</a>. A lease may require longer notice, and the longer period controls. Where a statute counts from receipt, allow for delivery time. Local ordinances (Chicago, New York City, Seattle, Baltimore City and others) add rules this tool does not apply.</p>';
      if (c.blocked) {
        out.innerHTML = '<div class="big"><div class="stat best"><b>Cause required</b><span>In ' + c.r.name + ' a landlord cannot end a month-to-month tenancy by notice alone</span></div></div>' +
          '<p class="note">' + (c.req.note ? c.req.note.charAt(0).toUpperCase() + c.req.note.slice(1) + '.' : '') + ' This tool does not write for-cause notices, which have their own grounds, wording and periods. The tenant’s notice in ' + c.r.name + ' is unaffected: switch the giver to Tenant.</p><h3>The rule</h3><p>' + c.r.rule + '</p>' + src;
        sheet.hidden = true; return;
      }
      if (c.lease) {
        out.innerHTML = '<div class="big"><div class="stat best"><b>Set by the lease</b><span>In ' + c.r.name + ' no statute sets the ' + c.who + '’s notice</span></div></div>' +
          '<p class="note" id="warn">' + c.req.note.charAt(0).toUpperCase() + c.req.note.slice(1) + '. Enter the last day you want above and the letter will use it.</p><h3>The rule</h3><p>' + c.r.rule + '</p>' + src;
        sheet.hidden = true; return;
      }
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.mdy(c.ends) + '</b><span>Last day of the tenancy stated in the letter' + (c.ends.getTime() !== c.e.ends.getTime() ? ' (earliest lawful day: ' + H.mdy(c.e.ends) + ')' : '') + '</span></div>' +
        '<div class="stat"><b>' + M.label(c.req) + '</b><span>Notice the statute requires from the ' + c.who + '</span></div>' +
        '<div class="stat"><b>' + (c.align === 'period' ? 'Rent day' : 'Any day') + '</b><span>' + (c.align === 'period' ? 'The notice must run to the end of a rental period' : 'The days run from the notice; it need not end on a rent day') + '</span></div></div>' +
        (c.warn ? '<p class="note" id="warn">' + c.warn + '</p>' : '') +
        (c.req.lease ? '<p class="note">No statute sets this notice in ' + c.r.name + ', so the letter uses the day you entered. ' + c.req.note.charAt(0).toUpperCase() + c.req.note.slice(1) + '.</p>' : '<p class="note">Counted from ' + H.mdy(c.notice) + ', the ' + M.label(c.req) + ' run out on ' + H.mdy(c.e.target) + (c.e.due ? ', the first rent day on or after that is ' + H.mdy(c.e.due) + ', so the earliest last day is ' + H.mdy(c.e.ends) : ', which is the earliest last day') + '.' + (c.req.note ? ' Note: ' + c.req.note + '.' : '') + '</p>') +
        '<h3>The rule</h3><p>' + c.r.rule + '</p>' + src;
    }
    function gen() {
      show(); const c = last; if (!c || c.blocked || c.lease) return;
      const tn = H.str(f, 'tn') || '____________', ll = H.str(f, 'll') || '____________', prop = H.str(f, 'prop') || '____________', toaddr = H.str(f, 'toaddr'), fwd = H.str(f, 'fwd'), why = H.str(f, 'why'), how = H.str(f, 'how');
      const given = c.req.lease ? 'This notice is given as the rental agreement requires; no statute in ' + c.r.name + ' sets a ' + c.who + '’s notice period (' + c.r.cite + '). Delivered by: ' + H.esc(how) + '.' : 'This notice is given ' + M.label(c.req) + ' or more before that date' + (c.align === 'period' ? ', and ends the tenancy at the end of a rental period,' : '') + ' as ' + c.r.cite + ' requires. Delivered by: ' + H.esc(how) + '.';
      if (c.who === 'tenant') {
        sheet.innerHTML = '<div class="row"><h2>Notice of Intent to Vacate</h2><div class="muted">Date: ' + H.mdy(c.notice) + '</div></div>' +
          '<p><strong>To:</strong> ' + H.esc(ll) + (toaddr ? '<br>' + H.nl(toaddr) : '') + '</p>' +
          '<p><strong>Re:</strong> ' + H.nl(prop) + '</p>' +
          '<p>I give notice that I will vacate the premises at ' + H.nl(prop) + ' and return possession and all keys on or before <strong>' + H.mdy(c.ends) + '</strong>, which will be the last day of my month-to-month tenancy. Rent will be paid through that date.</p>' +
          '<p>Please return my security deposit, with the itemized statement of any deductions that ' + c.r.name + ' law requires, to the forwarding address below. I ask to be present at the move-out inspection and request written notice of its date and time.</p>' +
          '<p><strong>Forwarding address:</strong><br>' + (fwd ? H.nl(fwd) + '</p>' : '</p><div class="line"></div><div class="line"></div>') +
          '<p class="muted">' + given + '</p>' +
          '<div class="sig"><div>' + H.esc(tn) + '<br><br>Signature of tenant</div><div>Date</div></div>';
      } else {
        sheet.innerHTML = '<div class="row"><h2>Notice to Vacate</h2><div class="muted">Date: ' + H.mdy(c.notice) + '</div></div>' +
          '<p><strong>To:</strong> ' + H.esc(tn) + ', and all other occupants<br>' + H.nl(prop) + '</p>' +
          '<p>You are notified that your month-to-month tenancy of the premises at ' + H.nl(prop) + ' will end on <strong>' + H.mdy(c.ends) + '</strong>. You must vacate, remove your belongings and return possession and all keys by the end of that day. Rent remains due through ' + H.mdy(c.ends) + ' on the usual terms.</p>' +
          (why ? '<p><strong>Reason:</strong> ' + H.esc(why) + '</p>' : '') +
          '<p>Your security deposit will be accounted for as ' + c.r.name + ' law requires. Please give a forwarding address in writing so the statement and any refund can reach you. Leave the premises clean and in the condition you received them, allowing for ordinary wear.</p>' +
          '<p class="muted">' + given + (c.req.cause ? ' ' + c.req.note.charAt(0).toUpperCase() + c.req.note.slice(1) + '.' : '') + '</p>' +
          '<div class="sig"><div>' + H.esc(ll) + (toaddr ? '<br><span class="muted">' + H.nl(toaddr) + '</span>' : '') + '<br><br>Signature of landlord or agent</div><div>Date</div></div>';
      }
      sheet.hidden = false;
    }
    H.bind(f, show);
    document.getElementById('go').addEventListener('click', gen);
    document.getElementById('pr').addEventListener('click', () => { gen(); H.print(); });
  },
  explainer: `
<h2>What a notice to vacate has to say</h2>
<p>Every state in the list lets either side end a month-to-month tenancy with written notice, and almost every dispute about such a notice is about the date. The statute sets a minimum period: a number of days in most states, one month in Indiana, Michigan, Missouri, New Jersey and Texas, and a tiered period in California and New York where a landlord’s notice grows with the tenant’s length of occupancy. In about half the states the period must also end at the end of a rental period, so a notice delivered on the 27th with rent due on the 1st does not end the tenancy 30 days later on the 27th but on the last day of the following month. This tool applies both rules, shows the earliest last day, and lets you name a later one if your plans need it. The letter then states the property, the last day, that rent is paid through that day, the section of the statute the period comes from, and how the notice was delivered.</p>
<span class="formula">Last day = the day before the first rent day on or after (notice date + required notice), or simply notice date + required notice where the state does not tie the notice to the rental period</span>
<h3>The tenant’s version</h3>
<p>A tenant’s notice of intent to vacate does two further jobs. It gives a forwarding address, which several states make a condition of the landlord’s deposit deadline: Texas and Indiana start the clock only when the address arrives, and in every state a refund cannot be mailed to nowhere. And it asks to be present at the move-out inspection, a right that California, Arizona, Virginia, Maryland and others write into their statutes and that is worth asking for everywhere, because a tenant who walks through with the landlord and signs the same list rarely ends up in small claims court. The companion <a href="/move-out-inspection-checklist/">move-out inspection checklist</a> prints the list.</p>
<h3>The landlord’s version</h3>
<p>A landlord’s notice to vacate for a month-to-month tenancy needs no reason in most of the list, but two states stop the tool. Washington allows a landlord to end a periodic tenancy only for a cause listed in RCW 59.18.650, each with its own period, and Colorado’s residential for-cause rules in section 38-12-1302 govern a landlord’s notice there. New Jersey lets the letter be written but only a ground under the Anti-Eviction Act makes it enforceable against a covered tenant, and the letter says so. For-cause and non-payment notices have their own wording and are not what this page writes.</p>
<h3>Delivery and proof</h3>
<p>Date the letter on the day it is actually handed over or posted, not the day it is written, because the period runs from delivery and some statutes count from receipt. Hand delivery with a signed acknowledgment or certified mail with the receipt kept is enough everywhere in the list. If the lease names a method or a longer period, the lease controls. A notice that is a day short does not fail outright in most states; it simply pushes the end of the tenancy to the next lawful date, and rent runs until then.</p>
<h3>States covered</h3>
<p>Alabama, Alaska, Arizona, Arkansas, California, Colorado, Connecticut, Delaware, Florida, Georgia, Hawaii, Idaho, Illinois, Indiana, Iowa, Kansas, Kentucky, Louisiana, Maine, Maryland, Massachusetts, Michigan, Minnesota, Mississippi, Missouri, Montana, Nebraska, Nevada, New Hampshire, New Jersey, New Mexico, New York, North Carolina, North Dakota, Ohio, Oklahoma, Oregon, Pennsylvania, Rhode Island, South Carolina, South Dakota, Tennessee, Texas, Utah, Vermont, Virginia, Washington, West Virginia, Wisconsin and Wyoming, each statute read between 27 November and 25 December 2026 in the legislature’s text or a dated reproduction named in the source line under the result.</p>`,
  faq: [
    { q: 'Can I pick a last day later than the earliest one?', a: '<p>Yes. Enter it in the optional field and the letter uses it. Where the state ties the notice to the rental period the tool warns if your date is not the day before a rent day, and suggests the nearest one that is.</p>' },
    { q: 'What if I need to leave before the earliest day?', a: '<p>The notice cannot shorten the statute. Rent is owed through the earliest lawful last day even if you move out sooner, unless the landlord agrees in writing to an earlier end or re-lets the unit. Ask, and get the agreement in writing.</p>' },
    { q: 'Does the letter work for a fixed-term lease?', a: '<p>Only at its end, and only if the lease does not set its own notice. A fixed term ends on its date without notice in most states, but many leases require 30 or 60 days’ written notice of non-renewal. Use the lease’s period if it is longer than the statute’s.</p>' },
    { q: 'Do I need to give a reason?', a: '<p>A tenant never does. A landlord does not need one in most of the states listed, but Washington and Colorado allow a landlord to end a residential periodic tenancy only for cause, and New Jersey requires an Anti-Eviction Act ground for covered tenants. Rent-controlled and subsidized housing add their own rules.</p>' },
  ],
};
