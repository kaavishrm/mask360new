export default {
  slug: 'leave-encashment-calculator',
  title: 'Leave Encashment Tax Calculator',
  h1: 'Leave Encashment Tax Calculator: how much of your retirement leave encashment is exempt under the Income-tax Act, 2025',
  summary: 'Average salary, years of service, leave balance and the amount received: the exempt part under Schedule II (the least of four limits, ₹25 lakh cap) and the taxable part.',
  description: 'Free leave encashment exemption calculator for India for tax year 2026-27 under the Income-tax Act, 2025. Enter the average monthly salary of the last ten months, years of service, leave earned and availed, and the amount received on retirement; see the cash equivalent of leave, ten months’ salary, the notified ₹25 lakh limit and the actual receipt, the least of which is exempt, and the taxable balance. Government employees are fully exempt.',
  category: 'salary',
  related: ['gratuity-calculator', 'in-hand-salary-calculator', 'income-tax-calculator'],
  intro: 'Leave encashed at retirement is exempt up to the least of four figures for a private or public sector employee, and fully exempt for Central and State Government employees. Enter the figures from your final settlement and the calculator applies Schedule II of the Income-tax Act, 2025, in force from 1 April 2026.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Employer<select name="kind"><option value="other">Private or public sector, bank, PSU, local body</option><option value="govt">Central or State Government</option></select></label>
    <label>Average monthly salary, last ten months (₹) <span class="hint">Basic plus dearness allowance that counts for retirement benefits; no other allowances</span><input type="number" name="avg" value="60000" min="0" step="500"></label>
    <label>Completed years of actual service<input type="number" name="yrs" value="25" min="0" max="60" step="1"></label>
    <label>Leave earned per year under your rules (days) <span class="hint">The Act counts at most 30 a year</span><input type="number" name="ent" value="30" min="0" max="60" step="1"></label>
    <label>Leave availed or encashed during service (days)<input type="number" name="availed" value="200" min="0" step="1"></label>
    <label>Leave encashment received at retirement (₹)<input type="number" name="recv" value="1200000" min="0" step="1000"></label>
    <label>Exemption already claimed from an earlier employer (₹) <span class="hint">Reduces the ₹25 lakh limit</span><input type="number" name="claimed" value="0" min="0" step="1000"></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H, LIMIT = 2500000;
    H.bind('f', (f) => {
      const govt = f.elements.kind.value === 'govt', avg = H.val(f, 'avg'), yrs = Math.floor(H.val(f, 'yrs')), ent = H.val(f, 'ent'), availed = H.val(f, 'availed'), recv = H.val(f, 'recv'), claimed = H.val(f, 'claimed');
      const out = document.getElementById('out');
      if (!recv) { out.innerHTML = '<p class="note">Enter the amount received.</p>'; return; }
      if (govt) {
        out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(recv) + '</b><span>Exempt in full (Schedule II, serial number 13)</span></div><div class="stat"><b>₹0</b><span>Taxable</span></div></div>' +
          '<p class="note">A Central or State Government employee’s cash equivalent of earned leave at credit on retirement, whether on superannuation or otherwise, is excluded from total income without limit. Employees of statutory bodies, PSUs, banks and local authorities are not Government employees for this purpose: choose the other option.</p>' +
          '<p class="tiny">Source: Schedule II, serial number 13, read with section 11 of the Income-tax Act, 2025 (Gazette of India Extraordinary, 22 August 2025), read on 9 December 2026.</p>';
        return;
      }
      const balance = Math.max(0, Math.min(ent, 30) * yrs - availed), cashEq = balance / 30 * avg, ten = 10 * avg, lim = Math.max(0, LIMIT - claimed);
      const parts = [['Cash equivalent of leave at credit (' + balance + ' days at ' + H.inr(avg) + ' a month, ' + Math.min(ent, 30) + ' days a year for ' + yrs + ' years less ' + availed + ' availed)', cashEq], ['Ten months’ average salary', ten], ['Notified limit' + (claimed ? ' less ' + H.inr(claimed) + ' already claimed' : ''), lim], ['Amount actually received', recv]];
      const exempt = Math.min(cashEq, ten, lim, recv), taxable = recv - exempt;
      const which = parts.reduce((a, b) => (b[1] < a[1] ? b : a));
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(exempt) + '</b><span>Exempt leave encashment</span></div><div class="stat" id="taxable"><b>' + H.inr(taxable) + '</b><span>Taxable as salary</span></div><div class="stat" id="balance"><b>' + balance + ' days</b><span>Leave at credit counted by the Act</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>The exemption is the least of</th><th>Amount</th></tr></thead><tbody>' + parts.map((p) => '<tr' + (p === which ? ' class="hl"' : '') + '><td>' + p[0] + '</td><td>' + H.inr(p[1]) + '</td></tr>').join('') + '</tbody></table></div>' +
        '<p class="note">The binding limit here is ' + which[0].split(' (')[0].toLowerCase() + '. ' + (taxable > 0 ? H.inr(taxable) + ' is added to salary income for the year and taxed at slab rates; the employer deducts TDS on it.' : 'Nothing is taxable.') + ' Encashment taken while still in service is fully taxable and is not covered here.</p>' +
        '<p class="tiny">Source: Schedule II, serial number 14, and sub-section (2)(b) and (f) of the Schedule’s notes, read with section 11 of the Income-tax Act, 2025 (Gazette of India Extraordinary, 22 August 2025), read on 9 December 2026: the least of the cash equivalent of leave at credit (entitlement not exceeding thirty days for every year of actual service), ten times the average monthly salary of the ten months preceding retirement, the limit notified by the Central Government, and the actual payment. The limit is ₹25,00,000 under CBDT Notification 31/2023 of 24 May 2023, effective 1 April 2023, which continues under section 536(2)(j) of the 2025 Act; where encashment comes from more than one employer the aggregate exemption cannot exceed the limit less amounts exempted earlier. Salary means basic pay plus dearness allowance where the terms of employment so provide, excluding all other allowances and perquisites.</p>';
    });
  },
  explainer: `
<h2>How the exemption is built</h2>
<p>Leave encashment is the cash paid for earned leave you did not take. Paid while you are still employed it is ordinary salary and fully taxable. Paid on retirement, whether on superannuation or otherwise, it is partly or wholly excluded from income under Schedule II of the Income-tax Act, 2025, which from 1 April 2026 carries the rule that used to sit in section 10(10AA) of the 1961 Act. For an employee of the Central or State Government the whole amount is exempt. For everyone else, including employees of banks, public sector undertakings, statutory bodies and private companies, the exempt amount is the least of four figures: the cash equivalent of the leave at your credit, ten months’ average salary, the limit notified by the Government, and what you actually received.</p>
<span class="formula">Exempt = min(leave at credit ÷ 30 × average monthly salary, 10 × average monthly salary, ₹25,00,000 less earlier exemptions, amount received)</span>
<h3>Counting the leave</h3>
<p>The Act counts earned leave at no more than thirty days for every completed year of actual service, whatever your employer’s rules allow, less the leave you took or encashed along the way. Thirty years of service with no leave taken is therefore 900 days at most, and the cash equivalent is that balance divided by thirty and multiplied by the average monthly salary. Salary for this purpose is basic pay plus dearness allowance where the terms of employment provide for it, and nothing else: house rent allowance, special allowances and perquisites are left out. The average is taken over the ten months immediately before retirement, so a late increment lifts it only in proportion.</p>
<h3>The notified limit</h3>
<p>The ceiling is ₹25,00,000, set by CBDT Notification 31/2023 with effect from 1 April 2023, up from the earlier ₹3,00,000. The 2025 Act preserves notifications issued under the repealed Act so far as they are consistent with it, so the figure continues for tax year 2026-27. The limit is a lifetime one across employers: if you received exempt leave encashment from an earlier employer, the amount exempted then is subtracted from the ceiling available now, which is what the earlier-claim field does.</p>
<h3>Resignation and in-service encashment</h3>
<p>The Schedule speaks of retirement whether on superannuation or otherwise, and courts under the identical 1961 wording treated resignation as retirement for this purpose, so leave encashed on leaving a job is generally eligible; encashment while in service, such as a yearly surrender of leave, is not. The taxable part is added to salary and taxed at slab rates, with the employer deducting TDS; relief under section 157 for arrears can apply where the amount relates to earlier years. The <a href="/gratuity-calculator/">gratuity calculator</a> handles the other large retirement receipt, which has its own limit.</p>
<h3>What this does not do</h3>
<p>It does not model leave encashed on death (paid to legal heirs and generally not taxed as salary), encashment under the old regime for years before 1 April 2026, or employer rules that pay more than thirty days a year, which are paid in full but exempt only up to the Act’s count.</p>`,
  faq: [
    { q: 'I work for a PSU or a nationalised bank. Am I a Government employee?', a: '<p>No. Only Central and State Government employees get the unlimited exemption. PSU, bank, local authority and statutory corporation employees use the four-limit rule with the ₹25 lakh ceiling.</p>' },
    { q: 'Does the ₹25 lakh limit apply under the new Act?', a: '<p>Yes. The 2025 Act keeps the limit as whatever the Central Government has notified, and section 536(2)(j) continues notifications issued under the 1961 Act, so Notification 31/2023 applies for tax year 2026-27 unless a new notification replaces it.</p>' },
    { q: 'My employer allows 40 days of leave a year. Does the exemption count all of it?', a: '<p>No. The Act counts entitlement at not more than thirty days for every year of actual service, so the extra ten days a year are paid but fall in the taxable part.</p>' },
    { q: 'Is leave encashment on resignation exempt?', a: '<p>The Schedule covers retirement whether on superannuation or otherwise, and tribunals and High Courts under the same words in the old Act have treated resignation as covered. Encashment while continuing in the same job is taxable in full.</p>' },
  ],
};
