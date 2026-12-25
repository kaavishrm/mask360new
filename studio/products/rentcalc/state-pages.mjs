// Renders /states/ and one page per state from the four rule libraries. Imported by build.mjs.
import depositRules from './tools/lib/deposit-rules.mjs';
import lateFeeRules from './tools/lib/late-fee-rules.mjs';
import noticeRules from './tools/lib/notice-rules.mjs';
import inspectionRules from './tools/lib/inspection-rules.mjs';

const START = { vacate: 'moving out', termination: 'the end of the tenancy', earlier: 'the earlier of the lease ending and moving out', later: 'the later of the tenancy ending and possession' };
const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function stateSlug(name) { return name.toLowerCase().replace(/\s+/g, '-'); }

function depositSummary(r) {
  if (r.days === null) return 'No fixed deadline';
  let s = (r.days === 'month' ? 'One month' : r.days + (r.business ? ' business days' : ' days')) + ' from ' + START[r.start];
  if (r.fwdCondition) s += ', once a forwarding address is given';
  else if (r.fwdDays) s += ', or ' + r.fwdDays + ' days after the forwarding address if later';
  return s;
}
function lateSummary(r) {
  if (!r.statute) return 'No statewide statute; the lease governs';
  const cap = r.cap({ rent: 1500, unpaid: 1500, weekly: false, units: 4, late: 10 });
  const capText = cap === null ? (r.capLabel ? r.capLabel + ' permitted structures' : 'No cap in the statute') : 'Up to ' + money(cap) + ' on $1,500 rent paid 10 days late';
  const grace = r.grace === null ? 'no grace period' : r.groupOnly ? r.grace + ' business days’ grace for covered groups only' : 'no fee before day ' + r.grace + (r.graceBusiness ? ' in business days' : '');
  return capText + '; ' + grace;
}
function spec(s, align) {
  if (!s) return '';
  if (s.lease) return 'Set by the lease';
  let base;
  if (s.tiers) base = s.tiers.slice().sort((a, b) => a[0] - b[0]).map((t) => t[1]).join(', ') + ' days by length of occupancy' + (s.cause ? ', cause after the first year' : '');
  else if (s.cause && s.days == null && s.months == null) return 'Cause required';
  else {
    base = s.months ? (s.months === 1 ? '1 month' : s.months + ' months') : s.days + ' days';
    if (s.min) base += ' or ' + s.min + ' days, whichever is longer';
    if (s.cause) base += ', with cause';
    if (s.fromNextMonth) base += ' from the first of the following month';
  }
  return base + (align === 'period' ? ', to the end of a rental period' : '');
}
function increaseSummary(r) {
  const i = r.increase;
  if (!i) return 'None set; the notice to end the tenancy is used';
  if (i.tiers) { const d = i.tiers.slice().sort((a, b) => a[0] - b[0]).map((t) => t[1]).join(', '); return d + ' days by ' + (i.pct === true ? 'size of the increase' : 'length of occupancy' + (i.pct ? ', for increases of ' + i.pct + ' percent or more' : '')); }
  return i.months ? (i.months === 1 ? '1 month' : i.months + ' months') : i.days + ' days';
}
const present = (r) => (r.present === 'yes' ? 'Yes' : r.present === 'request' ? 'On request' : 'Not in the statute');
const moveInList = (r) => (/requires no move-in|No move-in list|does not cover/.test(r.moveIn) ? 'None' : 'Yes');

function source(esc, r) {
  return `<p class="tiny">Source: ${esc(r.cite)}, read in the ${esc(r.source)} on ${esc(r.verified)}.${r.url ? ` <a href="${esc(r.url)}" rel="noopener">Read the section</a>.` : ''}</p>`;
}

export function loadStates() {
  const dep = depositRules(), late = lateFeeRules(), notice = noticeRules(), insp = inspectionRules();
  const states = dep.map((d) => ({ code: d.code, name: d.name, slug: stateSlug(d.name), dep: d, late: late.find((x) => x.code === d.code), notice: notice.find((x) => x.code === d.code), insp: insp.find((x) => x.code === d.code) }));
  for (const s of states) for (const k of ['late', 'notice', 'insp']) if (!s[k]) throw new Error(`State ${s.code} missing ${k} rule`);
  return states.sort((a, b) => a.name.localeCompare(b.name));
}

