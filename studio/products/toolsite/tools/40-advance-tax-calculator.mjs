import taxEngine from './lib/income-tax.mjs';

export default {
  slug: 'advance-tax-calculator',
  title: 'Advance Tax Calculator with Interest',
  h1: 'Advance Tax Calculator: your four instalments for tax year 2026-27, and the interest for paying short or late',
  summary: 'Estimated income, regime and TDS: the advance tax due, the 15 June, 15 September, 15 December and 15 March instalments, and the section 424 and 425 interest on any shortfall.',
  description: 'Free advance tax calculator for India for tax year 2026-27 under the Income-tax Act, 2025. Enter your estimated taxable income, regime, age and expected TDS; see whether advance tax applies (₹10,000 threshold, senior citizens without business income exempt), the instalments of 15, 45, 75 and 100 percent by 15 June, 15 September, 15 December and 15 March, the single 15 March instalment for presumptive income, and the interest under sections 424 and 425 for shortfalls, with the safe harbours.',
  category: 'tax',
  lib: [taxEngine],
  related: ['income-tax-calculator', 'tds-on-salary-calculator', 'capital-gains-calculator-shares'],
  intro: 'Advance tax is the tax you pay during the year on income that nobody deducts tax from: business or professional income, capital gains, interest, rent, dividends. Enter what you expect for the year and what has been deducted at source, and the calculator sets out the instalments and the interest the Act charges when they are short.',
  tool: `
<form id="f">
  <fieldset><legend>Your year</legend><div class="grid">
    <label>Tax year<select name="fy"><option value="2026-27" selected>2026-27 (1 April 2026 to 31 March 2027)</option><option value="2025-26">2025-26</option></select></label>
    <label>Regime<select name="regime"><option value="new" selected>New regime (default)</option><option value="old">Old regime</option></select></label>
    <label>Age<select name="age"><option value="0" selected>Under 60</option><option value="1">60 to 79</option><option value="2">80 or more</option></select></label>
    <label>Estimated total taxable income for the year (₹) <span class="hint">After deductions, including capital gains and other income</span><input type="number" name="inc" value="2000000" min="0" step="10000"></label>
    <label>TDS and TCS expected during the year (₹)<input type="number" name="tds" value="100000" min="0" step="1000"></label>
    <label class="chk"><input type="checkbox" name="biz" checked> I have business or professional income</label>
    <label class="chk"><input type="checkbox" name="presume"> I declare presumptive income under section 58(2) (the old 44AD or 44ADA)</label>
  </div></fieldset>
  <fieldset><legend>Advance tax paid so far, cumulative (₹)</legend><div class="grid">
    <label>By 15 June<input type="number" name="p1" value="0" min="0" step="500"></label>
    <label>By 15 September<input type="number" name="p2" value="0" min="0" step="500"></label>
    <label>By 15 December<input type="number" name="p3" value="0" min="0" step="500"></label>
    <label>By 15 March<input type="number" name="p4" value="0" min="0" step="500"></label>
    <label>Return filed or balance paid on<input type="date" name="filed" value="2027-07-31"></label>
  </div></fieldset>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H, T = taxEngine();
    H.bind('f', (f) => {
      const fy = f.elements.fy.value, isNew = f.elements.regime.value === 'new', age = Number(f.elements.age.value), inc = H.val(f, 'inc'), tds = H.val(f, 'tds'), biz = f.elements.biz.checked, presume = f.elements.presume.checked;
      const paid = ['p1', 'p2', 'p3', 'p4'].map((k) => H.val(f, k)), filed = H.str(f, 'filed');
      const out = document.getElementById('out');
      const c = T.compute(inc, isNew, age, fy), adv = Math.max(0, c.total - tds);
      const y = Number(fy.slice(0, 4));
      const dates = [[y, 5, 15], [y, 8, 15], [y, 11, 15], [y + 1, 2, 15]].map(([yy, m, d]) => d + ' ' + H.monthName(m) + ' ' + yy);
      if (age >= 1 && !biz) { out.innerHTML = '<div class="big"><div class="stat best"><b>Not liable</b><span>Resident aged 60 or more with no business or professional income</span></div><div class="stat"><b>' + H.inr(c.total) + '</b><span>Tax for the year, payable with the return</span></div></div><p class="note">Section 403(3) excludes a resident individual who is sixty or more at any time in the tax year and has no income under profits and gains of business or profession. Pay the balance of ' + H.inr(adv) + ' as self-assessment tax when you file; interest under section 423 applies only if the return is late.</p>' + src(); return; }
      if (adv < 10000) { out.innerHTML = '<div class="big"><div class="stat best"><b>Not liable</b><span>Advance tax of ' + H.inr(adv) + ' is below the ₹10,000 threshold</span></div><div class="stat"><b>' + H.inr(c.total) + '</b><span>Tax for the year</span></div><div class="stat"><b>' + H.inr(tds) + '</b><span>Covered by TDS and TCS</span></div></div><p class="note">Section 404 requires advance tax only where the tax payable for the year, after TDS and TCS, is ₹10,000 or more. Pay any balance as self-assessment tax with the return.</p>' + src(); return; }
      const pct = presume ? [0, 0, 0, 1] : [0.15, 0.45, 0.75, 1], due = pct.map((p) => adv * p);
      let rows = '', int425 = 0, notes = [];
      for (let i = 0; i < 4; i++) {
        if (presume && i < 3) continue;
        const short = Math.max(0, due[i] - paid[i]);
        const safe = !presume && ((i === 0 && paid[0] >= adv * 0.12) || (i === 1 && paid[1] >= adv * 0.36));
        const rate = i === 3 ? 0.01 : 0.03, interest = safe ? 0 : short * rate;
        int425 += interest;
        rows += '<tr><td>' + dates[i] + '</td><td>' + (presume ? '100%' : Math.round(pct[i] * 100) + '%') + ': ' + H.inr(due[i]) + '</td><td>' + H.inr(Math.max(0, due[i] - (i ? due[i - 1] : 0))) + '</td><td>' + H.inr(paid[i]) + '</td><td>' + H.inr(short) + (safe ? ' (safe harbour)' : '') + '</td><td>' + H.inr(interest) + '</td></tr>';
      }
      const totalPaid = paid[3], shortAssessed = Math.max(0, adv - totalPaid), below90 = totalPaid < adv * 0.9;
      let months = 0; if (below90 && filed) { const [fy2, fm] = filed.split('-').map(Number); const start = new Date(y + 1, 3, 1), end = new Date(fy2, fm - 1, Number(filed.split('-')[2])); if (end >= start) months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1; }
      const int424 = below90 ? shortAssessed * 0.01 * months : 0;
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(adv) + '</b><span>Advance tax for the year (' + H.inr(c.total) + ' tax less ' + H.inr(tds) + ' TDS and TCS)</span></div>' +
        '<div class="stat" id="i425"><b>' + H.inr(int425) + '</b><span>Interest under section 425 for the instalments as paid</span></div>' +
        '<div class="stat" id="i424"><b>' + H.inr(int424) + '</b><span>' + (below90 ? 'Interest under section 424: 1% a month for ' + months + ' month' + (months === 1 ? '' : 's') + ' from 1 April ' + (y + 1) + ' on the ' + H.inr(shortAssessed) + ' short' : 'No section 424 interest: at least 90% paid by 31 March') + '</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Due date</th><th>Cumulative due (share of ' + H.inr(adv) + ')</th><th>This instalment</th><th>Paid by then</th><th>Shortfall</th><th>Interest</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">' + (presume ? 'Presumptive income under section 58(2) is paid in one instalment by 15 March; a shortfall carries 1% under section 425(3). ' : 'Instalments are cumulative: 15%, 45%, 75% and 100% of the year’s advance tax by the four dates (section 408). A shortfall at the June, September or December date carries 3% (1% a month for three months) and at the March date 1%, on the shortfall, under section 425; no interest for June or September if at least 12% or 36% was paid by then. ') + 'Section 424 adds 1% a month from 1 April after the year until the tax is paid or assessed where the advance tax paid is under 90% of the assessed tax, computed here to the date entered. Anything paid by 31 March counts as advance tax for the year.</p>' + src();
      function src() { return '<p class="tiny">Source: sections 403 to 410, 424 and 425 of the Income-tax Act, 2025 (Gazette of India Extraordinary, 22 August 2025, in force from 1 April 2026), read on 9 December 2026; tax computed at the FY 2026-27 rates already verified for the income tax calculator, with 4% cess. Shortfalls from underestimating capital gains, dividends, lottery-type income or a new business are excused under section 425(4) if the tax is paid in the next instalment or by 31 March.</p>'; }
    });
  },
  explainer: `
<h2>Who pays advance tax and when</h2>
<p>Advance tax is the pay-as-you-earn rule for income that escapes TDS. Under section 404 of the Income-tax Act, 2025 it is payable by anyone whose tax for the year, after tax deducted and collected at source, comes to ₹10,000 or more; section 403(3) excuses a resident individual who is sixty or more at any time in the year and has no business or professional income. Salaried people are usually covered by TDS, but capital gains, interest, rent and dividends can push the uncovered tax over the threshold. The instalments in section 408 are cumulative: at least 15 percent of the year’s advance tax by 15 June, 45 percent by 15 September, 75 percent by 15 December and the whole by 15 March. A taxpayer declaring presumptive income under section 58(2), the successor of sections 44AD and 44ADA, pays it all in one instalment by 15 March. Anything paid by 31 March still counts as advance tax for the year.</p>
<span class="formula">Advance tax = tax on estimated income − TDS and TCS; instalments of 15%, 45%, 75% and 100% by 15 June, 15 September, 15 December and 15 March</span>
<h3>Interest for deferment: section 425</h3>
<p>When an instalment falls short of the required percentage of the tax on the returned income, simple interest runs on the shortfall at 1 percent a month for three months for the June, September and December dates, shown as 3 percent, and 1 percent for the March date. Two safe harbours soften the first two dates: no interest for June if at least 12 percent was paid by then, and none for September if at least 36 percent was. A shortfall caused by capital gains, dividends, lottery-type income or a business that started during the year is excused if the tax on it is paid in the next instalment or by 31 March, because those cannot be estimated in advance. The calculator applies the percentages to the figures you enter and treats the amounts paid as cumulative.</p>
<h3>Interest for default: section 424</h3>
<p>Separately, if the advance tax paid by 31 March is less than 90 percent of the assessed tax, interest at 1 percent for every month or part of a month runs from 1 April after the year on the shortfall until the tax is paid or the return is processed. Filing on 31 July therefore costs four months on the gap. The assessed tax is the tax on total income less TDS, TCS and the reliefs listed in the section. Both interests can apply to the same year, and both are simple interest, not compounded.</p>
<h3>Estimating the income</h3>
<p>The estimate is yours, and the Act expects it to be revised: section 406 lets a taxpayer increase or reduce later instalments as the picture changes. Use the <a href="/income-tax-calculator/">income tax calculator</a> for the tax on a detailed income, the <a href="/capital-gains-calculator-shares/">capital gains calculator</a> for a sale, and enter the resulting taxable income here. TDS on salary, interest and rent, and TCS on foreign remittances or car purchases, all reduce the advance tax.</p>
<h3>What this does not do</h3>
<p>It does not handle an Assessing Officer’s order under section 407, agricultural income integration, surcharge marginal relief beyond what the tax engine applies, or the interest on a late return under section 423, which is separate. Payment is made online through the e-pay tax facility with the challan code for advance tax.</p>`,
  faq: [
    { q: 'I am salaried with TDS. Do I need to pay advance tax?', a: '<p>Only if the tax on income outside salary, such as capital gains, interest or rent, less any TDS on it, is ₹10,000 or more for the year. You can also ask your employer to deduct extra TDS to cover it, which counts the same way.</p>' },
    { q: 'What if I missed the June instalment?', a: '<p>Interest under section 425 is 3 percent of the June shortfall, unless you had paid at least 12 percent by 15 June. Pay the cumulative 45 percent by 15 September to stop further instalment interest.</p>' },
    { q: 'Is interest charged on capital gains I could not foresee?', a: '<p>No, provided the tax on the gain is paid in the instalment after it arises, or by 31 March if it arises after 15 March. The same applies to dividends and income from a business that started during the year.</p>' },
    { q: 'Does section 424 interest apply if I paid 90 percent?', a: '<p>No. Section 424 applies only where the advance tax paid is less than 90 percent of the assessed tax. The remaining balance is paid as self-assessment tax with the return, and section 425 interest on individual instalments may still apply.</p>' },
  ],
};
