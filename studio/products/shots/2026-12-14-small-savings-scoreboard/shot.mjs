// Weekly shot 5: ₹1 lakh for five years in each government small savings option against a bank FD,
// ranked before and after tax, as a shareable card. Rates are the ones verified for tools 46 to 51
// on 12 and 13 December 2026 (NSC 7.7%, SCSS 8.2%, five-year time deposit 7.5%, MIS 7.4%, KVP 7.5% doubling
// in 115 months) from the National Savings Institute tables and the Finance Ministry memorandum of
// 30 September 2026; the tax is the slab rate plus 4% cess, as in the FD shot.
export default {
  slug: 'one-lakh-five-years-scoreboard',
  published: '2026-12-14',
  title: 'Small Savings Scoreboard: ₹1 Lakh for Five Years',
  summary: 'NSC, SCSS, post office time deposit, MIS or a bank FD: put the same money in each for five years and see the ranking before and after tax, as a card to share.',
  description: 'Rank what ₹1 lakh becomes after five years in NSC at 7.7%, the Senior Citizens’ Savings Scheme at 8.2%, a five-year post office time deposit at 7.5%, the Monthly Income Scheme at 7.4% and a bank FD at your rate, before and after tax at your slab, with a shareable 1200 by 630 card. Rates for October to December 2026.',
  intro: 'Every post office counter offers five ways to park a lump sum, each with a different rate and a different way of paying interest. Enter the amount, your slab and the bank rate you are being offered, and the scoreboard ranks them over five years.',
  body: `
<section class="tool">
  <form id="f" style="margin-bottom:16px">
    <div class="grid">
      <label>Amount (₹)<input type="number" name="amt" value="100000" min="1000" step="1000"></label>
      <label>Bank FD rate for 5 years (% per year) <span class="hint">Quarterly compounding, cumulative</span><input type="number" name="fd" value="7" min="0" max="20" step="0.05"></label>
      <label>Your income tax slab<select name="slab"><option value="0">Nil (income within the rebate limit)</option><option value="5">5%</option><option value="10">10%</option><option value="15">15%</option><option value="20">20%</option><option value="30" selected>30%</option></select></label>
    </div>
    <div class="options" style="display:block"><label class="chk"><input type="checkbox" name="senior"> I am 60 or older (adds the Senior Citizens’ Savings Scheme)</label></div>
  </form>
  <div class="big">
    <div class="stat best"><b id="c-top"></b><span id="c-toplabel">best after tax over five years</span></div>
    <div class="stat"><b id="c-topval"></b><span>what the amount becomes there, after tax</span></div>
    <div class="stat"><b id="c-gap"></b><span id="c-gaplabel">more than the lowest option, after tax</span></div>
  </div>
  <div class="tbl-wrap"><table><thead><tr><th>Rank</th><th>Option</th><th>Rate and how it pays</th><th>After 5 years</th><th>After tax</th></tr></thead><tbody id="c-table"></tbody></table></div>
  <img id="c-img" alt="Small savings scoreboard card" style="width:100%;max-width:600px;border:1px solid var(--line);border-radius:12px;margin-top:14px;display:block">
  <canvas id="c-canvas" width="1200" height="630" hidden></canvas>
  <div class="actions"><a class="btn" id="c-download" download="one-lakh-five-years-scoreboard.png">Download card</a><button type="button" class="btn secondary" id="c-share">Share</button><button type="button" class="btn secondary" id="c-copy">Copy text</button></div>
  <p class="note" id="c-note"></p>
  <p class="tiny">Five-year figures: NSC compounds 7.7% yearly and pays at maturity; the five-year time deposit compounds 7.5% quarterly but pays the interest out each year, so it is not reinvested; SCSS pays 8.2% every quarter and MIS 7.4% every month, also not reinvested; the bank FD is taken as cumulative with quarterly compounding at the rate you enter. Interest on all five is taxable at your slab plus 4% cess; NSC’s first four years of interest and the five-year deposit also qualify under section 80C in the old regime, which this card ignores. MIS is capped at ₹9 lakh in a single account and SCSS at ₹30 lakh, so larger amounts are computed on the cap. Kisan Vikas Patra is left out because it runs 115 months, not five years. Rates are those in force for 1 October to 31 December 2026 per the Finance Ministry memorandum of 30 September 2026 and the National Savings Institute tables read on 12 and 13 December 2026. Bank rates vary; enter yours.</p>
</section>`,
  script: function () {
    const H = window.H;
    const $ = (id) => document.getElementById(id);
    let last = null;
    function compute(amt, fdRate, slab, senior) {
      const t = slab / 100 * 1.04;
      const rows = [
        { key: 'NSC', name: 'National Savings Certificate', how: '7.7%, compounded yearly, paid at maturity', interest: Math.round(amt * Math.pow(1.077, 5)) - amt, base: amt },
        { key: 'Bank FD', name: 'Bank fixed deposit', how: (+(fdRate * 100).toFixed(2)) + '%, compounded quarterly, cumulative', interest: amt * (Math.pow(1 + fdRate / 4, 20) - 1), base: amt },
        { key: 'PO time deposit', name: 'Post office 5-year time deposit', how: '7.5%, compounded quarterly, paid out yearly', interest: Math.round(amt * (Math.pow(1 + 0.075 / 4, 4) - 1)) * 5, base: amt },
        { key: 'MIS', name: 'Post office Monthly Income Scheme', how: '7.4%, paid out monthly' + (amt > 900000 ? ' (on the ₹9 lakh cap)' : ''), interest: Math.round(Math.min(amt, 900000) * 0.074 / 12) * 60, base: Math.min(amt, 900000) },
      ];
      if (senior) rows.splice(1, 0, { key: 'SCSS', name: 'Senior Citizens’ Savings Scheme', how: '8.2%, paid out quarterly' + (amt > 3000000 ? ' (on the ₹30 lakh cap)' : ''), interest: Math.round(Math.min(amt, 3000000) * 0.082 / 4) * 20, base: Math.min(amt, 3000000) });
      for (const r of rows) { r.pre = r.base + r.interest; r.post = r.base + r.interest * (1 - t); }
      rows.sort((a, b) => b.post - a.post);
      return rows;
    }
    function draw(rows, amt, slab) {
      const c = $('c-canvas'), x = c.getContext('2d'), W = c.width, Hh = c.height, F = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      x.fillStyle = '#faf8f3'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#0f5132'; x.fillRect(0, 0, W, 14);
      x.fillStyle = '#5d655f'; x.font = '600 28px ' + F; x.fillText((H.inr(amt) + ' FOR FIVE YEARS, RANKED AFTER ' + (slab ? slab + '% TAX' : 'NIL TAX')).toUpperCase(), 72, 84);
      const max = rows[0].post, top = 120, rowH = Math.min(84, Math.floor(400 / rows.length));
      rows.forEach((r, i) => {
        const y = top + i * rowH;
        x.fillStyle = i === 0 ? '#0f5132' : '#cfe3d6'; x.fillRect(72, y, Math.round((W - 144) * (r.post / max)), rowH - 18);
        x.fillStyle = i === 0 ? '#ffffff' : '#1b1f1c'; x.font = '700 ' + Math.min(34, rowH - 44) + 'px ' + F; x.fillText((i + 1) + '. ' + r.key, 92, y + rowH / 2 + 2);
        const v = H.inr(r.post); x.font = '700 ' + Math.min(34, rowH - 44) + 'px ' + F; x.fillText(v, W - 92 - x.measureText(v).width, y + rowH / 2 + 2);
      });
      x.fillStyle = '#5d655f'; x.font = '400 26px ' + F; x.fillText('Before tax: ' + rows.map((r) => r.key + ' ' + H.inr(r.pre)).join(' · '), 72, Hh - 92);
      x.fillStyle = '#0f5132'; x.font = '600 32px ' + F; x.fillText('hisaabtools.in/shots', 72, Hh - 44);
      x.fillStyle = '#5d655f'; x.font = '400 26px ' + F; const t = 'Rates for Oct to Dec 2026'; x.fillText(t, W - 72 - x.measureText(t).width, Hh - 44);
      return c.toDataURL('image/png');
    }
    H.bind('f', (f) => {
      const amt = H.val(f, 'amt'), fdRate = H.val(f, 'fd') / 100, slab = Number(f.elements.slab.value), senior = f.elements.senior.checked;
      const rows = compute(amt, fdRate, slab, senior); last = { rows, amt, slab };
      $('c-top').textContent = rows[0].key; $('c-topval').textContent = H.inr(rows[0].post); $('c-gap').textContent = H.inr(rows[0].post - rows[rows.length - 1].post);
      $('c-gaplabel').textContent = 'more than ' + rows[rows.length - 1].key + ', the lowest, after tax';
      $('c-table').innerHTML = rows.map((r, i) => '<tr' + (i === 0 ? ' class="hl"' : '') + '><td>' + (i + 1) + '</td><td>' + r.name + '</td><td>' + r.how + '</td><td>' + H.inr(r.pre) + '</td><td>' + H.inr(r.post) + '</td></tr>').join('');
      const url = draw(rows, amt, slab); $('c-img').src = url; $('c-download').href = url;
      $('c-note').textContent = (slab ? 'At the ' + slab + '% slab the ranking is after tax at ' + slab + '% plus cess on the interest. ' : 'With no tax to pay the ranking is simply by rate and compounding. ') + 'NSC leads among the post office options because it compounds the whole way; the time deposit, SCSS and MIS pay their interest out, so the figures assume you spend it. Kisan Vikas Patra is not in the race: it doubles ' + H.inr(amt) + ' to ' + H.inr(2 * amt) + ' in 115 months, nine years and seven months.';
    });
    const text = () => H.inr(last.amt) + ' for five years, after tax: ' + last.rows.map((r, i) => (i + 1) + '. ' + r.key + ' ' + H.inr(r.post)).join(', ') + '. Rank yours: ' + location.href;
    $('c-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); $('c-copy').textContent = 'Copied'; } catch (e) { $('c-copy').textContent = 'Copy failed'; } });
    $('c-share').addEventListener('click', async () => {
      try {
        const blob = await (await fetch($('c-img').src)).blob(); const file = new File([blob], 'one-lakh-five-years-scoreboard.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: text() });
        else if (navigator.share) await navigator.share({ text: text(), url: location.href });
        else { await navigator.clipboard.writeText(text()); $('c-share').textContent = 'Link copied'; }
      } catch (e) { /* user cancelled or sharing unavailable */ }
    });
  },
};