export function stateLinks(esc, states, except) {
  return `<p class="state-links">${states.filter((s) => s.code !== except).map((s) => `<a href="/states/${s.slug}/">${esc(s.name)}</a>`).join('')}</p>`;
}

export function statePage(esc, site, s, states) {
  const { dep, late, notice, insp } = s;
  const q = '?state=' + s.code;
  const facts = [
    ['Security deposit back by', depositSummary(dep), dep.cite],
    ['Late rent fee', lateSummary(late), late.cite],
    ['Tenant’s notice to end a month-to-month tenancy', spec(notice.tenant, notice.align), notice.cite],
    ['Landlord’s notice to end it', spec(notice.landlord, notice.landlordAlign || notice.align), notice.cite],
    ['Week-to-week notice', notice.week ? notice.week + ' days' : 'Not stated', notice.cite],
    ['Rent increase notice', increaseSummary(notice), notice.cite],
    ['Tenant may attend the move-out inspection', present(insp), insp.cite],
    ['Move-in condition list required', moveInList(insp), insp.cite],
  ];
  const latest = [dep, late, notice, insp].map((r) => r.verified).sort().slice(-1)[0];
  const body = `
<main class="page tool-page state-page">
  <p class="crumbs"><a href="/">Home</a> / <a href="/states/">States</a></p>
  <h1>${esc(s.name)} landlord and tenant rules: deposits, late fees, notices and inspections, with the statute</h1>
  <p class="lede">Every rule Tenant Calc applies for ${esc(s.name)}, with the section it rests on, the text it was read in and the date. The calculators turn these into dates and amounts; this page is the reference behind them. Last checked ${esc(latest)}.</p>
  <div class="ad-slot" data-slot="top"></div>
  <section class="tool">
    <div class="tbl-wrap"><table class="wrap facts"><thead><tr><th>Rule</th><th>${esc(s.name)}</th><th>Section</th></tr></thead><tbody>${facts.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div>
    <p class="tiny">The late fee example uses $1,500 monthly rent paid ten days late in a building of four or fewer units; enter your own figures in the checker. Where a row says the lease governs, no statewide statute was found and the source line below says what was read.</p>
  </section>
  <div class="ad-slot" data-slot="mid"></div>
  <article class="explainer">
    <h2>Security deposit</h2>
    <p>${esc(dep.rule)}</p>
    <p><strong>Forwarding address.</strong> ${esc(dep.forwarding)}</p>
    <p><strong>If the landlord misses it.</strong> ${esc(dep.penalty)}</p>
    ${source(esc, dep)}
    <p><a class="btn small" href="/security-deposit-return-deadline-calculator/${q}">Work out the ${esc(s.name)} deposit deadline</a> <a class="btn small secondary" href="/move-out-inspection-checklist/${q}">Inspection checklist and dates</a></p>
    <h2>Late rent fees</h2>
    <p>${esc(late.rule)}</p>
    <p><strong>If the landlord charges more.</strong> ${esc(late.penalty)}</p>
    ${source(esc, late)}
    <p><a class="btn small" href="/late-rent-fee-checker/${q}">Check a ${esc(s.name)} late fee</a></p>
    <h2>Ending a month-to-month tenancy</h2>
    <p>${esc(notice.rule)}</p>
    ${notice.tenant && notice.tenant.note ? `<p><strong>Tenant’s notice.</strong> ${esc(cap1(notice.tenant.note))}.</p>` : ''}
    ${notice.landlord && notice.landlord.note ? `<p><strong>Landlord’s notice.</strong> ${esc(cap1(notice.landlord.note))}.</p>` : ''}
    ${source(esc, notice)}
    <p><a class="btn small" href="/notice-to-vacate-date-calculator/${q}">Find the last day of the tenancy</a> <a class="btn small secondary" href="/notice-to-vacate-letter-generator/${q}">Write the notice</a></p>
    <h2>Rent increases</h2>
    <p>${esc(notice.increaseRule)}</p>
    ${notice.increase && notice.increase.note ? `<p class="note">${esc(cap1(notice.increase.note))}.</p>` : ''}
    <p><a class="btn small" href="/rent-increase-notice-generator/${q}">Date and write a ${esc(s.name)} rent increase notice</a></p>
    <h2>Move-in and move-out inspections</h2>
    <p><strong>At move-in.</strong> ${esc(insp.moveIn)}</p>
    <p><strong>At move-out.</strong> ${esc(insp.moveOut)}</p>
    ${source(esc, insp)}
    <h2>What this page does not cover</h2>
    <p>City and county ordinances, rent control, subsidized housing, mobile home lots and commercial leases, and anything the sections named above do not say. A lease may give more than the statute, never less where the statute forbids it. Rules are for guidance; confirm anything you will rely on with a local attorney or your state’s tenant agency.</p>
    <h2>Other states</h2>
    ${stateLinks(esc, states, s.code)}
  </article>
  <div class="ad-slot" data-slot="bottom"></div>
</main>`;
  return {
    body,
    title: `${s.name} landlord and tenant rules | ${site.name}`,
    description: `${s.name} security deposit deadline, late fee limit, notice to end a month-to-month tenancy, rent increase notice and inspection rights, each with the statute section and the date it was checked.`,
    canonical: `${site.url}/states/${s.slug}/`,
  };
}

