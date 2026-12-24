export default {
  slug: 'goal-planner-calculator',
  title: 'Goal Planner Calculator: Education, House Down Payment',
  h1: 'Goal Planner Calculator: what a child’s education or a house down payment will cost, and the SIP that gets you there',
  summary: 'Today’s cost, years to go, inflation and returns: the future cost, the gap after what you already have, and the monthly SIP or lump sum that closes it.',
  description: 'Free goal planner for India: plan a child’s education, a house down payment or any lump-sum goal. Enter today’s cost, the years to the goal, the inflation that applies to it, the return you expect and what you have saved, and see the future cost, the shortfall, the flat and step-up SIP that funds it, and the lump sum that would do the same today.',
  category: 'investments',
  related: ['sip-calculator', 'inflation-calculator', 'retirement-corpus-calculator', 'fd-calculator'],
  intro: 'A goal has a price today and a different price on the day you pay it. Pick the goal, enter what it costs now and when you need it, and the planner inflates the cost, grows what you already have, and sizes the monthly SIP, the step-up SIP and the one-time lump sum that would close the gap. Nothing here is a forecast; change the assumptions and watch what moves.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Goal<select name="goal"><option value="edu">Child’s education</option><option value="house">House down payment</option><option value="other">Another lump-sum goal</option></select></label>
    <label id="l-cost">Cost of the goal today (₹)<input type="number" name="cost" value="2000000" min="0" step="10000"></label>
    <label id="l-price" style="display:none">House price today (₹)<input type="number" name="price" value="8000000" min="0" step="100000"></label>
    <label id="l-dp" style="display:none">Down payment (% of price)<input type="number" name="dp" value="20" min="0" max="100" step="1"></label>
    <label>Years until you need it<input type="number" name="n" value="12" min="1" max="40" step="1"></label>
    <label>Inflation for this goal (% a year)<input type="number" name="infl" value="8" min="0" max="30" step="0.5"></label>
    <label>Expected return on savings (% a year)<input type="number" name="ret" value="12" min="0" max="30" step="0.5"></label>
    <label>Already saved for this goal (₹)<input type="number" name="have" value="200000" min="0" step="10000"></label>
    <label>Raise the SIP every year by (%)<input type="number" name="su" value="10" min="0" max="50" step="1"></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H, pct = (x) => +(x * 100).toFixed(2);
    H.bind('f', (f) => {
      const goal = f.elements.goal.value, house = goal === 'house';
      document.getElementById('l-cost').style.display = house ? 'none' : '';
      document.getElementById('l-price').style.display = house ? '' : 'none';
      document.getElementById('l-dp').style.display = house ? '' : 'none';
      const cost = house ? H.val(f, 'price') * H.val(f, 'dp') / 100 : H.val(f, 'cost');
      const n = Math.round(H.val(f, 'n')), i = H.val(f, 'infl') / 100, r = H.val(f, 'ret') / 100, have = H.val(f, 'have'), su = H.val(f, 'su') / 100;
      const out = document.getElementById('out');
      if (!cost || !(n > 0)) { out.innerHTML = '<p class="note">Enter the cost of the goal and the years until you need it.</p>'; return; }
      const fut = cost * Math.pow(1 + i, n), haveAt = have * Math.pow(1 + r, n), gap = Math.max(0, fut - haveAt);
      // Monthly SIP paid at the start of each month, compounding monthly, as in the SIP calculator.
      const m = r / 12, k = n * 12;
      const fvFlat = m ? (Math.pow(1 + m, k) - 1) / m * (1 + m) : k;
      let fvStep = 0, monthly = 1; for (let y = 0; y < n; y++) { for (let q = 0; q < 12; q++) fvStep = (fvStep + monthly) * (1 + m); monthly *= 1 + su; }
      const sipFlat = gap / fvFlat, sipStep = gap / fvStep, lump = gap / Math.pow(1 + r, n);
      let rows = '', bal = have, c = cost;
      for (let y = 1; y <= n; y++) { c *= 1 + i; for (let q = 0; q < 12; q++) bal = (bal + sipFlat) * (1 + m); if (y <= 3 || y === n || y % 5 === 0) rows += '<tr><td>Year ' + y + '</td><td>' + H.inr(c) + '</td><td>' + H.inr(bal) + '</td></tr>'; }
      const what = house ? 'the down payment' : goal === 'edu' ? 'the education' : 'the goal';
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(fut) + '</b><span>Cost of ' + what + ' in ' + n + ' years (today’s ' + H.inr(cost) + ' at ' + pct(i) + '% inflation)</span></div>' +
        '<div class="stat" id="sip"><b>' + H.inr(sipFlat) + '</b><span>Monthly SIP needed, flat, for ' + n + ' years at ' + pct(r) + '%</span></div>' +
        '<div class="stat" id="sipstep"><b>' + H.inr(sipStep) + '</b><span>Starting SIP if you raise it ' + pct(su) + '% every year</span></div>' +
        '<div class="stat" id="lump"><b>' + H.inr(lump) + '</b><span>Lump sum invested today instead</span></div></div>' +
        (have ? '<p class="note">Your existing ' + H.inr(have) + ' grows to ' + H.inr(haveAt) + ' by then at ' + pct(r) + '%, so the gap to fund is ' + H.inr(gap) + (gap === 0 ? '. You are already there on these assumptions.' : '.') + '</p>' : '') +
        '<div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Cost of the goal that year</th><th>Savings with the flat SIP</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">The SIP is paid at the start of each month and compounds monthly; the goal is paid at the end of year ' + n + '. Returns are assumed constant, which real markets are not, so review the plan every year and move the money to safer assets as the date approaches.</p>';
    });
  },
  explainer: `
<h2>Why the cost today is the wrong number to save for</h2>
<p>Most goal plans fail on the first line: they save for what the goal costs now. A four-year engineering degree that costs ₹20 lakh today costs about ₹50 lakh in twelve years if college fees keep rising at 8 percent a year, which is roughly what they have done for two decades; a house that costs ₹80 lakh today needs a down payment of ₹16 lakh now and about ₹21 lakh in five years at 6 percent. The planner therefore inflates the goal first, at a rate you choose for that goal rather than the headline consumer inflation, because education, medical care and city property have each run ahead of it for years. Then it grows what you have already set aside at your expected return, and only the difference, the gap, has to be funded.</p>
<span class="formula">Future cost = today’s cost × (1 + inflation)^years; SIP = gap ÷ [((1 + r)^k − 1) ÷ r × (1 + r)], r = annual return ÷ 12, k = months</span>
<h3>Three ways to close the gap</h3>
<p>The flat SIP is the same amount every month for the whole period. The step-up SIP starts lower and rises by a fixed percentage each year, which matches how incomes grow and is usually the easier plan to stick to; at a 10 percent annual step-up the starting amount is often two-thirds of the flat figure or less. The lump sum is what you would need to invest today, once, at the same return, which is useful for deciding whether a bonus or an inheritance should be earmarked for the goal. All three assume the money compounds monthly at a constant rate and is withdrawn in one go at the end.</p>
<h3>Choosing the return</h3>
<p>The return should match where the money will actually sit. A goal five years away belongs mostly in debt funds, fixed deposits or a mix, where 6 to 8 percent is a reasonable planning figure; a goal twelve years away can carry a larger equity share and a planning figure of 10 to 12 percent, with the understanding that any single year can be far off that. The usual practice is to move the money gradually into safer assets in the last two or three years so that a bad year does not land on the date you need the cash. The table shows the cost of the goal and the flat-SIP balance year by year, so you can see when the plan is ahead or behind and adjust the contribution rather than the goal.</p>
<h3>The house down payment case</h3>
<p>For a house, the planner inflates the price, not the down payment, and takes the percentage you enter from the future price. Lenders typically finance 75 to 90 percent of the value depending on the loan size, so a 20 percent down payment is the common planning figure, and stamp duty, registration and furnishing come on top; add them to the price or plan them as a separate goal. The <a href="/home-loan-eligibility-calculator/">home loan eligibility calculator</a> shows what loan your income supports, which fixes the other side of the budget.</p>
<h3>What this does not do</h3>
<p>It ignores tax on the returns, which depends on the instrument and the holding period, and it does not model a falling glide path or a sequence of bad years. Treat the SIP as a starting point to review every year, not a promise.</p>`,
  faq: [
    { q: 'What inflation rate should I use for education?', a: '<p>Fee inflation at Indian colleges has generally run well above consumer inflation; 8 to 10 percent a year is a common planning range for domestic degrees, and higher for study abroad, where the exchange rate adds to it. The calculator does not assume a figure, so test more than one.</p>' },
    { q: 'Should I use the step-up SIP or the flat SIP?', a: '<p>The step-up suits most salaried savers because it starts lower and rises with income. The risk is that the later, larger instalments must actually happen; if your income is unlikely to grow, the flat SIP is the safer commitment.</p>' },
    { q: 'I already have a child plan or an endowment policy. Does that count?', a: '<p>Count its guaranteed maturity value, not the sum assured, under the amount already saved, and use the policy’s own maturity date; if it matures after the goal date it cannot fund the goal.</p>' },
    { q: 'What if the gap comes out as zero?', a: '<p>Your existing savings, grown at the return you entered, already cover the inflated cost. Check that the return is realistic for where the money is actually invested, and keep the money earmarked.</p>' },
  ],
};
