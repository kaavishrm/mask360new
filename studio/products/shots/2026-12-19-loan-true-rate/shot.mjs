// Weekly shot 6: the one rate a loan really charges, from the quote as given (flat or reducing), the
// tenure and the processing fee, as a shareable card. Pure arithmetic: the reducing-balance EMI formula,
// a flat quote converted by solving for the reducing rate with the same EMI, and the effective rate found
// by discounting the EMIs to the amount received net of the fee. No external figures.
export default {
  slug: 'what-your-loan-really-costs',
  published: '2026-12-19',
  title: 'What Your Loan Really Costs',
  summary: 'A 9% flat loan is not a 9% loan. Enter the quote as the dealer or app gave it, the months and the fee, and get the one rate you are actually paying, as a card to share.',
  description: 'Convert any loan quote to its true annual rate: a flat rate to the reducing-balance rate it really charges, plus the processing fee folded into an effective rate, with the EMI and the total interest, and a shareable 1200 by 630 card.',
  intro: 'Year-end sales come with loan offers quoted in whichever number looks smallest. Put in the quote exactly as you were given it and the card shows what it costs in one honest rate.',
  body: `
<section class="tool">
  <form id="f" style="margin-bottom:16px">
    <div class="grid">
      <label>Loan amount (₹)<input type="number" name="amt" value="300000" min="1000" step="1000"></label>
      <label>Rate as quoted (% per year)<input type="number" name="r" value="9" min="0.1" max="60" step="0.05"></label>
      <label>Quoted as<select name="kind"><option value="flat" selected>Flat rate (on the original amount)</option><option value="red">Reducing balance</option></select></label>
      <label>Tenure (months)<input type="number" name="n" value="36" min="3" max="120" step="1"></label>
      <label>Processing fee (% of loan)<input type="number" name="fee" value="2" min="0" max="10" step="0.05"></label>
    </div>
  </form>
  <div class="big">
    <div class="stat best"><b id="c-eff"></b><span>the rate you are really paying, fee included</span></div>
    <div class="stat"><b id="c-red"></b><span id="c-redlabel">reducing-balance rate behind the quote</span></div>
    <div class="stat"><b id="c-emi"></b><span id="c-emilabel">EMI, and the interest over the term</span></div>
  </div>
  <img id="c-img" alt="What your loan really costs card" style="width:100%;max-width:600px;border:1px solid var(--line);border-radius:12px;margin-top:14px;display:block">
  <canvas id="c-canvas" width="1200" height="630" hidden></canvas>
  <div class="actions"><a class="btn" id="c-download" download="what-your-loan-really-costs.png">Download card</a><button type="button" class="btn secondary" id="c-share">Share</button><button type="button" class="btn secondary" id="c-copy">Copy text</button></div>
  <p class="note" id="c-note"></p>
  <p class="tiny">A flat rate charges interest on the whole original amount for every month of the loan; the reducing-balance rate shown is the one that gives the same EMI, which is what a bank would quote. The effective rate also counts the processing fee, by finding the rate at which your EMIs equal the money you actually received. GST on the fee, insurance added to the loan and late charges are not included. The <a href="/personal-loan-calculator/">personal loan calculator</a> and the <a href="/car-loan-calculator/">car loan calculator</a> give the full schedule.</p>
</section>`,
  script: function () {
    const H = window.H;
    const $ = (id) => document.getElementById(id);
    const emiOf = (P, m, n) => m === 0 ? P / n : P * m * Math.pow(1 + m, n) / (Math.pow(1 + m, n) - 1);
    const solve = (P, e, n) => { let lo = 0, hi = 1; for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; const pv = mid === 0 ? e * n : e * (1 - Math.pow(1 + mid, -n)) / mid; if (pv > P) lo = mid; else hi = mid; } return (lo + hi) / 2; };
    const pct = (x) => x.toFixed(2) + '%';
    let last = null;
    function draw(r) {
      const c = $('c-canvas'), x = c.getContext('2d'), W = c.width, Hh = c.height, F = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      x.fillStyle = '#faf8f3'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#9a5b00'; x.fillRect(0, 0, W, 14);
      x.fillStyle = '#5d655f'; x.font = '600 28px ' + F; x.fillText(('A ' + pct(r.q).replace('.00%', '%') + ' ' + (r.flat ? 'FLAT' : 'REDUCING') + ' LOAN FOR ' + r.n + ' MONTHS WITH A ' + pct(r.feePct).replace('.00%', '%') + ' FEE REALLY COSTS').toUpperCase(), 72, 96);
      x.fillStyle = '#9a5b00'; x.font = '700 170px ' + F; x.fillText(pct(r.eff), 64, 270);
      x.fillStyle = '#1b1f1c'; x.font = '700 44px ' + F; x.fillText('a year' + (r.flat ? ', not ' + pct(r.q).replace('.00%', '%') : '') + (r.fee ? ', once the ' + H.inr(r.fee) + ' fee is counted' : ''), 72, 340);
      x.font = '400 34px ' + F; x.fillText(H.inr(r.amt) + ' borrowed, ' + H.inr(r.emi) + ' a month, ' + H.inr(r.interest) + ' interest in all', 72, 420);
      if (r.flat) { x.fillStyle = '#5d655f'; x.font = '400 28px ' + F; x.fillText('The flat ' + pct(r.q).replace('.00%', '%') + ' equals ' + pct(r.red) + ' on a reducing balance, the way banks quote.', 72, 480); }
      x.fillStyle = '#0f5132'; x.font = '600 32px ' + F; x.fillText('hisaabtools.in/shots', 72, Hh - 44);
      x.fillStyle = '#5d655f'; x.font = '400 26px ' + F; const t = 'Check your quote'; x.fillText(t, W - 72 - x.measureText(t).width, Hh - 44);
      return c.toDataURL('image/png');
    }
    H.bind('f', (f) => {
      const amt = H.val(f, 'amt'), q = H.val(f, 'r'), flat = f.elements.kind.value === 'flat', n = Math.max(1, Math.round(H.val(f, 'n'))), feePct = H.val(f, 'fee');
      let emi, red;
      if (flat) { emi = (amt + amt * q / 100 * n / 12) / n; red = solve(amt, emi, n) * 1200; } else { red = q; emi = emiOf(amt, q / 1200, n); }
      const fee = amt * feePct / 100, interest = emi * n - amt, eff = (Math.pow(1 + solve(amt - fee, emi, n), 12) - 1) * 100;
      last = { amt, q, flat, n, feePct, fee, emi, red, interest, eff };
      $('c-eff').textContent = pct(eff); $('c-red').textContent = pct(red); $('c-emi').textContent = H.inr(emi);
      $('c-redlabel').textContent = flat ? 'reducing-balance rate behind the flat quote' : 'reducing-balance rate, as quoted';
      $('c-emilabel').textContent = 'EMI; ' + H.inr(interest) + ' interest over ' + n + ' months';
      const url = draw(last); $('c-img').src = url; $('c-download').href = url;
      $('c-note').textContent = (flat ? 'The ' + pct(q) + ' flat quote charges interest on the full ' + H.inr(amt) + ' for all ' + n + ' months, so it is the same as ' + pct(red) + ' on a reducing balance. ' : 'The quote is already a reducing-balance rate; compounding monthly makes it ' + pct((Math.pow(1 + q / 1200, 12) - 1) * 100) + ' a year before the fee. ') + (fee ? 'The ' + H.inr(fee) + ' fee comes off the money you receive but not off the EMIs, which lifts the real rate to ' + pct(eff) + '.' : 'With no fee the real rate is ' + pct(eff) + '.');
    });
    const text = () => 'My ' + pct(last.q) + ' ' + (last.flat ? 'flat' : '') + ' loan really costs ' + pct(last.eff) + ' a year. Check your quote: ' + location.href;
    $('c-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); $('c-copy').textContent = 'Copied'; } catch (e) { $('c-copy').textContent = 'Copy failed'; } });
    $('c-share').addEventListener('click', async () => {
      try {
        const blob = await (await fetch($('c-img').src)).blob(); const file = new File([blob], 'what-your-loan-really-costs.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: text() });
        else if (navigator.share) await navigator.share({ text: text(), url: location.href });
        else { await navigator.clipboard.writeText(text()); $('c-share').textContent = 'Link copied'; }
      } catch (e) { /* user cancelled or sharing unavailable */ }
    });
  },
};
