export default {
  slug: 'retirement-corpus-calculator',
  title: 'Retirement Corpus Calculator',
  h1: 'Retirement Corpus Calculator: how much you need at 60, and the SIP that gets you there',
  summary: 'Today’s expenses, inflation, returns before and after retirement: the corpus you need and the monthly SIP to build it.',
  description: 'Free retirement corpus calculator for India. Enter your age, retirement age, life expectancy, monthly expenses, inflation and expected returns before and after retirement, and see the expenses you will have at retirement, the corpus that funds them to the end, and the monthly SIP (flat or stepped up yearly) that builds it, with any existing savings counted.',
  category: 'investments',
  related: ['sip-calculator', 'inflation-calculator', 'nps-calculator', 'ppf-calculator', 'epf-calculator'],
  intro: 'Enter what you spend today and the assumptions you want to test. The calculator inflates your expenses to retirement, works out the corpus that pays them until the age you choose, and shows the SIP needed to reach it from where you are now.',
  tool: `
<form id="f">
  <fieldset><legend>You</legend><div class="grid">
    <label>Current age<input type="number" name="age" value="30" min="18" max="70" step="1"></label>
    <label>Retirement age<input type="number" name="ret" value="60" min="30" max="80" step="1"></label>
    <label>Plan for expenses until age<input type="number" name="life" value="85" min="50" max="110" step="1"></label>
    <label>Monthly expenses today (₹) <span class="hint">What retirement will need to cover, in today’s money</span><input type="number" name="exp" value="50000" min="0" step="1000"></label>
  </div></fieldset>
  <fieldset><legend>Assumptions</legend><div class="grid">
    <label>Inflation (% per year)<input type="number" name="infl" value="6" min="0" max="20" step="0.5"></label>
    <label>Return before retirement (% per year)<input type="number" name="pre" value="12" min="0" max="30" step="0.5"></label>
    <label>Return after retirement (% per year) <span class="hint">Usually lower; the corpus moves to safer assets</span><input type="number" name="post" value="7" min="0" max="30" step="0.5"></label>
    <label>Existing retirement savings (₹) <span class="hint">EPF, PPF, NPS, funds earmarked for retirement</span><input type="number" name="have" value="0" min="0" step="10000"></label>
    <label>Yearly SIP step-up (%) <span class="hint">For the second SIP figure</span><input type="number" name="su" value="10" min="0" max="50" step="1"></label>
  </div></fieldset>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    H.bind('f', (f) => {
      const age = H.val(f, 'age'), ret = H.val(f, 'ret'), life = H.val(f, 'life'), exp = H.val(f, 'exp');
      const i = H.val(f, 'infl') / 100, pre = H.val(f, 'pre') / 100, post = H.val(f, 'post') / 100, have = H.val(f, 'have'), su = H.val(f, 'su') / 100;
      const out = document.getElementById('out');
      const n = ret - age, N = life - ret;
      if (!(n > 0) || !(N > 0) || !exp) { out.innerHTML = '<p class="note">Retirement age must be after your current age, and the planning age after retirement.</p>'; return; }
      // Expenses at retirement, then the corpus as the present value (at retirement) of expenses that keep rising with inflation,
      // drawn at the start of each year and earning the post-retirement return in between: a growing annuity due at the real rate.
      const expRet = exp * Math.pow(1 + i, n), annual = expRet * 12;
      const rr = (1 + post) / (1 + i) - 1;
      const factor = Math.abs(rr) < 1e-9 ? N : (1 - Math.pow(1 + rr, -N)) / rr * (1 + rr);
      const corpus = annual * factor;
      const haveAt = have * Math.pow(1 + pre, n);
      const gap = Math.max(0, corpus - haveAt);
      // Monthly SIP paid at the start of each month, compounding monthly, as in the SIP calculator.
      const m = pre / 12, k = n * 12;
      const fvFlat = m ? (Math.pow(1 + m, k) - 1) / m * (1 + m) : k;
      let fvStep = 0, monthly = 1; for (let y = 0; y < n; y++) { for (let q = 0; q < 12; q++) fvStep = (fvStep + monthly) * (1 + m); monthly *= 1 + su; }
      const sipFlat = gap / fvFlat, sipStep = gap / fvStep;
      let rows = '', bal = corpus, e = annual;
      for (let y = 1; y <= N; y++) { bal -= e; const start = bal; bal *= 1 + post; if (y <= 5 || y === N || y % 5 === 0) rows += '<tr><td>Age ' + (ret + y - 1) + '</td><td>' + H.inr(e) + '</td><td>' + H.inr(Math.max(0, start)) + '</td><td>' + H.inr(Math.max(0, bal)) + '</td></tr>'; e *= 1 + i; }
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(corpus) + '</b><span>Corpus needed at ' + ret + '</span></div>' +
        '<div class="stat"><b>' + H.inr(expRet) + '</b><span>Monthly expenses at ' + ret + ' (today’s ' + H.inr(exp) + ' after ' + n + ' years of ' + (i * 100) + '% inflation)</span></div>' +
        '<div class="stat" id="sip"><b>' + H.inr(sipFlat) + '</b><span>Monthly SIP needed, flat, for ' + n + ' years</span></div>' +
        '<div class="stat" id="sipstep"><b>' + H.inr(sipStep) + '</b><span>Starting SIP if you raise it ' + (su * 100) + '% every year</span></div></div>' +
        (have ? '<p class="note">Your existing ' + H.inr(have) + ' grows to ' + H.inr(haveAt) + ' by ' + ret + ' at ' + (pre * 100) + '%, leaving ' + H.inr(gap) + ' to build.</p>' : '') +
        '<div class="tbl-wrap"><table><thead><tr><th>Year of retirement</th><th>Expenses that year</th><th>Corpus after withdrawal</th><th>Corpus at year end</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">The corpus is sized so that it runs out exactly at ' + life + ': each year’s expenses are withdrawn at the start of the year and the balance earns ' + (post * 100) + '%. The real return after retirement is ' + (rr * 100).toFixed(2) + '% a year. Change the planning age or the post-retirement return to see how sensitive the number is; nothing here is a prediction.</p>';
    });
  },
  explainer: `
<h2>How the corpus is worked out</h2>
<p>Three questions decide the number. What will a month cost when you retire, how many years will the money have to last, and what will it earn while it is being spent. The calculator inflates today’s expenses to your retirement age at the inflation rate you choose, multiplies by twelve for the first year’s spending, then prices a stream of withdrawals that rise with inflation every year until the planning age, with the unspent balance earning the post-retirement return in between. That stream is a growing annuity, and its value at retirement is the corpus. Because the withdrawals grow at inflation and the balance grows at the return, only the gap between the two matters: the real return. With 7% returns and 6% inflation the real return is under 1% a year, which is why the corpus is close to simply the number of retirement years times the first year’s expenses.</p>
<span class="formula">Expenses at retirement = today’s expenses × (1 + inflation)^years to retirement
Real return = (1 + post-retirement return) ÷ (1 + inflation) minus 1
Corpus = first year’s expenses × [1 minus (1 + real)^(minus years in retirement)] ÷ real × (1 + real)
SIP = (corpus minus existing savings grown to retirement) ÷ future value factor of a monthly SIP</span>
<h3>Choosing the assumptions</h3>
<p>Inflation is the assumption that matters most and the one most often set too low. India’s inflation target is 4% with a tolerance band of 2% to 6%, renewed by the Government in March 2026 for the five years to March 2031, but the goods a retired household buys, health care above all, have tended to rise faster than the headline index, which is why 6% is a common planning figure and 7% is not unreasonable for medical costs. Pre-retirement returns of 10% to 12% assume a largely equity portfolio held for decades; post-retirement returns of 6% to 8% assume a shift to debt, annuities and deposits. A planning age of 85 to 90 is prudent for someone in good health at 30, since the corpus has to outlast the longer-lived of a couple.</p>
<h3>From corpus to SIP</h3>
<p>The second half of the result turns the corpus into a monthly investment. Existing retirement savings are grown to retirement at the pre-retirement return and subtracted. The remainder is divided by the future value of a one-rupee monthly SIP over the years left, with the same start-of-month, monthly-compounding convention as the SIP calculator on this site, so the two agree. The stepped-up figure assumes you raise the SIP by a fixed percentage every year, roughly in line with salary growth; starting lower and stepping up reaches the same corpus and is how most people can actually begin.</p>
<h3>What the calculator leaves out</h3>
<p>Tax on withdrawals, which depends on where the corpus sits (EPF and PPF are exempt, NPS partly, mutual funds taxed on gains); a pension, rent or other income in retirement, which reduces the corpus needed rupee for rupee of inflation-adjusted income; one-off costs such as a child’s wedding or a house; and sequence risk, the danger of poor returns in the first years of retirement, which a single average return cannot show. Treat the result as a target to revisit every year, not a forecast.</p>`,
  faq: [
    { q: 'Why is the corpus so large compared with my expenses?', a: '<p>Because it has to pay for twenty-five or more years of expenses that keep rising, and the money earns only a little more than inflation once it is in safe assets. Twenty-five years of a rising expense at a real return under 1% costs about twenty-two times the first year’s spending.</p>' },
    { q: 'Should I include my house or EPF in existing savings?', a: '<p>Include EPF, PPF, NPS and investments you will not touch before retirement. Leave out the house you live in, unless you plan to sell or downsize, and an emergency fund.</p>' },
    { q: 'What if I retire early?', a: '<p>Set the retirement age lower. Fewer years to save and more years to fund both push the SIP up sharply, which is the point of the exercise: see the number before deciding.</p>' },
    { q: 'How do a pension or rental income change the result?', a: '<p>Subtract the monthly income you expect in retirement, in today’s money, from the monthly expenses before you enter them, if that income will rise with inflation. A fixed pension that does not rise is worth less each year; treat only part of it as covering expenses.</p>' },
  ],
};
