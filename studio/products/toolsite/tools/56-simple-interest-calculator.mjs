export default {
  slug: 'simple-interest-calculator',
  title: 'Simple Interest Calculator',
  h1: 'Simple Interest Calculator: interest, total amount and the month-by-month build-up, with the compound comparison',
  summary: 'Enter the principal, the rate and the time in years, months or days and see the simple interest, the total amount, how it accrues period by period, and how much more the same deposit would earn with compounding.',
  description: 'Free simple interest calculator: I = P × R × T ÷ 100 for any principal, rate and period in years, months or days, with the total amount, a period-by-period table, the equivalent monthly and daily interest, and a side-by-side figure for compound interest at the same rate.',
  category: 'investments',
  related: ['compound-interest-calculator', 'fd-calculator', 'emi-calculator', 'loan-agreement-generator'],
  intro: 'Simple interest is what a private loan, a late payment clause, a security deposit or a savings account rule usually means by "interest at so much per cent": the same amount every period, on the original sum only. Enter the three numbers and see the interest, the total and what compounding would have added.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Principal (₹)<input type="number" name="p" value="100000" min="0" step="1000"></label>
    <label>Rate (% per year)<input type="number" name="r" value="8" min="0" max="100" step="0.05"></label>
    <label>Time<input type="number" name="t" value="3" min="0" step="1"></label>
    <label>Time unit<select name="u"><option value="y" selected>Years</option><option value="m">Months</option><option value="d">Days</option></select></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const p = H.val(f, 'p'), r = H.val(f, 'r') / 100, t = H.val(f, 't'), u = f.elements.u.value;
      const years = u === 'y' ? t : u === 'm' ? t / 12 : t / 365;
      const si = p * r * years, total = p + si;
      const ci = p * Math.pow(1 + r, years) - p;
      let rows = '';
      if (u === 'd') { rows = '<tr><td>' + t + ' days</td><td>' + H.inr(si) + '</td><td>' + H.inr(total) + '</td></tr>'; }
      else { const n = Math.min(u === 'y' ? Math.ceil(t) : Math.ceil(t), 120); const step = u === 'y' ? 1 : 1 / 12; for (let k = 1; k <= n; k++) { const yk = Math.min(k * step, years); rows += '<tr><td>' + (u === 'y' ? 'Year ' : 'Month ') + k + '</td><td>' + H.inr(p * r * yk) + '</td><td>' + H.inr(p + p * r * yk) + '</td></tr>'; } }
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(si) + '</b><span>Simple interest over ' + t + ' ' + (u === 'y' ? 'year' : u === 'm' ? 'month' : 'day') + (t === 1 ? '' : 's') + ' at ' + (+(r * 100).toFixed(2)) + '%</span></div>' +
        '<div class="stat" id="total"><b>' + H.inr(total) + '</b><span>Principal plus interest</span></div>' +
        '<div class="stat" id="per"><b>' + H.inr(p * r / 12) + '</b><span>Interest a month (' + H.inr(p * r / 365) + ' a day)</span></div>' +
        '<div class="stat" id="ci"><b>' + H.inr(ci) + '</b><span>Compound interest at the same rate, compounded yearly: ' + H.inr(ci - si) + ' more</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Period</th><th>Interest so far</th><th>Amount</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="tiny">Simple interest = principal × rate × time, with time in years (months ÷ 12, days ÷ 365). The compound figure uses yearly compounding; the <a href="/compound-interest-calculator/">compound interest calculator</a> offers other frequencies. Rounded to the rupee for display.</p>';
    });
  },
  explainer: `
<h2>What simple interest is</h2>
<p>Simple interest is interest on the original principal alone. Every year, month or day earns the same amount, and the interest already earned does not itself earn anything. The formula every school teaches, I = P × R × T ÷ 100, is exactly what this page computes, with the time converted to years when you enter months or days. On ₹1,00,000 at 8 percent for three years the interest is ₹24,000 and the total ₹1,24,000, and it stays ₹8,000 a year however long the money is out.</p>
<span class="formula">Interest = P × R × T ÷ 100, T in years (months ÷ 12, days ÷ 365); amount = P + interest</span>
<h3>Where it shows up</h3>
<p>Private loans between people are usually written at simple interest, as are the late payment clauses in agreements, court-awarded interest, the interest a landlord owes on a deposit where a state requires it, and the interest the post office pays on a Senior Citizens’ Savings Scheme or Monthly Income Scheme deposit, where the interest is paid out each quarter or month rather than added to the balance. The Post Office Savings Account and most schemes that pay interest out rather than crediting it are simple-interest arrangements in effect, even when the rate is quoted per annum.</p>
<h3>Simple against compound</h3>
<p>Compound interest adds each period’s interest to the principal, so the next period earns on a larger sum. The gap is small over a year and large over a decade: ₹1,00,000 at 8 percent is ₹1,24,000 after three years at simple interest and ₹1,25,971 compounded yearly, but after twenty years the figures are ₹2,60,000 and ₹4,66,096. Bank fixed deposits, recurring deposits, PPF and NSC all compound; the side panel on this page shows how much more compounding would give for your inputs, and the <a href="/compound-interest-calculator/">compound interest calculator</a> lets you pick the frequency.</p>
<h3>Days, months and years</h3>
<p>When a rate is quoted per year and the period is in days, lenders and courts generally divide by 365; a few contracts specify 360 or the actual days in the year, and leap years add a day. For months the convention is to divide by twelve, so 18 months is 1.5 years. State the convention in any agreement you write; the <a href="/loan-agreement-generator/">loan agreement generator</a> writes simple interest per annum on the outstanding balance.</p>
<h3>What this does not do</h3>
<p>It does not reduce the principal as instalments are paid, which is what an EMI does; use the <a href="/emi-calculator/">EMI calculator</a> for that. It does not apply tax, and it does not count interest on interest for an overdue period unless the contract says so.</p>`,
  faq: [
    { q: 'How do I calculate simple interest for months?', a: '<p>Divide the months by twelve to get years, then multiply principal, rate and years. ₹50,000 at 12 percent for 18 months is 50,000 × 0.12 × 1.5, which is ₹9,000.</p>' },
    { q: 'Is bank FD interest simple or compound?', a: '<p>Compound, usually quarterly, unless you choose a monthly or quarterly payout option, in which case the interest is paid out and the arrangement works like simple interest.</p>' },
    { q: 'What rate do courts use?', a: '<p>Courts award interest at a rate they fix in the decree, usually simple, on the sum found due from the date they specify. The agreement rate is the starting point if there is one.</p>' },
    { q: 'Which is better for a borrower?', a: '<p>Simple interest, always, at the same rate and term. For a saver it is the reverse.</p>' },
  ],
};
