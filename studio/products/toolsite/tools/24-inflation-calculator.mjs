export default {
  slug: 'inflation-calculator',
  title: 'Inflation Calculator',
  h1: 'Inflation Calculator: what today’s money is worth later, and the return that beats inflation',
  summary: 'Future cost of today’s amount, today’s value of a future amount, and your real return after inflation.',
  description: 'Free inflation calculator for India. See what an amount will cost after a number of years at a given inflation rate, what a future sum is worth in today’s money, a year-by-year table, and the real return on an investment after inflation.',
  category: 'investments',
  related: ['retirement-corpus-calculator', 'sip-calculator', 'fd-calculator', 'ppf-calculator'],
  intro: 'Enter an amount, an inflation rate and a number of years. The calculator shows the future cost, the purchasing power, and, for an investment return you enter, how much of it is left after inflation.',
  tool: `
<form id="f">
  <div class="grid">
    <div class="field"><span>Show</span><div class="seg"><input type="radio" name="mode" id="m1" value="fwd" checked><label for="m1">Future cost of today’s amount</label><input type="radio" name="mode" id="m2" value="back"><label for="m2">Today’s value of a future amount</label></div></div>
    <label>Amount (₹)<input type="number" name="amt" value="100000" min="0" step="1000"></label>
    <label>Inflation (% per year)<input type="number" name="i" value="6" min="0" max="50" step="0.5"></label>
    <label>Years<input type="number" name="y" value="10" min="1" max="60" step="1"></label>
    <label>Investment return to compare (% per year) <span class="hint">For the real return line</span><input type="number" name="r" value="12" min="0" max="50" step="0.5"></label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const amt = H.val(f, 'amt'), i = H.val(f, 'i') / 100, y = Math.round(H.val(f, 'y')), r = H.val(f, 'r') / 100, fwd = f.elements.mode.value === 'fwd';
      const out = document.getElementById('out');
      if (!amt || !y) { out.innerHTML = '<p class="note">Enter an amount and the number of years.</p>'; return; }
      const factor = Math.pow(1 + i, y);
      const main = fwd ? amt * factor : amt / factor;
      const real = (1 + r) / (1 + i) - 1;
      let rows = '';
      for (let k = 1; k <= y; k++) { const fk = Math.pow(1 + i, k); rows += '<tr><td>Year ' + k + '</td><td>' + H.inr(amt * fk) + '</td><td>' + H.inr(amt / fk) + '</td><td>' + (100 / fk).toFixed(1) + '%</td></tr>'; }
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(main) + '</b><span>' + (fwd ? 'What ' + H.inr(amt) + ' of goods will cost after ' + y + ' years' : 'What ' + H.inr(amt) + ' in ' + y + ' years buys in today’s money') + '</span></div>' +
        '<div class="stat"><b>' + (100 / factor).toFixed(1) + '%</b><span>Purchasing power left after ' + y + ' years at ' + (i * 100) + '%</span></div>' +
        '<div class="stat" id="real"><b>' + (real * 100).toFixed(2) + '%</b><span>Real return on a ' + (r * 100) + '% investment at ' + (i * 100) + '% inflation</span></div></div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Period</th><th>Future cost of ' + H.inr(amt) + '</th><th>Today’s value of ' + H.inr(amt) + ' then</th><th>Purchasing power</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">Prices are assumed to rise by the same percentage every year. The real return uses the exact formula, (1 + return) ÷ (1 + inflation) minus 1, not the shortcut of subtracting one rate from the other, which overstates it by ' + ((r - i - real) * 100).toFixed(2) + ' points here.</p>';
    });
  },
  explainer: `
<h2>What inflation does to a number</h2>
<p>Inflation is the rate at which prices rise, so it is also the rate at which a fixed sum of money loses its ability to buy things. At 6% a year, prices double in about twelve years, and a lakh of rupees kept in a drawer buys only what fifty-six thousand buys today after ten years. The arithmetic is compound interest run in reverse: the same formula that grows an investment grows the price of what you want to buy with it. This calculator does both directions. Forward, it tells you what today’s amount will cost later, which is what you need for a goal such as a child’s college fees or a retirement budget. Backward, it tells you what a promised future sum is worth today, which is the right way to read an insurance maturity value or a pension that will be paid twenty years from now.</p>
<span class="formula">Future cost = amount × (1 + inflation)^years
Today’s value = amount ÷ (1 + inflation)^years
Real return = (1 + return) ÷ (1 + inflation) minus 1</span>
<h3>Which inflation rate to use</h3>
<p>India’s official consumer price index is the headline figure, and the Reserve Bank’s target for it is 4% with a tolerance band of 2% to 6%, renewed by the Government on 25 March 2026 for April 2026 to March 2031. Your own inflation can differ from the index. Education and health care have for years risen faster than the average basket, food swings with the monsoon, and rent depends on the city. For long-term planning most advisers use 6% for general expenses and more for education and medical costs; for a short horizon the current index reading is a reasonable guide. The calculator lets you enter whatever you think fits, and the table shows the result year by year so that the effect of a different rate is easy to see.</p>
<h3>Real return</h3>
<p>The third figure answers the question that matters for savers: after inflation, is the investment growing at all? A fixed deposit at 7% when inflation is 6% has a real return of about 0.94%, not 1%, because the exact formula divides rather than subtracts. The gap between the shortcut and the exact figure is small at low rates and grows as rates rise; at 12% returns and 6% inflation the shortcut says 6% and the truth is 5.66%. Tax makes it worse: interest on a deposit is taxed at slab rates, so a 7% deposit for someone in the 30% bracket earns 4.9% before inflation and loses purchasing power at 6% inflation. That comparison, not the headline rate, is why long-term money tends to go into assets with higher expected returns.</p>
<h3>Using the result</h3>
<p>For a goal, take the future cost and feed it into the SIP calculator to find the monthly amount. For retirement, the retirement corpus calculator does the whole chain in one place. For a lump sum you will receive later, the today’s-value figure is the honest size of the promise. In every case, run the numbers again each year with the inflation you have actually experienced; a plan built once on a guess and never revisited is the usual way people arrive at retirement short.</p>`,
  faq: [
    { q: 'How long does it take for prices to double?', a: '<p>Roughly 72 divided by the inflation rate: twelve years at 6%, eighteen at 4%, nine at 8%. The table gives the exact year for the rate you enter.</p>' },
    { q: 'Should I use CPI or my own estimate?', a: '<p>Use the CPI reading for a horizon of a year or two. For a goal ten or more years away, use a planning rate that reflects what you will buy: higher for education and health, around the long-run average for general living costs.</p>' },
    { q: 'Is a real return of 1% bad?', a: '<p>It is positive, so the money keeps its purchasing power and a little more. But a corpus that has to last decades needs its real return to do most of the work, and at 1% it does very little; that is the case for holding growth assets for long goals.</p>' },
    { q: 'Why not just subtract inflation from the return?', a: '<p>Because both compound. Subtracting gives a figure slightly too high; dividing gives the true growth in purchasing power. The difference is small each year and large over decades.</p>' },
  ],
};
