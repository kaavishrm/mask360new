// Weekly shot 4: what a fixed deposit really earns after tax at the depositor's slab and after inflation,
// as a shareable card. Inflation defaults to the latest all-India CPI print, 6.17% for November 2026
// (provisional) from the MoSPI press release dated 14 December 2026, read on 14 December 2026 (it was 6.09% for October); the slab
// rates are the new-regime rates for FY 2026-27 already verified for the income tax calculator, with 4% cess.
export default {
  slug: 'what-your-fd-really-earns',
  published: '2026-12-08',
  title: 'What Your FD Really Earns',
  summary: 'A 7% fixed deposit does not earn 7%. Take off tax at your slab and this year’s inflation, and see the real return, as a card to share.',
  description: 'See what your fixed deposit really earns after tax at your income slab and after inflation: the post-tax rate, the real rate, and what ₹1 lakh is worth in today’s money after a year, using the latest CPI print as the default. Download or share the card.',
  intro: 'Banks quote the rate before tax and before inflation. Enter the rate, your slab and the inflation you expect (the default is the latest official CPI reading), and the card shows what is actually left.',
  body: `
<section class="tool">
  <form id="f" style="margin-bottom:16px">
    <div class="grid">
      <label>Deposit (₹)<input type="number" name="amt" value="100000" min="0" step="1000"></label>
      <label>FD rate (% per year)<input type="number" name="r" value="7" min="0" max="20" step="0.05"></label>
      <label>Your income tax slab<select name="slab"><option value="0">Nil (income within the rebate limit)</option><option value="5">5%</option><option value="10">10%</option><option value="15">15%</option><option value="20">20%</option><option value="25">25%</option><option value="30" selected>30%</option></select></label>
      <label>Inflation (% per year) <span class="hint">Default: CPI for November 2026, 6.17%</span><input type="number" name="i" value="6.17" min="0" max="30" step="0.01"></label>
    </div>
  </form>
  <div class="big">
    <div class="stat best"><b id="c-real"></b><span>real return a year, after tax and inflation</span></div>
    <div class="stat"><b id="c-post"></b><span>after tax, before inflation</span></div>
    <div class="stat"><b id="c-left"></b><span id="c-leftlabel">what the deposit plus a year’s interest buys, in today’s money</span></div>
  </div>
  <div class="tbl-wrap"><table><thead><tr><th>One year on the deposit</th><th>Amount</th></tr></thead><tbody id="c-table"></tbody></table></div>
  <img id="c-img" alt="Your FD real return card" style="width:100%;max-width:600px;border:1px solid var(--line);border-radius:12px;margin-top:14px;display:block">
  <canvas id="c-canvas" width="1200" height="630" hidden></canvas>
  <div class="actions"><a class="btn" id="c-download" download="what-your-fd-really-earns.png">Download card</a><button type="button" class="btn secondary" id="c-share">Share</button><button type="button" class="btn secondary" id="c-copy">Copy summary</button></div>
  <p class="note" id="c-note"></p>
  <p class="tiny">Tax is your slab rate plus 4% health and education cess on the interest, which is taxed as income from other sources; TDS at 10% above the bank threshold is only a prepayment of it. Inflation is the all-India CPI for November 2026 (6.17%, provisional, base 2024=100) from the Ministry of Statistics release of 14 December 2026, up from 6.09% in October; change it to the figure you expect. The rate entered is treated as the annual yield. Compare deposits with the <a href="/fd-calculator/">FD calculator</a> and ladder them with the <a href="/fd-laddering-calculator/">FD laddering calculator</a>.</p>
</section>`,
  script: function () {
    const H = window.H;
    const $ = (id) => document.getElementById(id);
    const pct = (x) => (x * 100).toFixed(2) + '%';
    let last = null;
    function draw(r) {
      const c = $('c-canvas'), x = c.getContext('2d'), W = c.width, Hh = c.height, F = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      const bad = r.real < 0;
      x.fillStyle = '#faf8f3'; x.fillRect(0, 0, W, Hh);
      x.fillStyle = bad ? '#9a5b00' : '#0f5132'; x.fillRect(0, 0, W, 14);
      x.fillStyle = '#5d655f'; x.font = '600 28px ' + F; x.fillText('WHAT A ' + pct(r.r).replace('.00%', '%') + ' FIXED DEPOSIT REALLY EARNS', 72, 96);
      x.fillStyle = bad ? '#9a5b00' : '#0f5132'; x.font = '700 170px ' + F; x.fillText(pct(r.real), 64, 270);
      x.fillStyle = '#1b1f1c'; x.font = '700 44px ' + F; x.fillText('a year, after ' + (r.slab ? r.slab + '% tax' : 'no tax') + ' and ' + pct(r.i).replace(/0+%$/, '%').replace(/\.%$/, '%') + ' inflation', 72, 340);
      x.fillStyle = '#1b1f1c'; x.font = '400 34px ' + F;
      const line = H.inr(r.amt) + ' in the bank for a year ' + (bad ? 'buys less at the end: ' : 'is worth ') + H.inr(r.left) + ' in today’s money' + (bad ? ', a loss of ' + H.inr(r.amt - r.left) + ' in purchasing power.' : '.');
      const words = line.split(' '); let row = '', y = 420; for (const w of words) { const t = row ? row + ' ' + w : w; if (x.measureText(t).width > W - 144) { x.fillText(row, 72, y); row = w; y += 44; } else row = t; } if (row) x.fillText(row, 72, y);
      x.fillStyle = '#5d655f'; x.font = '400 28px ' + F; x.fillText('After tax the rate is ' + pct(r.post) + '. Inflation is the November 2026 CPI print.', 72, 530);
      x.fillStyle = '#0f5132'; x.font = '600 32px ' + F; x.fillText('hisaabtools.in/shots', 72, Hh - 44);
      x.fillStyle = '#5d655f'; x.font = '400 26px ' + F; const t = 'Check yours'; x.fillText(t, W - 72 - x.measureText(t).width, Hh - 44);
      return c.toDataURL('image/png');
    }
    H.bind('f', (f) => {
      const amt = H.val(f, 'amt'), r = H.val(f, 'r') / 100, slab = Number(f.elements.slab.value), i = H.val(f, 'i') / 100;
      const taxRate = slab / 100 * 1.04, interest = amt * r, tax = interest * taxRate, post = r * (1 - taxRate), real = (1 + post) / (1 + i) - 1;
      const endNominal = amt + interest - tax, left = endNominal / (1 + i), erosion = endNominal - left;
      last = { amt, r, slab, i, post, real, left, tax, interest, erosion };
      $('c-real').textContent = pct(real); $('c-post').textContent = pct(post); $('c-left').textContent = H.inr(left);
      $('c-table').innerHTML = '<tr><td>Interest at ' + pct(r) + '</td><td>' + H.inr(interest) + '</td></tr>' +
        '<tr><td>Tax at ' + slab + '% plus 4% cess</td><td>-' + H.inr(tax) + '</td></tr>' +
        '<tr><td>Deposit plus interest after tax</td><td>' + H.inr(endNominal) + '</td></tr>' +
        '<tr><td>Lost to ' + pct(i) + ' inflation (what that sum buys)</td><td>-' + H.inr(erosion) + '</td></tr>' +
        '<tr><th>Worth in today’s money</th><th>' + H.inr(left) + '</th></tr>';
      const url = draw(last); $('c-img').src = url; $('c-download').href = url;
      $('c-note').textContent = (real < 0 ? 'At the ' + slab + '% slab this deposit loses purchasing power: the ' + pct(r) + ' becomes ' + pct(post) + ' after tax, below ' + pct(i) + ' inflation. ' : 'This deposit keeps ahead of inflation by ' + pct(real) + ' a year after tax. ') + 'The same deposit in a nil-tax hand would earn ' + pct((1 + r) / (1 + i) - 1) + ' real, and each percentage point of inflation moves the real return by about a point. Inflation prints change monthly; the next CPI release is due mid-December.';
    });
    const text = () => 'My ' + pct(last.r) + ' FD really earns ' + pct(last.real) + ' a year after tax and inflation. Check yours: ' + location.href;
    $('c-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); $('c-copy').textContent = 'Copied'; } catch (e) { $('c-copy').textContent = 'Copy failed'; } });
    $('c-share').addEventListener('click', async () => {
      try {
        const blob = await (await fetch($('c-img').src)).blob(); const file = new File([blob], 'what-your-fd-really-earns.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: text() });
        else if (navigator.share) await navigator.share({ text: text(), url: location.href });
        else { await navigator.clipboard.writeText(text()); $('c-share').textContent = 'Link copied'; }
      } catch (e) { /* user cancelled or sharing unavailable */ }
    });
  },
};
