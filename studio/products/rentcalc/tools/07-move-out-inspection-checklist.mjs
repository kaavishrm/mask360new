import inspectionRules from './lib/inspection-rules.mjs';

export default {
  slug: 'move-out-inspection-checklist',
  title: 'Move-Out Inspection Checklist',
  h1: 'Move-Out Inspection Checklist: a printable room-by-room form, with your state’s inspection rights and dates',
  summary: 'Pick the state and the rooms. Print a condition checklist for the walk-through, and see whether you have a right to attend the inspection and by when to ask.',
  description: 'Free printable move-out inspection checklist for US tenants and landlords, room by room with move-in and move-out condition columns, plus the inspection rights in 50 states: whether the tenant may be present, when to request it, the inspection window and the deadline for the itemized deductions, each cited to the security deposit statute.',
  category: 'deposits',
  lib: [inspectionRules],
  related: ['security-deposit-return-deadline-calculator', 'notice-to-vacate-letter-generator', 'notice-to-vacate-date-calculator'],
  intro: 'The walk-through decides the deposit. Choose the state and your move-out date to see the inspection rights your statute gives and the dates that go with them, tick the rooms the home has, and print a checklist with a line for every item. Fill it in together, both sign, and keep a copy with photographs. Nothing leaves your browser.',
  tool: `
<form id="f">
  <div class="grid-2">
    <label>State<select name="state" id="state"></select></label>
    <label>Move-out date<input type="date" name="out"></label>
    <label>Rental property address<textarea name="prop" placeholder="Apt 4B, 88 Elm Avenue, Columbus, OH 43215"></textarea></label>
    <label>Tenant name(s)<input type="text" name="tn" placeholder="Sam Rivera"></label>
    <label>Landlord or manager name<input type="text" name="ll" placeholder="Jordan Lee"></label>
    <label>Inspection date and time (optional)<input type="text" name="when" placeholder="December 30, 2026 at 10 am"></label>
    <label>Bedrooms<select name="beds"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option></select></label>
    <label>Bathrooms<select name="baths"><option selected>1</option><option>2</option><option>3</option><option>4</option></select></label>
  </div>
  <div class="options" id="rooms">
    <label class="chk"><input type="checkbox" name="laundry" checked> Laundry</label>
    <label class="chk"><input type="checkbox" name="garage"> Garage or parking</label>
    <label class="chk"><input type="checkbox" name="basement"> Basement or storage</label>
    <label class="chk"><input type="checkbox" name="outdoor" checked> Yard, balcony or patio</label>
    <label class="chk"><input type="checkbox" name="furn"> Furnished</label>
  </div>
  <div class="result" id="out"></div>
  <div class="actions"><button type="button" class="btn" id="go">Generate checklist</button><button type="button" class="btn secondary" id="pr">Print or save as PDF</button></div>
  <p class="tool-note note">Tip: print two copies, fill them in together, sign both. Photograph anything either of you marks and date the photos.</p>
  <div class="sheet" id="sheet" hidden></div>
</form>`,
  script: function () {
    const H = window.H, RULES = inspectionRules();
    const f = document.getElementById('f'), out = document.getElementById('out'), sheet = document.getElementById('sheet');
    f.elements.state.innerHTML = RULES.slice().sort((a, b) => a.name.localeCompare(b.name)).map((r) => '<option value="' + r.code + '">' + r.name + '</option>').join('');
    f.elements.state.value = 'CA';
    f.elements.out.value = H.today();
    const biz = (d, n) => { let x = new Date(d.getTime()), left = n; while (left > 0) { x.setDate(x.getDate() + 1); if (x.getDay() !== 0 && x.getDay() !== 6) left--; } return x; };
    const fmt = (v) => (v instanceof Date ? H.mdy(v) : v);
    const ROOMS = {
      living: ['Entry door, locks and keys', 'Walls and ceiling', 'Floor or carpet', 'Windows, screens and blinds', 'Light fixtures and switches', 'Outlets and cover plates', 'Smoke and CO detectors', 'Heating and cooling vents, thermostat'],
      kitchen: ['Stove, oven and hood', 'Refrigerator and freezer', 'Dishwasher', 'Sink, faucet and disposal', 'Cabinets, drawers and handles', 'Counters and backsplash', 'Floor', 'Walls and ceiling', 'Lighting and outlets'],
      bedroom: ['Door and closet doors', 'Walls and ceiling', 'Floor or carpet', 'Windows, screens and blinds', 'Lighting, switches and outlets', 'Closet shelves and rods', 'Smoke detector'],
      bathroom: ['Toilet and seat', 'Tub or shower, tiles and caulking', 'Sink, faucet and vanity', 'Mirror and medicine cabinet', 'Exhaust fan', 'Towel bars and fittings', 'Floor', 'Walls and ceiling'],
      laundry: ['Washer and dryer or hookups', 'Dryer vent', 'Floor and walls'],
      garage: ['Garage door and opener or remote', 'Floor stains', 'Parking space and permit'],
      basement: ['Walls and floor', 'Signs of damp or pests', 'Stored items removed'],
      outdoor: ['Lawn, beds and weeds', 'Balcony, patio or deck', 'Fences and gates', 'Trash and recycling bins', 'Mailbox and key'],
      furn: ['Sofa and chairs', 'Tables', 'Beds and mattresses', 'Lamps and small appliances', 'Inventory count against the lease'],
      general: ['Keys, fobs and remotes returned', 'Walls free of nail holes and marks', 'Carpets cleaned', 'Appliances cleaned inside', 'Light bulbs working', 'Utilities transferred or final readings', 'Forwarding address given in writing', 'Odors, pests or mold', 'Items left behind'],
    };
    function state() { return RULES.find((x) => x.code === f.elements.state.value); }
    function show() {
      const r = state(), outD = H.parse(H.str(f, 'out'));
      const rows = outD ? r.dates(outD, H.addDays, biz) : [];
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + (r.present === 'yes' ? 'Yes' : r.present === 'request' ? 'On request' : 'Not in the statute') + '</b><span>Tenant’s right to attend the move-out inspection in ' + r.name + '</span></div>' +
        '<div class="stat"><b>' + (/requires no move-in|No move-in list|does not cover/.test(r.moveIn) ? 'None' : 'Yes') + '</b><span>Move-in condition list required by the statute</span></div></div>' +
        (rows.length ? '<div class="tbl-wrap"><table class="wrap"><thead><tr><th>Step</th><th>Date</th></tr></thead><tbody>' + rows.map((w) => '<tr><td>' + w[0] + '</td><td>' + fmt(w[1]) + (w[2] ? ' to ' + fmt(w[2]) : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="note">Enter the move-out date to see the dates.</p>') +
        '<h3>At move-in</h3><p>' + r.moveIn + '</p><h3>At move-out</h3><p>' + r.moveOut + '</p>' +
        '<p class="tiny">Source: ' + r.cite + ', read in the ' + r.source + ' on ' + r.verified + '. <a href="' + r.url + '" rel="noopener">Read the section</a>. Business days exclude Saturdays and Sundays; a legal holiday pushes a deadline on. A lease may give more than the statute, never less. Local ordinances (Chicago, Seattle, New York City and others) add rules this page does not apply.</p>';
    }
    function table(title, items) {
      return '<h3>' + title + '</h3><table class="cl"><thead><tr><th>Item</th><th>Move-in condition</th><th>Move-out condition</th><th>Est. cost</th></tr></thead><tbody>' + items.map((i) => '<tr><td>' + i + '</td><td></td><td></td><td></td></tr>').join('') + '</tbody></table>';
    }
    function gen() {
      show(); const r = state(), outD = H.parse(H.str(f, 'out'));
      const prop = H.str(f, 'prop') || '____________', tn = H.str(f, 'tn') || '____________', ll = H.str(f, 'll') || '____________', when = H.str(f, 'when');
      const beds = H.val(f, 'beds'), baths = H.val(f, 'baths');
      let body = table('Entry and living areas', ROOMS.living) + table('Kitchen', ROOMS.kitchen);
      for (let i = 1; i <= beds; i++) body += table(beds > 1 ? 'Bedroom ' + i : 'Bedroom', ROOMS.bedroom);
      for (let i = 1; i <= baths; i++) body += table(baths > 1 ? 'Bathroom ' + i : 'Bathroom', ROOMS.bathroom);
      for (const k of ['laundry', 'garage', 'basement', 'outdoor', 'furn']) if (H.val(f, k)) body += table({ laundry: 'Laundry', garage: 'Garage or parking', basement: 'Basement or storage', outdoor: 'Yard, balcony or patio', furn: 'Furniture and inventory' }[k], ROOMS[k]);
      body += table('General', ROOMS.general);
      sheet.innerHTML = '<div class="row"><h2>Move-Out Inspection Checklist</h2><div class="muted">' + (outD ? 'Move-out date: ' + H.mdy(outD) : '') + '</div></div>' +
        '<p><strong>Property:</strong> ' + H.nl(prop) + '<br><strong>Tenant:</strong> ' + H.esc(tn) + '<br><strong>Landlord or agent:</strong> ' + H.esc(ll) + (when ? '<br><strong>Inspection:</strong> ' + H.esc(when) : '') + '</p>' +
        '<p class="muted">' + r.name + ': ' + r.moveOut + ' (' + r.cite + ')</p>' +
        '<p class="muted">Mark each item Good, Fair, Damaged or Dirty, note what was there at move-in from the move-in list or photographs, and write any agreed cost. Ordinary wear and tear is not damage and cannot be charged to the deposit.</p>' +
        body +
        '<p><strong>Notes and agreed repairs:</strong></p><div class="line"></div><div class="line"></div><div class="line"></div>' +
        '<p><strong>Tenant’s forwarding address for the deposit:</strong></p><div class="line"></div><div class="line"></div>' +
        '<div class="sig"><div>' + H.esc(tn) + '<br><br>Tenant signature and date</div><div>' + H.esc(ll) + '<br><br>Landlord or agent signature and date</div></div>';
      sheet.hidden = false;
    }
    H.bind(f, show);
    document.getElementById('go').addEventListener('click', gen);
    document.getElementById('pr').addEventListener('click', () => { gen(); H.print(); });
  },
  explainer: `
<h2>Why the walk-through matters more than the cleaning</h2>
<p>Most deposit disputes are not about whether a wall was marked but about whether it was marked before the tenant moved in. A written condition list at both ends of the tenancy, signed by both sides, settles that question before anyone has to argue it, which is why several states require one and why this page prints the same form for move-in and move-out. The columns are deliberately blank: the point is to walk through the home together and write down what you both see, room by room, then photograph anything either of you marks. Keep the move-in copy with the lease and bring it to the move-out walk-through, because in Massachusetts and New York nothing on the move-in statement may be deducted, and everywhere it is the best evidence of what ordinary wear looks like in that home.</p>
<span class="formula">Deductible damage = condition at move-out, less condition at move-in, less ordinary wear and tear</span>
<h3>Where the tenant has a right to attend</h3>
<p>Ten of the fifty states listed give the tenant something more than a form. Montana lets either party request an inspection in the week before the tenancy ends and bars a cleaning charge until the tenant has had written notice and 24 hours to do it. Kentucky, where the Act applies, requires a signed damage list at both ends with a right to inspect and a written dissent, and a landlord who skips either list keeps nothing. Minnesota requires the landlord to tell the tenant in writing of the option to request a move-out inspection and the right to be present, held no earlier than five days before the end, and ties a deposit penalty to skipping it. California and New York require the landlord to tell the tenant in writing of the right to request an inspection before moving out, held no earlier than two weeks before the end (and in New York no later than one week before), with 48 hours’ notice and an itemized statement the tenant can act on before leaving. Maryland gives the right to be present if the tenant asks by certified mail at least 15 days before moving, and the landlord then inspects within five days either side of the move. Virginia requires written notice of the right within five days of the tenant’s notice, with the inspection inside 72 hours of possession being returned. Arizona requires written notice at move-in that the tenant may attend, and the date on request. Missouri requires reasonable written notice of the inspection and gives the tenant the right to be present. Georgia and Tennessee give the right on request, with a signed joint list; Tennessee adds a four-day window and a waiver for a tenant who schedules and does not show. In the other states the statute requires only the itemized statement afterwards, and the walk-through is a matter of agreement, which is still worth asking for in writing with the notice to vacate.</p>
<h3>Where a move-in list is required</h3>
<p>Arizona (a move-in form), Georgia (a comprehensive list before the deposit is paid), Massachusetts (a signed statement of condition within ten days), Michigan (inventory checklists at both ends), Virginia (a written report within five days of occupancy) and Washington (a signed checklist as a condition of taking any deposit) require it; Nevada requires a written rental agreement to carry a signed record of the inventory and condition of the premises, and Minnesota requires the landlord to offer an initial inspection within 14 days of move-in; Kentucky requires a signed list of existing damage before the deposit is paid, Kansas requires a signed joint inventory within five days of occupancy, Hawaii a written record of the premises signed by both parties before occupancy, Montana a signed statement of condition with the lease (without it damage and cleaning can be recovered only on clear and convincing evidence), North Dakota a statement of condition signed by both at the time of the agreement (prima facie proof of the condition at the start), Utah requires a written inventory, a form or an offered walkthrough before the agreement is signed, and Wisconsin requires written notice that the tenant has at least seven days to inspect and report existing damage; New York requires the landlord to offer an inspection and sign an agreement if the tenant asks, and California requires photographs at both ends for tenancies from July 2025. The other states leave it to the parties, and a lease often fills the gap.</p>
<h3>Using the dates</h3>
<p>The table under the result turns the statute’s numbers into dates from your move-out day: when to send a request, the window in which the inspection may be held, and when the itemized statement and refund fall due. Business days exclude weekends; a legal holiday pushes a deadline on. The deadline for the refund itself is worked in more detail by the <a href="/security-deposit-return-deadline-calculator/">deposit deadline calculator</a>.</p>
<h3>States covered</h3>
<p>Alabama, Alaska, Arizona, Arkansas, California, Colorado, Connecticut, Delaware, Florida, Georgia, Hawaii, Idaho, Illinois, Indiana, Iowa, Kansas, Kentucky, Louisiana, Maine, Maryland, Massachusetts, Michigan, Minnesota, Mississippi, Missouri, Montana, Nebraska, Nevada, New Hampshire, New Jersey, New Mexico, New York, North Carolina, North Dakota, Ohio, Oklahoma, Oregon, Pennsylvania, Rhode Island, South Carolina, South Dakota, Tennessee, Texas, Utah, Vermont, Virginia, Washington, West Virginia, Wisconsin and Wyoming, each statute read between 3 and 25 December 2026 in the legislature’s text or a dated reproduction named in the source line.</p>`,
  faq: [
    { q: 'What counts as ordinary wear and tear?', a: '<p>Deterioration from normal living: faded paint, small nail holes, worn carpet in walkways, loose grout, minor scuffs. Damage is what goes beyond that: holes, burns, stains, broken fixtures, unapproved paint, pet damage, and dirt that needs more than ordinary cleaning. No state in the list lets a landlord charge the deposit for ordinary wear.</p>' },
    { q: 'The landlord will not do a walk-through. What can I do?', a: '<p>In the states where the statute gives the right, send the request in the form the statute names (certified mail in Maryland, in writing in Virginia) and keep proof. Elsewhere, do your own inspection on the last day with dated photographs and a video, leave the completed checklist with the keys, and send a copy with your forwarding address.</p>' },
    { q: 'Can the landlord charge for repainting or carpet replacement?', a: '<p>Only for the part the tenant caused beyond ordinary wear, and most courts prorate by the remaining useful life: a carpet near the end of its life has little value left to charge. Full repainting after a long tenancy is usually wear, not damage.</p>' },
    { q: 'Should the landlord use this form too?', a: '<p>Yes. Michigan requires a termination checklist, Georgia a damage list within three business days, and every state requires an itemized statement, which is far easier to defend when it rests on a form both sides signed at the walk-through.</p>' },
  ],
};