export function statesIndex(esc, site, states) {
  const rows = states.map((s) => `<tr><td><a href="/states/${s.slug}/">${esc(s.name)}</a></td><td>${esc(depositSummary(s.dep))}</td><td>${esc(lateSummary(s.late))}</td><td>${esc(spec(s.notice.tenant, s.notice.align))}</td><td>${esc(spec(s.notice.landlord, s.notice.landlordAlign || s.notice.align))}</td><td>${esc(increaseSummary(s.notice))}</td><td>${esc(present(s.insp))}</td></tr>`).join('');
  const body = `
<main class="page tool-page state-page">
  <p class="crumbs"><a href="/">Home</a> / States</p>
  <h1>Landlord and tenant rules by state: the statute behind every answer on this site</h1>
  <p class="lede">${states.length} states so far, each read in the legislature’s text or a dated reproduction of it. Open a state for the rule in full, the section it rests on and the date it was checked, or go straight to a calculator with the state already chosen.</p>
  <div class="ad-slot" data-slot="top"></div>
  <section class="tool">
    <div class="tbl-wrap"><table class="facts"><thead><tr><th>State</th><th>Deposit back by</th><th>Late fee (example at $1,500 rent)</th><th>Tenant’s notice</th><th>Landlord’s notice</th><th>Rent increase notice</th><th>Tenant at move-out inspection</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="tiny">Scroll the table sideways on a phone. The late fee column shows the statutory maximum for $1,500 monthly rent paid ten days late, or that the lease governs where no statewide statute was found.</p>
  </section>
  <article class="explainer">
    <h2>How to read the table</h2>
    <p>The deposit column names the event that starts the clock, because that differs more between states than the number of days: some count from the day the tenant moves out, some from the day the rental agreement ends, and many from the later of the two. The notice columns show the minimum a month-to-month tenancy needs from each side and whether it has to run to the end of a rental period. The rent increase column shows a statutory period where the state has written one; otherwise the notice that ends the tenancy is used, which is the safe reading. The inspection column says whether the statute gives the tenant a right to attend the move-out inspection; the state page has the move-in list rule and the dates.</p>
    <h2>What is not covered</h2>
    <p>All fifty states are here, each added only after its sections were read in the legislature’s text or a reproduction that states its currency date. The District of Columbia is next: its deposit rules sit in regulations that could not be read by machine on 25 December 2026. City and county rules, rent control and subsidized housing are outside these pages.</p>
    <h2>All states</h2>
    ${stateLinks(esc, states)}
  </article>
</main>`;
  return { body, title: `Landlord and tenant rules by state | ${site.name}`, description: `Security deposit deadlines, late fee limits, notice periods, rent increase notice and inspection rights for ${states.length} US states, each cited to the statute and dated.`, canonical: `${site.url}/states/` };
}
