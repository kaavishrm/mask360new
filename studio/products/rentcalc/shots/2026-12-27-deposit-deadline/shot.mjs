// Weekly shot 7 (the first for Tenant Calc): the date a landlord must return the deposit, from the
// verified deposit rules library, as a shareable card. The arithmetic mirrors the deposit deadline
// calculator: the statute's start event, then its days, business days or month. No external figures.
import depositRules from '../../tools/lib/deposit-rules.mjs';

export default {
  slug: 'your-deposit-deadline',
  published: '2026-12-27',
  title: 'Your Deposit Deadline',
  summary: 'Pick your state and the day you hand back the keys. The card shows the date your landlord must return the deposit, the section it rests on and what a missed date costs, ready to send to a roommate or a landlord.',
  description: 'A shareable 1200 by 630 card with the date a landlord must return a security deposit in any of the 50 states, counted from the move-out or lease-end date the way the statute says, with the section cited and the penalty for missing it.',
  intro: 'Moving out this winter? Every state gives the landlord a fixed time to return the deposit or explain in writing what was kept. Choose the state, enter the dates, and share the card so everyone knows the day.',
  lib: [depositRules],
  body: `
<section class="tool">
  <form id="f" style="margin-bottom:16px">
    <div class="grid">
      <label>State<select name="state" id="state"></select></label>
      <label>Lease or tenancy ended on<input type="date" name="term" value="2026-12-31"></label>
      <label>Keys returned (possession delivered) on<input type="date" name="out" value="2026-12-31"></label>
    </div>
  </form>
  <div class="big">
    <div class="stat best"><b id="c-date"></b><span id="c-datelabel">the day the deposit, or the itemized statement, is due</span></div>
    <div class="stat"><b id="c-start"></b><span>clock starts</span></div>
  </div>
  <p class="note" id="c-note"></p>
  <img id="c-img" alt="Your deposit deadline card" style="width:100%;max-width:600px;border:1px solid var(--line);border-radius:12px;margin-top:14px;display:block">
  <canvas id="c-canvas" width="1200" height="630" hidden></canvas>
  <div class="actions"><a class="btn" id="c-download" download="your-deposit-deadline.png">Download card</a><button type="button" class="btn secondary" id="c-share">Share</button><button type="button" class="btn secondary" id="c-copy">Copy text</button></div>
  <p class="tiny" id="c-source"></p>
</section>`,
  script: function () {
    const H = window.H, RULES = depositRules();
    const $ = (id) => document.getElementById(id);
    const f = $('f');
    f.elements.state.innerHTML = RULES.slice().sort((a, b) => a.name.localeCompare(b.name)).map((r) => '<option value="' + r.code + '">' + r.name + '</option>').join('');
    f.elements.state.value = 'CA';
    const START = { vacate: 'the day you moved out', termination: 'the day the tenancy ended', earlier: 'the earlier of the lease ending and moving out', later: 'the later of the tenancy ending and possession' };
    const addMonth = (d) => { const x = new Date(d.getFullYear(), d.getMonth() + 1, 1); const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(d.getDate(), last)); return x; };
    const addBusiness = (d, n) => { let x = new Date(d.getTime()), left = n; while (left > 0) { x.setDate(x.getDate() + 1); if (x.getDay() !== 0 && x.getDay() !== 6) left--; } return x; };
    const firstSentence = (s) => { const m = s.match(/^[^.]*[.]/); return m ? m[0] : s; };
    let last = null;
    function wrap(x, text, X, Y, maxW, lh, maxLines) {
      const words = text.split(' '); const lines = []; let line = '';
      for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
      if (line) lines.push(line);
      const shown = lines.slice(0, maxLines); if (lines.length > maxLines) shown[maxLines - 1] = shown[maxLines - 1].replace(/\s+\S*$/, '') + ' ...';
      shown.forEach((l, i) => x.fillText(l, X, Y + i * lh));
      return Y + shown.length * lh;
    }
    function draw(c) {
      const cv = $('c-canvas'), x = cv.getContext('2d'), W = cv.width, Hh = cv.height, F = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      x.fillStyle = '#faf8f3'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#0f5132'; x.fillRect(0, 0, W, 14);
      x.fillStyle = '#5d655f'; x.font = '600 28px ' + F; x.fillText(('Security deposit deadline in ' + c.r.name).toUpperCase(), 72, 96);
      x.fillStyle = '#0f5132'; x.font = '700 112px ' + F; x.fillText(c.dateText, 64, 230);
      x.fillStyle = '#1b1f1c'; x.font = '700 40px ' + F; let y = wrap(x, c.spanText, 72, 300, W - 144, 50, 2);
      x.fillStyle = '#5d655f'; x.font = '400 28px ' + F; y = wrap(x, c.r.cite, 72, y + 18, W - 144, 36, 1);
      x.fillStyle = '#1b1f1c'; x.font = '400 30px ' + F; wrap(x, 'If missed: ' + firstSentence(c.r.penalty), 72, y + 30, W - 144, 40, 3);
      x.fillStyle = '#0f5132'; x.font = '600 32px ' + F; x.fillText('tenantcalc.com/shots', 72, Hh - 44);
      x.fillStyle = '#5d655f'; x.font = '400 26px ' + F; const t = 'Check your state'; x.fillText(t, W - 72 - x.measureText(t).width, Hh - 44);
      return cv.toDataURL('image/png');
    }
    const text = () => !last ? '' : last.r.name + ': the landlord must return the deposit or itemize what was kept by ' + last.dateText + ' (' + last.spanText + '; ' + last.r.cite + '). tenantcalc.com/shots';
    H.bind(f, () => {
      const r = RULES.find((x) => x.code === f.elements.state.value);
      const term = H.parse(H.str(f, 'term')), out = H.parse(H.str(f, 'out'));
      if (!term && !out) return;
      const start = r.start === 'vacate' ? (out || term) : r.start === 'termination' ? (term || out) : r.start === 'earlier' ? (!term ? out : !out ? term : (out < term ? out : term)) : (!term ? out : !out ? term : (out > term ? out : term));
      const noDeadline = r.days === null;
      const due = noDeadline ? null : r.days === 'month' ? addMonth(start) : r.business ? addBusiness(start, r.days) : H.addDays(start, r.days);
      const span = noDeadline ? 'No fixed number of days in the statute' : (r.days === 'month' ? 'One month' : r.days + (r.business ? ' business days' : ' days')) + ' from ' + START[r.start];
      const dateText = noDeadline ? 'No fixed deadline' : H.mdy(due);
      last = { r, start, due, dateText, spanText: span };
      $('c-date').textContent = dateText; $('c-start').textContent = H.mdy(start);
      $('c-datelabel').textContent = noDeadline ? r.name + ' sets no number of days; the rule below says what applies' : 'the day the deposit, or the itemized statement, is due in ' + r.name;
      $('c-note').textContent = (r.fwdCondition ? 'In ' + r.name + ' the clock does not start until you give a written forwarding address; the date assumes you gave it by move-out. ' : r.fwdDays ? 'In ' + r.name + ' the deadline is the later of this date and ' + r.fwdDays + ' days after the landlord receives your forwarding address, so give it on the day you leave. ' : '') + r.rule;
      $('c-source').textContent = 'Source: ' + r.cite + ', read in the ' + r.source + ' on ' + r.verified + '. ' + (noDeadline ? '' : 'Counted in calendar days unless the statute says business days; weekends and holidays are not adjusted for. ') + 'The deposit deadline calculator on this site works the same rule with a forwarding address date and the tenant’s own steps.';
      const url = draw(last); $('c-img').src = url; $('c-download').href = url;
    });
    $('c-share').addEventListener('click', async () => {
      try {
        const blob = await (await fetch($('c-img').src)).blob(); const file = new File([blob], 'your-deposit-deadline.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: text() });
        else if (navigator.share) await navigator.share({ text: text(), url: location.href });
        else { await navigator.clipboard.writeText(text()); $('c-share').textContent = 'Link copied'; }
      } catch (e) { /* user cancelled */ }
    });
    $('c-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); $('c-copy').textContent = 'Copied'; } catch (e) { $('c-copy').textContent = 'Select and copy the text above'; } });
  },
};
