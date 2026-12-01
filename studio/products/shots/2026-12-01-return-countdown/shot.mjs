// Weekly shot 3: a countdown to the last date for a belated return for FY 2025-26, with what being late has
// already cost. The fee, interest and dates are the figures verified for the FY 2025-26 calculator in the
// studio reports of 14 to 16 November 2026.
export default {
  slug: 'late-return-countdown-fy-2025-26',
  published: '2026-12-01',
  title: 'How Late Is Your Return? Countdown to 31 December',
  summary: 'Still not filed for FY 2025-26? See the days left, what the delay has cost so far in fee and interest, and what another week adds. Share the card.',
  description: 'A live countdown to 31 December 2026, the last date for a belated income tax return for FY 2025-26, with the Section 234F late fee and Section 234A interest you already owe for the months since 31 July, what filing next week would add, and a card to share.',
  intro: 'The due date was 31 July 2026. The belated-return window closes on 31 December 2026. Enter your income band and any tax still unpaid, and see what the delay has cost so far and what each further month adds.',
  body: `
<section class="tool">
  <form id="f" style="margin-bottom:16px">
    <div class="grid">
      <label>Filing on<input type="date" name="when" value="2026-12-01" min="2026-08-01" max="2027-03-31"></label>
      <label>Total income for FY 2025-26<select name="band"><option value="exempt">Up to ₹4,00,000 (not required to file)</option><option value="low">₹4,00,001 to ₹5,00,000</option><option value="high" selected>Above ₹5,00,000</option></select></label>
      <label>Tax still unpaid after TDS and advance tax (₹) <span class="hint">0 if your employer deducted everything</span><input type="number" name="unpaid" value="0" min="0" step="500"></label>
    </div>
  </form>
  <div class="big">
    <div class="stat best"><b id="c-days"></b><span id="c-dayslabel">days left to file a belated return</span></div>
    <div class="stat"><b id="c-cost"></b><span>late fee and interest owed if you file on this date</span></div>
    <div class="stat"><b id="c-months"></b><span>months late under Section 234A</span></div>
  </div>
  <div class="tbl-wrap"><table><thead><tr><th>If you file</th><th>Months late</th><th>Fee u/s 234F</th><th>Interest u/s 234A</th><th>Total</th></tr></thead><tbody id="c-table"></tbody></table></div>
  <img id="c-img" alt="Your late return card" style="width:100%;max-width:600px;border:1px solid var(--line);border-radius:12px;margin-top:14px;display:block">
  <canvas id="c-canvas" width="1200" height="630" hidden></canvas>
  <div class="actions"><a class="btn" id="c-download" download="late-return-countdown.png">Download card</a><button type="button" class="btn secondary" id="c-share">Share</button><button type="button" class="btn secondary" id="c-copy">Copy summary</button></div>
  <p class="note" id="c-note"></p>
  <p class="tiny">Fee: ₹5,000, or ₹1,000 if total income is ₹5 lakh or less; nil if you were not required to file. Interest: 1% a month, part months counted whole, on tax unpaid after TDS and advance tax, from 1 August 2026 to the filing date. A belated return goes in under the new regime. Work out the tax itself with the <a href="/income-tax-calculator-fy-2025-26/">FY 2025-26 calculator</a>. Interest under 234B and 234C is separate.</p>
</section>`,
  script: function () {
    const H = window.H;
    const $ = (id) => document.getElementById(id);
    const DUE = new Date(2026, 6, 31), LAST = new Date(2026, 11, 31);
    const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
    const mdy = (d) => d.getDate() + ' ' + H.monthName(d.getMonth()) + ' ' + d.getFullYear();
    // Months late for 234A: from the day after the due date, any part of a month counts as a month.
    function monthsLate(filed) { if (!(filed > DUE)) return 0; let n = 0; let s = new Date(DUE.getTime() + 86400000); while (s <= filed) { n++; s = new Date(s.getFullYear(), s.getMonth() + 1, s.getDate()); } return n; }
    function cost(filed, band, unpaid) { const late = filed > DUE; const fee = late ? (band === 'exempt' ? 0 : band === 'low' ? 1000 : 5000) : 0; const m = late ? monthsLate(filed) : 0; const interest = Math.round(unpaid * 0.01 * m); return { fee, m, interest, total: fee + interest }; }
    let last = null;
    function draw(r) {
      const c = $('c-canvas'), x = c.getContext('2d'), W = c.width, Hh = c.height, F = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      x.fillStyle = '#faf8f3'; x.fillRect(0, 0, W, Hh);
      x.fillStyle = r.daysLeft >= 0 ? '#9a5b00' : '#0f5132'; x.fillRect(0, 0, W, 14);
      x.fillStyle = '#5d655f'; x.font = '600 28px ' + F; x.fillText('INCOME TAX RETURN FOR FY 2025-26', 72, 96);
      x.fillStyle = r.daysLeft >= 0 ? '#9a5b00' : '#0f5132'; x.font = '700 170px ' + F; x.fillText(r.daysLeft >= 0 ? String(r.daysLeft) : 'Closed', 64, 270);
      x.fillStyle = '#1b1f1c'; x.font = '700 48px ' + F; x.fillText(r.daysLeft >= 0 ? 'days left to file a belated return' : 'The belated return window closed on 31 December', 72, 340);
      x.fillStyle = '#1b1f1c'; x.font = '400 34px ' + F;
      const line = r.daysLeft >= 0 ? 'Filing on ' + mdy(r.filed) + ' already costs ' + H.inr(r.total) + ' in late fee and interest.' : 'Only an updated return with additional tax remains.';
      const words = line.split(' '); let row = '', y = 420; for (const w of words) { const t = row ? row + ' ' + w : w; if (x.measureText(t).width > W - 144) { x.fillText(row, 72, y); row = w; y += 44; } else row = t; } if (row) x.fillText(row, 72, y);
      x.fillStyle = '#5d655f'; x.font = '400 28px ' + F; x.fillText(r.daysLeft >= 0 ? (r.perMonth ? 'Every month of delay adds ' + H.inr(r.perMonth) + ' more. ' : 'The fee is the same on any day up to 31 December. ') + 'Due date was 31 July 2026.' : 'Due date was 31 July 2026; belated returns closed 31 December 2026.', 72, 520);
      x.fillStyle = '#0f5132'; x.font = '600 32px ' + F; x.fillText('hisaabtools.in/shots', 72, Hh - 44);
      x.fillStyle = '#5d655f'; x.font = '400 26px ' + F; const t = 'Check yours'; x.fillText(t, W - 72 - x.measureText(t).width, Hh - 44);
      return c.toDataURL('image/png');
    }
    H.bind('f', (f) => {
      const filed = parse(H.str(f, 'when') || '2026-12-01'), band = H.str(f, 'band'), unpaid = H.val(f, 'unpaid');
      const r = cost(filed, band, unpaid);
      const daysLeft = Math.round((LAST - filed) / 86400000);
      const next = new Date(filed.getFullYear(), filed.getMonth() + 1, Math.min(filed.getDate(), 28)); const rn = cost(next, band, unpaid);
      const perMonth = Math.max(0, rn.total - r.total);
      last = { filed, daysLeft, total: r.total, perMonth, m: r.m };
      $('c-days').textContent = daysLeft >= 0 ? String(daysLeft) : 'Closed';
      $('c-dayslabel').textContent = daysLeft >= 0 ? 'days left to file a belated return (last date 31 December 2026)' : 'the belated return window closed on 31 December 2026';
      $('c-cost').textContent = H.inr(r.total);
      $('c-months').textContent = String(r.m);
      const rows = [];
      const dates = [filed, new Date(filed.getFullYear(), filed.getMonth(), filed.getDate() + 7), new Date(filed.getFullYear(), filed.getMonth() + 1, Math.min(filed.getDate(), 28)), LAST].filter((d, i, a) => d <= LAST && a.findIndex((e) => e.getTime() === d.getTime()) === i);
      for (const d of dates) { const k = cost(d, band, unpaid); rows.push('<tr><td>' + mdy(d) + (d.getTime() === LAST.getTime() ? ' (last date)' : d.getTime() === filed.getTime() ? ' (chosen)' : '') + '</td><td>' + k.m + '</td><td>' + H.inr(k.fee) + '</td><td>' + H.inr(k.interest) + '</td><td><strong>' + H.inr(k.total) + '</strong></td></tr>'); }
      $('c-table').innerHTML = rows.join('');
      const url = draw(last); $('c-img').src = url; $('c-download').href = url;
      $('c-note').textContent = daysLeft < 0 ? 'After 31 December 2026 a belated return cannot be filed. The remaining route is an updated return, which carries additional tax on top of the tax, fee and interest, and cannot claim a refund or a loss.' :
        (band === 'exempt' ? 'Within the basic exemption limit you are not required to file, so no fee applies; the interest applies only if tax is unpaid. ' : '') + 'You are ' + r.m + ' month' + (r.m === 1 ? '' : 's') + ' late as of ' + mdy(filed) + ': the fee is ' + H.inr(r.fee) + ' and the interest ' + H.inr(r.interest) + (unpaid ? ' on ' + H.inr(unpaid) + ' unpaid' : ' because nothing is unpaid') + '. ' + (perMonth ? 'Waiting into next month adds ' + H.inr(perMonth) + '. ' : '') + 'Filing in December costs the same as filing today; filing in January is not possible as a belated return.';
    });
    const text = () => (last.daysLeft >= 0 ? last.daysLeft + ' days left to file my belated return for FY 2025-26, and being late already costs ' + H.inr(last.total) + '. ' : 'The belated return window for FY 2025-26 has closed. ') + 'Check yours: ' + location.href;
    $('c-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); $('c-copy').textContent = 'Copied'; } catch (e) { $('c-copy').textContent = 'Copy failed'; } });
    $('c-share').addEventListener('click', async () => {
      try {
        const blob = await (await fetch($('c-img').src)).blob(); const file = new File([blob], 'late-return-countdown.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: text() });
        else if (navigator.share) await navigator.share({ text: text(), url: location.href });
        else { await navigator.clipboard.writeText(text()); $('c-share').textContent = 'Link copied'; }
      } catch (e) { /* user cancelled or sharing unavailable */ }
    });
  },
};
