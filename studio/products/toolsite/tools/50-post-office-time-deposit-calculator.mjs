export default {
  slug: 'post-office-time-deposit-calculator',
  title: 'Post Office Time Deposit Calculator',
  h1: 'Post Office Time Deposit Calculator: yearly interest at quarterly compounding, the 80C five-year deposit, TDS and the early closure rules',
  summary: 'Pick the tenure, enter the amount and see the interest a National Savings Time Deposit pays each year, the total over the term, the section 80C benefit on the five-year deposit, the TDS position and what an early closure pays after the November 2023 rules.',
  description: 'Free post office time deposit calculator under the National Savings Time Deposit Scheme, 2019. One, two, three and five year deposits at 6.9%, 7.0%, 7.1% and 7.5% (1 October to 31 December 2026), interest compounded quarterly and paid yearly, section 80C on the five-year deposit, the ₹50,000 and ₹1,00,000 TDS thresholds, extension rules and the premature closure terms after the fourth amendment of 7 November 2023.',
  category: 'investments',
  related: ['fd-calculator', 'nsc-calculator', 'scss-calculator', 'form-15g-15h-eligibility-checker'],
  intro: 'A post office time deposit is the government’s fixed deposit: one, two, three or five years, interest compounded every quarter and paid out once a year, and a rate fixed on the day you deposit. Choose the tenure and the amount to see what it pays, and what you lose if you break it.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Amount (₹) <span class="hint">Minimum ₹1,000, then multiples of ₹100, no upper limit</span><input type="number" name="p" value="100000" min="1000" step="100"></label>
    <label>Tenure<select name="t"><option value="1">1 year (6.9%)</option><option value="2">2 years (7.0%)</option><option value="3">3 years (7.1%)</option><option value="5" selected>5 years (7.5%)</option></select></label>
    <label>Interest rate (% per year) <span class="hint">Rates for 1 October to 31 December 2026; change it if you deposited in another quarter</span><input type="number" name="r" value="7.5" min="0" step="0.1"></label>
    <label>Closing the account<select name="close"><option value="none">At maturity</option><option value="early">Before maturity</option></select></label>
    <label id="l-held">Completed months held at closure<input type="number" name="held" value="16" min="0" max="59" step="1"></label>
    <label id="l-sav">Post Office Savings Account rate (% per year) <span class="hint">4.0% per the National Savings Institute</span><input type="number" name="sav" value="4" min="0" step="0.1"></label>
  </div>
  <div class="options" style="display:block">
    <label class="chk"><input type="checkbox" name="senior"> The depositor is a senior citizen (TDS threshold ₹1,00,000 instead of ₹50,000)</label>
  </div>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const DEF = { 1: 6.9, 2: 7.0, 3: 7.1, 5: 7.5 };
    const f0 = document.getElementById('f'); let lastT = f0.elements.t.value;
    H.bind('f', (f) => {
      const t = +f.elements.t.value; if (String(t) !== lastT) { f.elements.r.value = DEF[t]; lastT = String(t); }
      const p = H.val(f, 'p'), r = H.val(f, 'r') / 100, early = f.elements.close.value === 'early', held = Math.min(t * 12 - 1, Math.max(0, Math.round(H.val(f, 'held')))), sav = H.val(f, 'sav') / 100, senior = f.elements.senior.checked;
      document.getElementById('l-held').style.display = early ? '' : 'none'; document.getElementById('l-sav').style.display = early ? '' : 'none';
      const yearly = Math.round(p * (Math.pow(1 + r / 4, 4) - 1)), total = yearly * t, eff = (Math.pow(1 + r / 4, 4) - 1) * 100;
      const th = senior ? 100000 : 50000;
      let rows = ''; for (let y = 1; y <= t; y++) rows += '<tr><td>Year ' + y + '</td><td>' + H.inr(yearly) + '</td><td>' + H.inr(p) + '</td></tr>';
      let earlyHtml = '', how = '';
      if (early) {
        let payout;
        const yrsDone = Math.floor(held / 12), mosLeft = held % 12;
        if (held < 6) { payout = p; how = 'No withdrawal is allowed before six months (paragraph 8(a)); nothing is paid out yet.'; }
        else if (t === 5 && held < 48) { payout = p; how = 'A five-year deposit cannot be closed before four years under paragraph 8 as substituted on 7 November 2023 (clause (d) covers closure after four years only), as the Department of Posts clarified in SB Order 22/2023.'; }
        else if (t === 5) { const i = p * sav * held / 12; payout = p + i; how = 'A five-year deposit closed after four years earns only the Post Office Savings Account rate, ' + (sav * 100) + '%, for the ' + held + ' months held: ' + H.inr(i) + ' (paragraph 8(d)). Interest already paid for completed years is recovered first (paragraph 8(e)), so the net result is this figure.'; }
        else if (held < 12 || t === 1) { const i = p * sav * held / 12; payout = p + i; how = 'Closed after six months but within a year' + (t === 1 ? '' : '') + ': simple interest at the Post Office Savings Account rate, ' + (sav * 100) + '%, for ' + held + ' completed months: ' + H.inr(i) + ' (paragraph 8(b)).'; }
        else { const base = DEF[yrsDone] !== undefined ? DEF[yrsDone] : DEF[1]; const cut = Math.max(0, base - 2) / 100; const yi = p * (Math.pow(1 + cut / 4, 4) - 1) * yrsDone; const mi = p * sav * mosLeft / 12; payout = p + yi + mi; how = 'Closed after ' + yrsDone + ' completed year' + (yrsDone > 1 ? 's' : '') + (mosLeft ? ' and ' + mosLeft + ' months' : '') + ': the completed year' + (yrsDone > 1 ? 's earn' : ' earns') + ' the ' + yrsDone + '-year deposit rate less two percentage points, ' + (cut * 100).toFixed(1) + '%, compounded quarterly (' + H.inr(yi) + '), and the odd months earn the savings rate (' + H.inr(mi) + ') under paragraph 8(c). Interest already paid is recovered (paragraph 8(e)).'; }
        earlyHtml = '<div class="stat warn" id="early"><b>' + H.inr(payout) + '</b><span>Paid on closure after ' + held + ' months, including interest</span></div>';
      }
      document.getElementById('out').innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(yearly) + '</b><span>Interest paid each year (' + (+(r * 100).toFixed(2)) + '% compounded quarterly, ' + eff.toFixed(3) + '% effective)</span></div>' +
        '<div class="stat" id="total"><b>' + H.inr(total) + '</b><span>Interest over ' + t + ' year' + (t > 1 ? 's' : '') + '; the deposit of ' + H.inr(p) + ' comes back at maturity</span></div>' +
        '<div class="stat" id="tds"><b>' + (yearly > th ? H.inr(yearly * 0.10) : 'No TDS') + '</b><span>' + (yearly > th ? 'TDS a year at 10%: interest exceeds the ' + H.inr(th) + ' threshold' : 'Yearly interest is within the ' + H.inr(th) + ' threshold; still taxable in your return') + '</span></div>' + earlyHtml + '</div>' +
        (early ? '<p class="note" id="how">' + how + '</p>' : '') +
        '<div class="tbl-wrap"><table><thead><tr><th>Year</th><th>Interest paid</th><th>Principal</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="note">' + (t === 5 ? 'The five-year deposit qualifies under section 80C in the old regime; the interest is taxable. ' : 'Only the five-year deposit qualifies under section 80C; this tenure gets no deduction, and the interest is taxable. ') + 'Interest due but not withdrawn earns nothing more, so have it credited to a savings account. At maturity you can extend for the same tenure, twice, at the rate in force on the repayment date.</p>' +
        '<p class="tiny">Source: National Savings Time Deposit Scheme, 2019 (G.S.R. 922(E) of 12 December 2019), paragraphs 4 to 8, read in the StaffNews reproduction on 13 December 2026, with paragraph 8 as substituted by the fourth amendment G.S.R. 830(E) of 7 November 2023 and the clarification in Department of Posts SB Order 22/2023; rates for 1 October to 31 December 2026 and the savings account rate from the National Savings Institute (nsiindia.gov.in, read 13 December 2026) and the Finance Ministry memorandum F. No. 1/4/2019-NS of 30 September 2026; TDS threshold from section 393(1) Table serial number 5(ii) of the Income-tax Act, 2025. Rounding to the nearest rupee follows paragraph 7(3).</p>';
    });
  },
  explainer: `
<h2>How the interest is worked out</h2>
<p>The National Savings Time Deposit Scheme, 2019 offers four accounts, for one, two, three and five years, each taking a single deposit of ₹1,000 or more in multiples of ₹100 with no ceiling. Paragraph 7 says interest is compounded quarterly and paid at the end of each year, so a 7.5 percent five-year deposit actually yields 7.714 percent a year, paid out rather than reinvested. The rate on the date of opening holds till maturity. For 1 October to 31 December 2026 the rates are 6.9, 7.0, 7.1 and 7.5 percent, unchanged since 2023 and confirmed by the Finance Ministry’s order of 30 September 2026.</p>
<span class="formula">Yearly interest = deposit × ((1 + rate ÷ 4)^4 − 1), paid each year; total = yearly interest × tenure; deposit repaid at maturity</span>
<h3>Tax</h3>
<p>Only the five-year deposit qualifies under section 80C, in the old regime. Interest on every tenure is taxable as income from other sources. Under the Income-tax Act, 2025 the post office deducts 10 percent once the year’s interest from it exceeds ₹50,000, or ₹1,00,000 for a senior citizen, unless a Form 15G or 15H declaration applies; the <a href="/form-15g-15h-eligibility-checker/">eligibility checker</a> tests that.</p>
<h3>Breaking the deposit</h3>
<p>Paragraph 8 was rewritten on 7 November 2023 and applies to accounts opened from 10 November 2023; older five-year accounts keep the earlier terms. Nothing can be withdrawn within six months. A one, two or three-year deposit closed between six months and a year earns only the Post Office Savings Account rate for the completed months. A two or three-year deposit closed after a year earns, for each completed year, the rate of the matching shorter deposit less two percentage points, compounded quarterly, and the savings rate for the odd months. A five-year deposit cannot be closed before four years, and after four years earns only the savings account rate. In every case the interest already paid out is recovered from the repayment, which is why an early exit from a five-year deposit can return less than the yearly payouts suggested.</p>
<h3>Extensions</h3>
<p>At maturity the deposit can be extended for the same tenure, at the rate then in force, up to twice; the option must be exercised within six months for a one-year account, twelve for two years and eighteen for three or five years, or can be set when opening and revoked before repayment.</p>
<h3>What this does not do</h3>
<p>It does not model accounts opened before 10 November 2023, the exact day count of a broken quarter, or the recovery arithmetic when some yearly payouts were taken before closure; the figure shown is the net result after recovery. The <a href="/fd-calculator/">FD calculator</a> covers bank deposits with other compounding choices.</p>`,
  faq: [
    { q: 'Is the interest paid monthly?', a: '<p>No. It is compounded quarterly but paid once a year, on the anniversary of the deposit. For monthly income the post office offers the Monthly Income Scheme instead.</p>' },
    { q: 'Which tenure gets the 80C deduction?', a: '<p>Only the five-year deposit, and only in the old regime. The one, two and three-year deposits get no deduction.</p>' },
    { q: 'Can I break a five-year deposit after two years?', a: '<p>Not if it was opened on or after 10 November 2023. Under the amended paragraph 8 a five-year deposit can be closed only after four years, and then earns just the savings account rate.</p>' },
    { q: 'Will the post office deduct TDS?', a: '<p>Yes, at 10 percent, if the yearly interest from that post office exceeds ₹50,000, or ₹1,00,000 for a senior citizen, unless you give Form 15G or 15H.</p>' },
  ],
};
