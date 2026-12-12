export default {
  slug: 'gst-late-fee-and-interest-calculator',
  title: 'GST Late Fee and Interest Calculator',
  h1: 'GST Late Fee and Interest Calculator: GSTR-3B, GSTR-1 and GSTR-9 late fees with the turnover caps, and 18% interest on tax paid late',
  summary: 'Pick the return, the due date and the filing date. See the late fee per day, the cap for your turnover, and the interest on tax paid late from the cash ledger.',
  description: 'Free GST late fee and interest calculator for India. For GSTR-3B, GSTR-1 and GSTR-9, enter the due date and the actual filing date and see the late fee under section 47 as reduced by notifications 76/2018, 4/2018, 19/2021, 20/2021 and 07/2023, with the cap for your aggregate turnover and the CGST and SGST split, plus interest under section 50 at 18 percent a year on tax paid late through the cash ledger.',
  category: 'tax',
  related: ['gst-calculator', 'gst-invoice-generator', 'bill-of-supply-generator'],
  intro: 'Late fee and interest are two different charges. The late fee is a fixed amount per day for filing the return late, capped by your turnover, and it applies even to a nil return. Interest is 18 percent a year on the tax you paid late through the cash ledger. Enter the dates and the calculator works out both, with the notification each figure comes from.',
  tool: `
<form id="f">
  <div class="grid">
    <label>Return<select name="ret"><option value="3b">GSTR-3B (monthly or quarterly)</option><option value="1">GSTR-1 or IFF</option><option value="9">GSTR-9 annual return</option></select></label>
    <label>Due date<input type="date" name="due" value="2026-11-20"></label>
    <label>Filed on (or today, if not yet filed)<input type="date" name="filed" value="2026-12-07"></label>
    <label id="l-band">Aggregate turnover in the previous financial year<select name="band"><option value="a">Up to ₹1.5 crore</option><option value="b">₹1.5 crore to ₹5 crore</option><option value="c">Above ₹5 crore</option></select></label>
    <label id="l-to" style="display:none">Turnover in the State or Union territory for the year (₹)<input type="number" name="to" value="30000000" min="0" step="100000"></label>
    <label id="l-band9" style="display:none">Aggregate turnover for the year<select name="band9"><option value="a">Up to ₹5 crore</option><option value="b">₹5 crore to ₹20 crore</option><option value="c">Above ₹20 crore</option></select></label>
    <label class="chk" id="l-nil"><input type="checkbox" name="nil"> Nil return (no tax payable, or no outward supplies)</label>
  </div>
  <fieldset><legend>Interest on tax paid late</legend><div class="grid">
    <label>Tax paid late through the cash ledger (₹) <span class="hint">Net of input tax credit; leave 0 if none</span><input type="number" name="tax" value="50000" min="0" step="100"></label>
    <label>Paid on<input type="date" name="paid" value="2026-12-07"></label>
  </div></fieldset>
  <div class="result" id="out"></div>
</form>`,
  script: function () {
    const H = window.H;
    const parse = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
    const days = (a, b) => Math.round((b - a) / 86400000);
    H.bind('f', (f) => {
      const ret = f.elements.ret.value, due = parse(H.str(f, 'due')), filed = parse(H.str(f, 'filed')) || parse(H.today()), nil = f.elements.nil.checked, band = f.elements.band.value, band9 = f.elements.band9.value, to = H.val(f, 'to');
      const tax = H.val(f, 'tax'), paid = parse(H.str(f, 'paid')) || parse(H.today());
      document.getElementById('l-band').style.display = ret === '9' ? 'none' : '';
      document.getElementById('l-to').style.display = ret === '9' ? '' : 'none';
      document.getElementById('l-band9').style.display = ret === '9' ? '' : 'none';
      document.getElementById('l-nil').style.display = ret === '9' ? 'none' : '';
      const out = document.getElementById('out');
      if (!due) { out.innerHTML = '<p class="note">Enter the due date.</p>'; return; }
      const late = Math.max(0, days(due, filed));
      let perDay, cap, capLabel, cite;
      if (ret === '9') {
        perDay = band9 === 'a' ? 50 : band9 === 'b' ? 100 : 200;
        cap = band9 === 'c' ? to * 0.005 : to * 0.0004;
        capLabel = (band9 === 'c' ? '0.5% of turnover in the State (0.25% each for CGST and SGST), section 47(2)' : '0.04% of turnover in the State (0.02% each), notification 07/2023') + (to ? '' : ': enter the turnover');
        cite = 'Section 47(2) of the CGST Act (₹100 a day each for CGST and SGST, capped at 0.25% of turnover in the State each) as reduced for financial years 2022-23 onward by Notification 07/2023-Central Tax dated 31 March 2023 (₹25 a day each up to ₹5 crore turnover, ₹50 a day each from ₹5 crore to ₹20 crore, both capped at 0.02% of turnover each)';
      } else {
        perDay = nil ? 20 : 50;
        cap = nil ? 500 : band === 'a' ? 2000 : band === 'b' ? 5000 : 10000;
        capLabel = nil ? '₹500 for a nil return (₹250 each), notification ' + (ret === '1' ? '20/2021' : '19/2021') : band === 'a' ? '₹2,000 (₹1,000 each) for turnover up to ₹1.5 crore, notification ' + (ret === '1' ? '20/2021' : '19/2021') : band === 'b' ? '₹5,000 (₹2,500 each) for turnover of ₹1.5 crore to ₹5 crore, notification ' + (ret === '1' ? '20/2021' : '19/2021') : '₹10,000 (₹5,000 each), the statutory maximum in section 47(1)';
        cite = (ret === '1' ? 'Notification 4/2018-Central Tax dated 23 January 2018 (₹25 a day each for CGST and SGST, ₹10 each for nil outward supplies) and Notification 20/2021-Central Tax dated 1 June 2021 (caps for tax periods from June 2021)' : 'Notification 76/2018-Central Tax dated 31 December 2018 (₹25 a day each for CGST and SGST, ₹10 each where the central tax payable is nil) and Notification 19/2021-Central Tax dated 1 June 2021 (caps for tax periods from June 2021)') + ', under section 47(1) of the CGST Act, which sets ₹100 a day up to ₹5,000 each before the reductions';
      }
      const raw = late * perDay, fee = ret === '9' && !to ? raw : Math.min(raw, cap);
      const intDays = tax > 0 ? Math.max(0, days(due, paid)) : 0, interest = tax * 0.18 * intDays / 365;
      out.innerHTML = '<div class="big"><div class="stat best"><b>' + H.inr(fee) + '</b><span>Late fee for filing ' + late + ' day' + (late === 1 ? '' : 's') + ' late (CGST ' + H.inr(fee / 2) + ' + SGST ' + H.inr(fee / 2) + ')</span></div>' +
        '<div class="stat" id="int"><b>' + H.inr(interest) + '</b><span>Interest at 18% a year on ' + H.inr(tax) + ' paid ' + intDays + ' day' + (intDays === 1 ? '' : 's') + ' late</span></div>' +
        '<div class="stat" id="perday"><b>' + H.inr(perDay) + ' a day</b><span>' + (perDay / 2 > 0 ? H.inr(perDay / 2) + ' each for CGST and SGST' : '') + '</span></div>' +
        '<div class="stat" id="total"><b>' + H.inr(fee + interest) + '</b><span>Late fee plus interest</span></div></div>' +
        '<p class="note" id="verdict">' + (late === 0 ? 'Filed on time: no late fee.' : raw > cap && (ret !== '9' || to) ? 'The fee at ' + H.inr(perDay) + ' a day would be ' + H.inr(raw) + ', capped at ' + capLabel + '.' : 'Below the cap of ' + capLabel + '.') + (tax > 0 ? ' Interest runs from the day after the due date to the day of payment on the portion paid through the electronic cash ledger, so tax settled from input tax credit carries none.' : '') + '</p>' +
        '<p class="tiny">Source: ' + cite + '; section 50(1) of the CGST Act with the 18% rate fixed by Notification 13/2017-Central Tax dated 28 June 2017 (24% under section 50(3) for input tax credit wrongly availed and utilised). Read on 7 December 2026 in the notification PDFs on the GST Council site (76/2018, 19/2021, 20/2021) and the taxcode.in reproductions of the Act and of notifications 4/2018, 13/2017 and 07/2023. Late fee is paid in cash with the return, and interest is self-assessed in GSTR-3B; the portal’s own computation prevails.</p>';
    });
  },
  explainer: `
<h2>Two charges, two rules</h2>
<p>Filing a GST return late costs a late fee, and paying the tax late costs interest; they are charged separately and often both apply. The late fee is in section 47 of the CGST Act: one hundred rupees for every day of delay, capped at five thousand rupees, with the State law charging the same again, so two hundred a day and ten thousand in all. The Government has used its power under section 128 to waive most of that for ordinary returns. For GSTR-3B the fee has been twenty-five rupees a day each for CGST and SGST since July 2017 under notification 76/2018, and ten rupees each where no central tax is payable; GSTR-1 has the same figures under notification 4/2018. From the June 2021 tax period, notifications 19/2021 and 20/2021 cap the total at five hundred rupees for a nil return, two thousand for a taxpayer with aggregate turnover up to one and a half crore in the previous year, and five thousand between one and a half and five crore; above five crore the statutory cap of ten thousand stands.</p>
<span class="formula">Late fee = min(days late × per-day rate, cap for your turnover); interest = tax paid late through the cash ledger × 18% × days late ÷ 365</span>
<h3>The annual return</h3>
<p>GSTR-9 has its own rule in section 47(2): one hundred rupees a day each for CGST and SGST, capped at a quarter of one percent of turnover in the State each. Notification 07/2023 reduced it for financial years 2022-23 onward to twenty-five rupees a day each for turnover up to five crore and fifty rupees a day each from five to twenty crore, both capped at 0.02 percent of turnover in the State each; above twenty crore the statutory figures apply. The calculator asks for the turnover in the State because the cap is a percentage of it.</p>
<h3>Interest</h3>
<p>Section 50 charges interest on tax paid after the due date at the rate notified, which notification 13/2017 fixed at eighteen percent a year, from the day after the due date until payment. Since the Finance Act 2021 the interest runs only on the part of the tax paid by debiting the electronic cash ledger, not on the part settled from input tax credit, so enter the net cash liability. Input tax credit wrongly availed and utilised carries twenty-four percent under section 50(3). Interest is self-assessed and paid in GSTR-3B; the portal computes it from the ledgers, and its figure prevails.</p>
<h3>How the days are counted</h3>
<p>The late fee counts every day from the day after the due date to the day of filing. A return filed on its due date carries none. The due date itself depends on the return and the taxpayer’s category, and the Government extends due dates from time to time by notification, so take the date from the portal for the period in question. Where a due date is extended, the fee and interest run from the extended date.</p>
<h3>What this does not do</h3>
<p>It does not cover GSTR-4, GSTR-5, GSTR-7, GSTR-8 or GSTR-10, composition dealers, the periodic amnesty schemes that have waived old late fees, or penalties under sections 73, 74 and 122, which are separate from late fee and interest. It uses the central tax figures with the State figures assumed equal, which is the position in every State and Union territory with its own SGST or UTGST Act.</p>`,
  faq: [
    { q: 'Do I pay a late fee on a nil return?', a: '<p>Yes. A nil GSTR-3B or GSTR-1 filed late costs ten rupees a day each for CGST and SGST, capped at two hundred and fifty rupees each, five hundred in all, under notifications 19/2021 and 20/2021.</p>' },
    { q: 'Is interest charged on the whole tax or only the cash part?', a: '<p>Only on the part paid through the electronic cash ledger, under the proviso to section 50(1) as substituted by the Finance Act 2021. Tax settled from input tax credit carries no interest, unless the credit itself was wrongly availed, which carries twenty-four percent.</p>' },
    { q: 'Can the late fee be waived?', a: '<p>Only by a notification under section 128, which the Government has issued for specific periods as amnesty schemes. Outside such a scheme the portal collects the fee automatically with the next return and there is no application for waiver.</p>' },
    { q: 'Which turnover decides the cap?', a: '<p>Aggregate turnover in the previous financial year for GSTR-3B and GSTR-1; for GSTR-9, the aggregate turnover of the year being filed decides the per-day rate and the turnover in the State sets the percentage cap.</p>' },
  ],
};
