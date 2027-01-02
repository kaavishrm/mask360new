export default {
  slug: 'emi-calculator-with-prepayment',
  title: 'EMI Calculator with Part-Prepayment Schedule',
  h1: 'EMI Calculator with Part-Prepayment: how much a lump sum or an extra monthly payment shortens the loan or cuts the EMI',
  summary: 'Enter the loan, then a one-time, yearly or monthly prepayment. See the new tenure or EMI, the interest saved and a year-by-year schedule.',
  description: 'Free EMI calculator with part-prepayment for India. Enter the loan amount, rate and tenure, add a one-time, yearly or extra monthly prepayment, and choose whether to keep the EMI and shorten the loan or keep the tenure and reduce the EMI. See the interest saved, the months cut, and a yearly amortisation schedule with the prepayments in it.',
  category: 'loans',
  related: ['emi-calculator', 'loan-prepayment-vs-investment-calculator', 'home-loan-eligibility-calculator'],
  intro: 'Every rupee prepaid on a reducing-balance loan comes straight off the principal, so it saves interest for every remaining month. Enter the loan and a prepayment plan, pick whether you want a shorter loan or a smaller EMI, and the schedule shows what changes.',
  tool: `
<form id="f">
  <fieldset><legend>The loan</legend><div class="grid">
    <label>Loan amount (₹)<input type="number" name="p" value="3000000" min="0" step="10000"></label>
    <label>Interest rate (% per year)<input type="number" name="r" value="8.5" min="0" step="0.05"></label>
    <label>Tenure (years)<input type="number" name="n" value="20" min="1" max="40" step="1"></label>
  </div></fieldset>
  <fieldset><legend>The prepayment</legend><div class="grid">
    <label>How often<select name="mode"><option value="once">One time</option><option value="yearly">Every year</option><option value="monthly">Extra every month</option></select></label>
    <label>Amount (₹)<input type="number" name="pre" value="500000" min="0" step="1000"></label>
    <label id="l-start">Starting in month<input type="number" name="start" value="12" min="1" step="1"></label>
  </div>
  <div class="field"><span>After each prepayment</span><div class="seg"><input type="radio" name="strat" id="s1" value="tenure" checked><label for="s1">Keep the EMI, shorten the loan</label><input type="radio" name="strat" id="s2" value="emi"><label for="s2">Keep the tenure, reduce the EMI</label></div></div></fieldset>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const span = (mo) => { const y = Math.floor(mo / 12), r = mo % 12; return (y ? y + ' year' + (y === 1 ? '' : 's') : '') + (y && r ? ' ' : '') + (r ? r + ' month' + (r === 1 ? '' : 's') : '') || '0 months'; };
    H.bind('f', (f) => {
      const P = H.val(f, 'p'), R = H.val(f, 'r') / 1200, n = Math.round(H.val(f, 'n') * 12), pre = H.val(f, 'pre'), mode = f.elements.mode.value, start = Math.max(1, Math.round(H.val(f, 'start'))), strat = f.elements.strat.value;
      document.getElementById('l-start').style.display = mode === 'monthly' ? 'none' : '';
      const out = document.getElementById('out');
      if (!P || !n) { out.innerHTML = '<p class="note">Enter the loan amount and tenure.</p>'; return; }
      const emiFor = (bal, months) => (R ? bal * R * Math.pow(1 + R, months) / (Math.pow(1 + R, months) - 1) : bal / months);
      const emi0 = emiFor(P, n), baseInt = emi0 * n - P;
      let emi = emi0, bal = P, m = 0, totInt = 0, totPre = 0, rows = '', yEmi = 0, yPre = 0, yInt = 0, lastEmi = emi0;
      while (bal > 0.005 && m < 1200) {
        m++;
        const i = bal * R, pr = Math.min(emi - i, bal); bal -= pr; totInt += i; yInt += i; yEmi += pr + i;
        const due = (mode === 'once' && m === start) || (mode === 'yearly' && m % 12 === 0 && m >= start) || mode === 'monthly';
        if (due && pre > 0 && bal > 0) { const p = Math.min(pre, bal); bal -= p; totPre += p; yPre += p; if (strat === 'emi' && bal > 0 && m < n) { emi = emiFor(bal, n - m); lastEmi = emi; } }
        if (m % 12 === 0 || bal <= 0.005) { rows += '<tr><td>Year ' + Math.ceil(m / 12) + '</td><td>' + H.inr(yEmi) + '</td><td>' + H.inr(yPre) + '</td><td>' + H.inr(yInt) + '</td><td>' + H.inr(Math.max(0, bal)) + '</td></tr>'; yEmi = 0; yPre = 0; yInt = 0; }
      }
      const saved = baseInt - totInt;
      out.innerHTML = '<div class="big">' + (strat === 'tenure'
        ? '<div class="stat best"><b>' + span(m) + '</b><span>New tenure (was ' + span(n) + '), ' + span(n - m) + ' sooner</span></div>'
        : '<div class="stat best"><b>' + H.inr(lastEmi) + '</b><span>EMI after the ' + (mode === 'once' ? 'prepayment' : 'latest prepayment') + ' (was ' + H.inr(emi0) + ')</span></div>') +
        '<div class="stat" id="saved"><b>' + H.inr(saved) + '</b><span>Interest saved (' + H.inr(totInt) + ' instead of ' + H.inr(baseInt) + ')</span></div>' +
        '<div class="stat"><b>' + H.inr(emi0) + '</b><span>Original EMI</span></div>' +
        '<div class="stat" id="prepaid"><b>' + H.inr(totPre) + '</b><span>Total prepaid' + (mode === 'once' ? ' in month ' + start : mode === 'yearly' ? ', ' + Math.round(totPre / pre) + ' times' : ', ' + H.inr(pre) + ' a month') + '</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Period</th><th>EMIs paid</th><th>Prepaid</th><th>Interest in the year</th><th>Balance at year end</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">Interest is charged monthly on the reducing balance; each prepayment is applied after that month’s EMI. ' + (strat === 'tenure' ? 'The EMI stays at ' + H.inr(emi0) + ' and the loan ends when the balance reaches zero.' : 'The tenure stays at ' + span(n) + ' and the EMI is recomputed on the remaining balance after each prepayment.') + ' Lenders may charge a prepayment fee on fixed-rate loans; floating-rate loans to individuals carry none.</p>';
    });
  },
  explainer: `
<h2>Why prepayment saves so much</h2>
<p>An EMI is fixed, but what it buys changes every month. In the first year of a 20-year loan at 8.5 percent, about four-fifths of each instalment is interest and only a fifth reduces the principal; by the last year the shares have reversed. A prepayment skips that queue: it goes entirely to principal on the day it is paid, so every month that follows charges interest on a smaller balance. That is why ₹5 lakh paid in the twelfth month of a ₹30 lakh loan removes about six years and ₹14 lakh of interest, far more than the amount paid, while the same ₹5 lakh in the fifteenth year would save a fraction of that. The earlier the prepayment, the larger the effect.</p>
<span class="formula">EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), r = annual rate ÷ 12; after a prepayment the balance falls by the full amount and interest is charged on what is left</span>
<h3>Shorter loan or smaller EMI</h3>
<p>After a prepayment the lender offers two choices. Keeping the EMI and shortening the tenure saves the most interest, because the full instalment keeps attacking the principal; it is the right choice when the EMI is comfortable. Keeping the tenure and reducing the EMI frees up monthly cash and saves less, which can still be right when the budget is tight or when the freed cash earns more elsewhere. The calculator shows both: switch the choice and compare the interest saved. With the EMI option it recomputes the instalment on the remaining balance over the months left, which is how banks do it.</p>
<h3>One time, yearly or monthly</h3>
<p>A one-time prepayment models a bonus or a maturing deposit; set the month it arrives. A yearly prepayment models a habit, such as putting the annual bonus against the loan every year from a chosen month onward. The extra-monthly option models simply paying more than the EMI each month, which many lenders allow by standing instruction and which on a long loan is the quietest way to cut years off it. The schedule lists, for each year, the instalments paid, the prepayments, the interest charged and the closing balance.</p>
<h3>Charges and the alternative</h3>
<p>Under the Reserve Bank’s Pre-payment Charges on Loans Directions, 2025, a floating-rate loan to an individual for a non-business purpose carries no prepayment charge, with no lock-in, for loans sanctioned or renewed from 1 January 2026; fixed-rate loans can carry one, so check the sanction letter. Prepaying is not always the best use of the money: if the loan rate is lower than what the money would reliably earn after tax, or if it empties an emergency fund, investing may win. The <a href="/loan-prepayment-vs-investment-calculator/">prepayment versus investment calculator</a> puts the two side by side at the same end date.</p>
<h3>What this does not do</h3>
<p>It assumes a constant rate; a floating loan will reset, which changes the tenure but not the logic. It ignores processing fees, insurance bundled with the loan and the tax deductions on home loan interest and principal, which reduce the effective cost of carrying the loan and are worth weighing before prepaying in full.</p>`,
  faq: [
    { q: 'Is there a penalty for prepaying a home loan?', a: '<p>Not on a floating-rate loan taken by an individual for a non-business purpose: the Reserve Bank’s Pre-payment Charges on Loans Directions, 2025 (dated 2 July 2025) bar banks, co-operative banks and NBFCs from charging one on loans sanctioned or renewed from 1 January 2026, with no minimum lock-in. Fixed-rate and dual-rate loans can carry a fee while the rate is fixed, so read the sanction letter.</p>' },
    { q: 'Which is better, reducing the EMI or the tenure?', a: '<p>Reducing the tenure saves more interest because the full EMI keeps repaying principal. Reduce the EMI only if the monthly budget needs the relief or the freed cash has a better use.</p>' },
    { q: 'Does prepaying early in the loan matter more?', a: '<p>Yes. Interest is a share of the outstanding balance, so a prepayment made while the balance is large saves interest for more months. The same amount late in the loan saves much less.</p>' },
    { q: 'Why is the first year’s EMI total not exactly twelve EMIs?', a: '<p>It is; the table shows the instalments paid in the year, and in the final year fewer than twelve are needed once the balance reaches zero. The last instalment is smaller than the regular EMI.</p>' },
  ],
};
