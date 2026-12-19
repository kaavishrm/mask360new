export default {
  slug: 'term-insurance-cover-calculator',
  title: 'Term Insurance Cover Calculator',
  h1: 'Term Insurance Cover Calculator: how much life cover your family actually needs',
  summary: 'Monthly expenses, years of support, loans, future goals, what you already have: the sum assured that replaces you, not a rule of thumb.',
  description: 'Free term insurance calculator for India. Enter your family’s monthly expenses, the years they need support, inflation and the return the claim money would earn, outstanding loans, future goals such as children’s education, and existing cover and assets, and see the sum assured you need, with the income-multiple rule shown alongside for comparison.',
  category: 'investments',
  related: ['retirement-corpus-calculator', 'goal-planner-calculator', 'emi-calculator-with-prepayment', 'sip-calculator'],
  intro: 'A term plan pays a lump sum when you die. The right lump sum is the one that, invested, keeps paying your family’s expenses for as long as they need them, clears the loans and funds the goals you would have funded, less what you already have. Enter those pieces and the calculator adds them up.',
  tool: `
<form id="f">
  <fieldset><legend>Your family’s needs</legend><div class="grid">
    <label>Monthly expenses your income covers (₹)<input type="number" name="exp" value="60000" min="0" step="1000"></label>
    <label>Years they will need that support<input type="number" name="n" value="25" min="1" max="60" step="1"></label>
    <label>Inflation (% a year)<input type="number" name="infl" value="6" min="0" max="20" step="0.5"></label>
    <label>Return the claim money would earn (% a year)<input type="number" name="ret" value="7" min="0" max="20" step="0.5"></label>
    <label>Outstanding loans to clear (₹)<input type="number" name="loans" value="3000000" min="0" step="10000"></label>
    <label>Future goals, today’s cost (₹) <span class="hint">Children’s education, weddings</span><input type="number" name="goal" value="2500000" min="0" step="10000"></label>
    <label>Years until those goals<input type="number" name="gy" value="15" min="0" max="40" step="1"></label>
    <label>Inflation for the goals (% a year)<input type="number" name="gi" value="8" min="0" max="30" step="0.5"></label>
  </div></fieldset>
  <fieldset><legend>What is already there</legend><div class="grid">
    <label>Existing life cover (₹) <span class="hint">Term plans, employer cover, policies</span><input type="number" name="cover" value="5000000" min="0" step="10000"></label>
    <label>Savings and investments the family could use (₹)<input type="number" name="assets" value="1000000" min="0" step="10000"></label>
    <label>Your annual income (₹) <span class="hint">Only for the rule-of-thumb comparison</span><input type="number" name="inc" value="1500000" min="0" step="10000"></label>
  </div></fieldset>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H, pct = (x) => +(x * 100).toFixed(2);
    H.bind('f', (f) => {
      const exp = H.val(f, 'exp'), N = Math.round(H.val(f, 'n')), i = H.val(f, 'infl') / 100, ret = H.val(f, 'ret') / 100, loans = H.val(f, 'loans'), goal = H.val(f, 'goal'), gy = Math.round(H.val(f, 'gy')), gi = H.val(f, 'gi') / 100, cover = H.val(f, 'cover'), assets = H.val(f, 'assets'), inc = H.val(f, 'inc');
      const out = document.getElementById('out');
      if (!(N > 0) || (!exp && !loans && !goal)) { out.innerHTML = '<p class="note">Enter the monthly expenses, the years of support, or a loan or goal.</p>'; return; }
      // Expenses: a growing annuity due at the real rate, drawn yearly at the start of each year from the invested claim.
      const rr = (1 + ret) / (1 + i) - 1, factor = Math.abs(rr) < 1e-9 ? N : (1 - Math.pow(1 + rr, -N)) / rr * (1 + rr);
      const pvExp = exp * 12 * factor;
      const pvGoal = goal * Math.pow(1 + gi, gy) / Math.pow(1 + ret, gy);
      const gross = pvExp + loans + pvGoal, need = gross - cover - assets;
      const round25 = Math.ceil(Math.max(0, need) / 2500000) * 2500000, mult = inc ? need / inc : 0;
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(Math.max(0, need)) + '</b><span>' + (need > 0 ? 'Additional term cover needed' : 'No additional cover needed on these inputs') + '</span></div>' +
        '<div class="stat" id="round"><b>' + H.inr(round25) + '</b><span>Rounded up to the next ₹25 lakh, a common round sum assured</span></div>' +
        '<div class="stat" id="gross"><b>' + H.inr(gross) + '</b><span>Total the family needs before existing cover and assets</span></div>' +
        (inc ? '<div class="stat"><b>' + mult.toFixed(1) + '×</b><span>Additional cover as a multiple of income (the rule of thumb says 10× to 15×, ' + H.inr(inc * 10) + ' to ' + H.inr(inc * 15) + ')</span></div>' : '') + '</div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Component</th><th>Amount</th></tr></thead><tbody>' +
        '<tr><td>Expenses of ' + H.inr(exp) + ' a month for ' + N + ' years, rising ' + pct(i) + '% a year, from a fund earning ' + pct(ret) + '%</td><td>' + H.inr(pvExp) + '</td></tr>' +
        '<tr><td>Loans cleared on the day</td><td>' + H.inr(loans) + '</td></tr>' +
        '<tr><td>Goals of ' + H.inr(goal) + ' today, ' + H.inr(goal * Math.pow(1 + gi, gy)) + ' in ' + gy + ' years, funded now at ' + pct(ret) + '%</td><td>' + H.inr(pvGoal) + '</td></tr>' +
        '<tr><td>Less existing life cover</td><td>' + H.inr(-cover) + '</td></tr><tr><td>Less usable savings and investments</td><td>' + H.inr(-assets) + '</td></tr>' +
        '<tr><th>Additional cover needed</th><th>' + H.inr(need) + '</th></tr></tbody></table></div>' +
        '<p class="note">The real return on the invested claim is ' + (rr * 100).toFixed(2) + '% a year (' + pct(ret) + '% return against ' + pct(i) + '% inflation). The expense fund is sized to run out exactly at the end of year ' + N + '; set the years to the age your youngest dependant becomes independent, or your spouse’s life expectancy, whichever is later.</p>';
    });
  },
  explainer: `
<h2>What a term plan has to replace</h2>
<p>The question is not how much you earn but what would stop if you died: the monthly expenses your income pays, the loans that would still be owed, and the goals you were going to fund. A term plan’s sum assured should cover those three, less whatever the family already has, and nothing else. The income-multiple rule, ten to fifteen times annual income, is a shortcut that works tolerably for a salaried person in their thirties with a home loan and young children and badly for everyone else: a high earner with no dependants needs far less, a modest earner with a large loan and three children far more. This calculator builds the number from the pieces and shows the multiple only as a check.</p>
<span class="formula">Cover = PV of expenses over the support years at the real rate + loans + PV of goals − existing cover − usable assets</span>
<h3>The expense fund</h3>
<p>If the claim is invested and the family draws a year’s expenses from it at the start of each year, with the expenses rising with inflation and the balance earning the return you set, the fund that runs out exactly at the end of the support period is a growing annuity due. Its size depends more on the real return, the gap between return and inflation, than on either figure alone; at 7 percent earned and 6 percent inflation the real return is under 1 percent, so the fund is close to the simple sum of the years’ expenses. That is deliberate. Claim money should sit in safe instruments, not equity, because the family cannot wait out a bad decade. Set the support years to the later of the age your youngest child becomes independent and your spouse’s expected lifetime; a surviving spouse’s own income, if any, can be subtracted from the monthly expenses.</p>
<h3>Loans and goals</h3>
<p>Loans are taken at their outstanding balance, because the lender will want them cleared or kept current, and a home loan in particular should not fall on the survivors. Goals are entered at today’s cost with the years to go and their own inflation; the calculator inflates them to the goal year and discounts back at the return, which gives the amount that, parked today, would grow to the inflated cost. A <a href="/goal-planner-calculator/">goal planner</a> does the same arithmetic in more detail for a single goal.</p>
<h3>What already counts</h3>
<p>Existing term cover, employer group cover (which ends with the job, so count it cautiously), and the death benefit of endowment or money-back policies all reduce the need. So do savings the family could actually spend: fixed deposits, mutual funds, EPF and PPF balances, but not the house they live in or a car. The result is the additional cover to buy; sums assured are usually chosen in round figures, so the next ₹25 lakh above the need is shown as well.</p>
<h3>What this does not do</h3>
<p>It does not price the premium, which depends on age, health, smoking and term, and it does not advise on riders. Buy a plain term plan for a term that runs to the end of the support years, review the cover whenever a child is born, a loan is taken or income changes materially, and tell the family where the policy is.</p>`,
  faq: [
    { q: 'How long should the policy term be?', a: '<p>To the year the support ends: usually when the youngest child is independent or you would have retired, whichever is later. Cover beyond that pays for a risk the family no longer carries.</p>' },
    { q: 'Should I count my employer’s group life cover?', a: '<p>Count it, but remember it ends when you leave the job and may be a small multiple of salary. Many people treat it as a bonus and buy their own cover for the full need.</p>' },
    { q: 'Is 15 times income too much or too little?', a: '<p>Both, depending on the person. The multiple rule ignores loans, the number of dependants and existing assets. Use the component figure and look at the multiple only to see whether it is in a sensible range.</p>' },
    { q: 'Why does the real return matter so much?', a: '<p>Because the fund must pay rising expenses for decades. If the money earns barely more than inflation, the fund is close to the plain sum of all the years’ expenses; a higher real return shrinks it, but a claim fund should not be invested aggressively to chase that.</p>' },
  ],
};
