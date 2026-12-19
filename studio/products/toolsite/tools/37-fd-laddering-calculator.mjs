export default {
  slug: 'fd-laddering-calculator',
  title: 'FD Laddering Calculator',
  h1: 'FD Laddering Calculator: split one deposit into a ladder of tenures, see every maturity and the blended return',
  summary: 'Split a lump sum into deposits maturing every year, roll each one over at the longest tenure, and see the schedule, the final value and the blended rate against a single long FD.',
  description: 'Free fixed deposit laddering calculator for India. Split an amount into two to five deposits maturing in consecutive years at the rates you enter, reinvest each maturity at the longest tenure, and see the year-by-year maturity schedule, the final value over your horizon, the ladder’s annualised return, and how it compares with one long deposit rolled over.',
  category: 'investments',
  related: ['fd-calculator', 'goal-planner-calculator', 'inflation-calculator', 'sip-calculator'],
  intro: 'A ladder puts part of your money in a one-year deposit, part in a two-year, and so on, so that something matures every year and is rolled into a fresh long deposit at that day’s rate. Enter the amount, the number of rungs, your bank’s rate for each tenure and how long you will keep the ladder running, and the calculator writes out every maturity and what the whole thing is worth at the end.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Total amount to deposit (₹)<input type="number" name="p" value="500000" min="0" step="10000"></label>
    <label>Number of rungs (one maturing each year)<select name="n"><option>2</option><option>3</option><option>4</option><option selected>5</option></select></label>
    <label>Keep the ladder running for (years)<input type="number" name="h" value="10" min="1" max="30" step="1"></label>
    <label>Compounding<select name="k"><option value="4" selected>Quarterly (most banks)</option><option value="12">Monthly</option><option value="1">Yearly</option></select></label>
  </div>
  <fieldset><legend>Interest rate by tenure (% per year)</legend><div class="grid">
    <label>1 year<input type="number" name="r1" value="6.5" min="0" step="0.05"></label>
    <label>2 years<input type="number" name="r2" value="6.75" min="0" step="0.05"></label>
    <label>3 years<input type="number" name="r3" value="7" min="0" step="0.05"></label>
    <label>4 years<input type="number" name="r4" value="7" min="0" step="0.05"></label>
    <label>5 years<input type="number" name="r5" value="7.25" min="0" step="0.05"></label>
  </div></fieldset>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const P = H.val(f, 'p'), n = Number(f.elements.n.value), hz = Math.round(H.val(f, 'h')), k = Number(f.elements.k.value);
      const rate = (t) => H.val(f, 'r' + Math.min(5, Math.max(1, t))) / 100;
      const grow = (a, t) => a * Math.pow(1 + rate(t) / k, k * t);
      const out = document.getElementById('out');
      if (!P || !(hz > 0)) { out.innerHTML = '<p class="note">Enter the amount and the number of years.</p>'; return; }
      const per = P / n, events = []; let total = 0;
      for (let i = 1; i <= n; i++) {
        let a = per, y = 0, t = i;
        for (;;) { const from = a; a = grow(a, t); y += t; events.push({ y, i, from, a, t, r: rate(t) }); if (y >= hz) break; t = Math.min(n, hz - y); }
        total += a;
      }
      events.sort((x, z) => x.y - z.y || x.i - z.i);
      const cagr = Math.pow(total / P, 1 / hz) - 1, blended = Array.from({ length: n }, (_, i) => rate(i + 1)).reduce((s, r) => s + r, 0) / n;
      let single = P, left = hz; while (left > 0) { const t = Math.min(n, left); single = grow(single, t); left -= t; }
      const rows = events.map((e) => '<tr><td>Year ' + e.y + '</td><td>Rung ' + e.i + '</td><td>' + H.inr(e.from) + ' for ' + e.t + ' year' + (e.t === 1 ? '' : 's') + ' at ' + (e.r * 100).toFixed(2) + '%</td><td>' + H.inr(e.a) + '</td><td>' + (e.y >= hz ? 'Paid out' : 'Reinvested for ' + Math.min(n, hz - e.y) + ' year' + (Math.min(n, hz - e.y) === 1 ? '' : 's') + ' at ' + (rate(Math.min(n, hz - e.y)) * 100).toFixed(2) + '%') + '</td></tr>').join('');
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(total) + '</b><span>Value of the ladder after ' + hz + ' years</span></div>' +
        '<div class="stat" id="cagr"><b>' + (cagr * 100).toFixed(2) + '%</b><span>Annualised return of the ladder</span></div>' +
        '<div class="stat" id="blend"><b>' + (blended * 100).toFixed(2) + '%</b><span>Blended rate in year one (' + n + ' rungs of ' + H.inr(per) + ')</span></div>' +
        '<div class="stat" id="single"><b>' + H.inr(single) + '</b><span>One deposit of ' + H.inr(P) + ' at the ' + n + '-year rate, rolled over for ' + hz + ' years</span></div></div>' +
        '<p class="note">The ladder ends ' + H.inr(Math.abs(total - single)) + ' ' + (total >= single ? 'above' : 'below') + ' the single long deposit on these rates. What the ladder buys is access: a rung matures every year, so money is available without breaking a deposit, and only a fifth of it is locked at any one rate.</p>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Matures</th><th>Rung</th><th>Deposit</th><th>Maturity value</th><th>Then</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">Each maturity is reinvested at the longest tenure (' + n + ' years), or for the years left to your horizon if fewer, at the rate you entered for that tenure. Rates are held constant for the whole period, which real rates are not: that is the point of a ladder, since each rollover is made at whatever the bank then offers. Interest is taxable at your slab rate and banks deduct TDS at 10% once interest in a year crosses the threshold (₹50,000 for most depositors and ₹1,00,000 for senior citizens).</p>';
    });
  },
  explainer: `
<h2>What a ladder is for</h2>
<p>Fixed deposit rates are usually highest for the longer tenures, but a long deposit locks the money at one rate and costs a penalty if it is broken early. A ladder splits the lump sum into equal deposits maturing one, two, three, four and five years out. Every year one rung matures; if the money is not needed it goes into a new five-year deposit at that day’s rate, and after the first cycle the whole ladder is in five-year deposits with one maturing every year. The result is most of the long-tenure rate with a yearly point of liquidity, and a rate that is reset gradually rather than all at once, so neither a rate rise nor a rate fall catches the whole sum.</p>
<span class="formula">Rung value = amount × (1 + r ÷ 4)^(4 × years) for quarterly compounding; each maturity is rolled into the longest tenure at the rate for that tenure</span>
<h3>Reading the result</h3>
<p>The first figure is what all the rungs are worth at the end of your horizon, after every rollover. The annualised return is the single rate that would turn the original sum into that value over the horizon, which is the honest comparison with any other investment. The blended rate is the simple average of the rung rates in the first year, when the ladder is at its lowest earning power. The last figure is what one deposit of the whole sum at the longest rate, rolled over at the same rate, would have reached; on a flat rate curve the ladder finishes slightly behind it, which is the price of the liquidity, and on a rising curve the ladder finishes ahead because later rollovers catch the higher rates.</p>
<h3>Choosing rungs and rates</h3>
<p>Five rungs is the common pattern because most banks price tenures from one to five years and the yearly rhythm is easy to manage. Three rungs suits a smaller sum or money that may be needed within a couple of years. Enter the rates your own bank or a small finance bank quotes for each tenure; senior citizen rates are typically a little higher across the board. The calculator uses quarterly compounding, the usual bank convention, and holds every rate constant, which real rates are not. Treat the schedule as the structure of the plan, not a forecast of its value.</p>
<h3>Tax and TDS</h3>
<p>Interest on every rung is taxable as income from other sources at your slab rate in the year it accrues, and the bank deducts TDS at 10 percent once the interest it pays you in a year crosses the threshold. A ladder spreads the maturities, which spreads the interest, but it does not reduce it. Tax-saving five-year deposits can form rungs, with the catch that they cannot be broken at all. For a goal with a date, the <a href="/goal-planner-calculator/">goal planner</a> sizes the amount; the ladder is one way to hold it.</p>
<h3>What this does not do</h3>
<p>It does not model premature withdrawal penalties, deposit insurance limits per bank, or rates that change over time; the <a href="/fd-calculator/">FD calculator</a> handles a single deposit with odd tenures and payout options.</p>`,
  faq: [
    { q: 'Is a ladder better than one long FD?', a: '<p>On a flat rate curve the single long deposit earns slightly more, because every rupee is at the top rate from day one. The ladder earns a little less in exchange for a maturity every year and for not locking the whole sum at one rate. If rates rise, the ladder catches up; if they fall, the long deposit wins.</p>' },
    { q: 'Should I reinvest the matured rung or spend it?', a: '<p>That is the choice the ladder gives you each year. The calculator assumes every maturity is reinvested at the longest tenure; if you take a rung out, the schedule for the others does not change.</p>' },
    { q: 'Does TDS apply to each rung separately?', a: '<p>TDS is deducted per bank on the total interest it pays you in the year, not per deposit. Splitting rungs across banks can keep each bank below the threshold, but the interest remains taxable in your return either way.</p>' },
    { q: 'What if my bank offers only some tenures?', a: '<p>Enter the rate for the nearest tenure it offers in each box; the arithmetic is the same. Many banks price odd tenures, such as 444 days, above the round-year rates, and those can be used as rungs too.</p>' },
  ],
};
