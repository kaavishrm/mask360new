// Serves public/ on a local port and exercises every tool page with Playwright.
import http from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const shots = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'shots');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  try { await stat(file); res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); res.end(await readFile(file)); }
  catch { res.writeHead(404); res.end('nf'); }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;
await mkdir(shots, { recursive: true });

const checks = [
  ['/', async (p) => { const n = await p.locator('.card').count(); if (n < 58) throw new Error('home cards ' + n); }],
  ['/income-tax-calculator/', async (p) => { const t = await p.locator('#out .stat b').first().innerText(); if (!t.startsWith('₹')) throw new Error(t); const rows = await p.locator('#out table tr').count(); if (rows < 8) throw new Error('rows ' + rows); return t; }],
  ['/gst-calculator/', async (p) => { await p.fill('input[name=amt]', '11800'); await p.click('label[for=m2]'); const t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹11,800.00') throw new Error(t); const base = await p.locator('#out .stat b').first().innerText(); if (base !== '₹10,000.00') throw new Error(base); return base + ' / ' + t; }],
  ['/emi-calculator/', async (p) => { const t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹26,035') throw new Error(t); return t; }],
  ['/sip-calculator/', async (p) => { const t = await p.locator('#out .stat.best b').innerText(); if (!/^₹5\d,\d\d,\d\d\d$/.test(t)) throw new Error(t); return t; }],
  ['/fd-calculator/', async (p) => { const t = await p.locator('#out .stat.best b').innerText(); if (!/^₹6,1\d,\d\d\d$/.test(t)) throw new Error(t); return t; }],
  ['/ppf-calculator/', async (p) => { const t = await p.locator('#out .stat.best b').innerText(); if (!/^₹40,\d\d,\d\d\d$/.test(t)) throw new Error(t); return t; }],
  ['/gratuity-calculator/', async (p) => { const t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹2,42,308') throw new Error(t); return t; }],
  ['/hra-calculator/', async (p) => { const t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹1,56,000') throw new Error(t); return t; }],
  ['/rent-receipt-generator/', async (p) => { await p.fill('input[name=tenant]', 'Rahul Sharma'); await p.fill('input[name=landlord]', 'Sunita Verma'); await p.click('#go'); const n = await p.locator('.receipt').count(); if (n !== 12) throw new Error('receipts ' + n); const w = await p.locator('.receipt').first().innerText(); if (!w.includes('Eighteen Thousand')) throw new Error(w.slice(0, 200)); return n + ' receipts'; }],
  ['/salary-slip-generator/', async (p) => { const w = await p.locator('#sheet').innerText(); if (!w.includes('₹66,800.00')) throw new Error(w.slice(0, 300)); return 'net 66,800'; }],
  ['/gst-invoice-generator/', async (p) => { let w = await p.locator('#sheet').innerText(); if (!w.includes('₹29,500.00') || !w.includes('CGST')) throw new Error(w.slice(0, 300)); await p.selectOption('#pos', '07'); w = await p.locator('#sheet').innerText(); if (!w.includes('IGST') || !w.includes('₹4,500.00')) throw new Error(w.slice(0, 300)); return 'intra + inter ok'; }],
  ['/in-hand-salary-calculator/', async (p) => { let t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹90,200') throw new Error('MH full ' + t); await p.selectOption('select[name=state]', 'NONE'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹90,400') throw new Error('no PT ' + t); await p.selectOption('select[name=pf]', 'cap'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹94,000') throw new Error('cap ' + t); await p.fill('input[name=ctc]', '2400000'); await p.selectOption('select[name=pf]', 'full'); await p.selectOption('select[name=state]', 'KA'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹1,58,721') throw new Error('24L KA ' + t); await p.fill('input[name=ctc]', '1200000'); const pt = async (st) => { await p.selectOption('select[name=state]', st); return p.locator('#out .stat.best b').innerText(); }; if (await pt('WB') !== '₹90,230') throw new Error('WB'); if (await pt('TN') !== '₹90,192') throw new Error('TN'); if (await pt('KL') !== '₹90,192') throw new Error('KL'); await p.fill('input[name=ctc]', '300000'); if (await pt('MH') !== '₹22,400') throw new Error('MH 3L'); await p.check('input[name=woman]'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹22,600') throw new Error('MH woman ' + t); await p.fill('input[name=ctc]', '1200000'); await p.uncheck('input[name=woman]'); await p.selectOption('select[name=regime]', 'old'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹81,492') throw new Error('old regime ' + t); await p.selectOption('select[name=age]', '1'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹81,708') throw new Error('old regime senior ' + t); return 'MH 90,200 / none 90,400 / cap 94,000 / 24L 1,58,721 / WB 90,230 / TN,KL 90,192 / MH 3L 22,400, woman 22,600 / old 81,492, senior 81,708'; }],
  ['/tds-on-salary-calculator/', async (p) => { let t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹8,125') throw new Error('base ' + t); await p.fill('input[name=done]', '20000'); await p.fill('input[name=months]', '10'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹7,750') throw new Error('mid-year ' + t); await p.selectOption('select[name=regime]', 'old'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹18,982') throw new Error('old ' + t); return 'new 8,125 / mid-year 7,750 / old 18,982'; }],
  ['/income-tax-calculator-fy-2025-26/', async (p) => { const late = () => p.locator('#late b').innerText(); let t = await late(); if (t !== '₹5,000') throw new Error('default ' + t); await p.fill('input[name=salary]', '1500000'); t = await late(); if (t !== '₹8,900') throw new Error('15L 4 months ' + t); const b = await p.locator('#out .stat.best b').innerText(); if (b !== '₹97,500') throw new Error('best ' + b); await p.fill('input[name=filed]', '2026-12-01'); t = await late(); if (t !== '₹9,875') throw new Error('5 months ' + t); await p.fill('input[name=paid]', '97500'); t = await late(); if (t !== '₹5,000') throw new Error('paid ' + t); await p.fill('input[name=filed]', '2026-07-15'); t = await late(); if (t !== '₹0') throw new Error('on time ' + t); const old = await p.locator('#out .stat').nth(1).innerText(); if (old.includes('not available')) throw new Error('old regime should be open on time'); return 'fee 5,000 / 4 months 8,900 / 5 months 9,875 / paid 5,000 / on time 0'; }],
  ['/capital-gains-calculator-shares/', async (p) => { const tax = () => p.locator('#tax b').innerText(); let t = await tax(); if (t !== '₹0') throw new Error('default ' + t); await p.fill('input[name=sprice]', '3500'); t = await tax(); if (t !== '₹16,250') throw new Error('LT 2.5L ' + t); await p.fill('input[name=sdate]', '2025-03-01'); t = await tax(); if (t !== '₹52,000') throw new Error('ST ' + t); await p.fill('input[name=other]', '200000'); t = await tax(); if (t !== '₹10,400') throw new Error('shortfall ' + t); await p.fill('input[name=other]', '1200000'); await p.fill('input[name=bdate]', '2015-01-01'); await p.fill('input[name=sdate]', '2026-10-10'); await p.fill('input[name=bprice]', '100'); await p.fill('input[name=fmv]', '400'); await p.fill('input[name=sprice]', '700'); const g = await p.locator('#out .stat b').first().innerText(); if (g !== '₹30,000') throw new Error('grandfathered gain ' + g); t = await tax(); if (t !== '₹0') throw new Error('grandfathered tax ' + t); await p.fill('input[name=prevl]', '125000'); t = await tax(); if (t !== '₹3,900') throw new Error('exemption used ' + t); return 'LT 0 / 16,250 / ST 52,000 / shortfall 10,400 / grandfathered 30,000 gain, 0 then 3,900'; }],
  ['/capital-gains-calculator-property/', async (p) => {
    const tax = () => p.locator('#tax b').innerText(); const set = async (k, v) => { if (k === 'kind' || k === 'who' || k === 'regime') await p.selectOption('select[name=' + k + ']', v); else await p.fill('input[name=' + k + ']', v); return tax(); };
    let t = await tax(); if (t !== '₹6,14,173') throw new Error('default indexed 20% ' + t);
    const stat = await p.locator('#tax span').innerText(); if (!stat.includes('20% with indexation')) throw new Error('chosen ' + stat);
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (!rows.some((r) => r.includes('384 / 254') && r.includes('₹60,47,244'))) throw new Error('indexed cost row ' + rows.join('|').slice(0, 300));
    t = await set('bdate', '2024-08-01'); if (t !== '₹6,50,000') throw new Error('after cutoff flat ' + t);
    t = await set('bdate', '2015-06-10'); t = await set('bonds', '6000000'); if (t !== '₹0') throw new Error('bonds capped 50L ' + t);
    t = await set('bonds', '0'); t = await set('house', '1000000'); if (t !== '₹4,06,173') throw new Error('82 house ' + t);
    t = await set('kind', 'land'); if (t !== '₹5,45,932') throw new Error('86 proportionate ' + t);
    t = await set('kind', 'house'); t = await set('house', '0'); t = await set('sdv', '10000000'); if (t !== '₹7,80,000') throw new Error('stamp duty value ' + t);
    t = await set('sdv', '9800000'); if (t !== '₹6,14,173') throw new Error('within 110% ' + t);
    t = await set('sdv', '0'); t = await set('other', '200000'); if (t !== '₹5,72,573') throw new Error('shortfall ' + t);
    t = await set('other', '1200000'); t = await set('who', 'other'); if (t !== '₹6,50,000') throw new Error('non-resident no indexation ' + t);
    t = await set('who', 'ind'); t = await set('bdate', '2025-01-10'); if (t !== '₹16,47,360') throw new Error('short term slab with surcharge ' + t);
    t = await set('bdate', '2015-06-10'); t = await set('sale', '3000000'); const g = await p.locator('#out .stat b').first().innerText(); if (g !== '-₹10,00,000' || (await tax()) !== '₹0') throw new Error('loss ' + g);
    return 'indexed 6,14,173 / flat 6,50,000 / bonds 0 / house 4,06,173 / land 5,45,932 / SDV 7,80,000 / shortfall 5,72,573 / ST 16,47,360 / loss';
  }],
  ['/capital-gains-calculator-debt-funds/', async (p) => {
    const tax = () => p.locator('#tax b').innerText();
    let t = await tax(); if (t !== '₹910') throw new Error('pre-2023 long term ' + t);
    await p.fill('input[name=bdate]', '2023-06-15'); t = await tax(); if (t !== '₹7,280') throw new Error('section 76 slab with marginal relief ' + t);
    const why = await p.locator('#out .note').first().innerText(); if (!why.includes('Section 76')) throw new Error('reason ' + why.slice(0, 80));
    await p.selectOption('select[name=kind]', 'other'); t = await tax(); if (t !== '₹910') throw new Error('gold fund 24 months ' + t);
    await p.fill('input[name=bdate]', '2025-01-10'); t = await tax(); if (t !== '₹7,280') throw new Error('other fund short term ' + t);
    await p.fill('input[name=other]', '500000'); t = await tax(); if (t !== '₹0') throw new Error('rebate covers it ' + t);
    await p.fill('input[name=sprice]', '20'); const g = await p.locator('#out .stat b').first().innerText(); if (g !== '-₹5,000' || (await tax()) !== '₹0') throw new Error('loss ' + g);
    return 'LT 910 / s.76 7,280 / gold 910 / ST 7,280 then 0 / loss';
  }],
  ['/retirement-corpus-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const sip = () => p.locator('#sip b').innerText();
    let t = await best(); if (t !== '₹7,71,48,478') throw new Error('corpus ' + t);
    const stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[1] !== '₹2,87,175' || stats[2] !== '₹21,856' || stats[3] !== '₹8,733') throw new Error('stats ' + stats);
    await p.fill('input[name=have]', '1000000'); t = await sip(); if (t !== '₹13,368') throw new Error('existing savings ' + t);
    const note = await p.locator('#out .note').first().innerText(); if (!note.includes('₹2,99,59,922')) throw new Error('growth note ' + note.slice(0, 80));
    const rows = await p.locator('#out table tbody tr').count(); if (rows !== 9) throw new Error('rows ' + rows);
    await p.fill('input[name=ret]', '25'); const warn = await p.locator('#out .note').innerText(); if (!warn.includes('after your current age')) throw new Error('age check');
    return 'corpus 7.71 cr / 2,87,175 a month / SIP 21,856, step-up 8,733 / with 10L 13,368';
  }],
  ['/goal-planner-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹50,36,340') throw new Error('future cost ' + t);
    if ((await g('sip')) !== '₹13,211' || (await g('sipstep')) !== '₹8,473' || (await g('lump')) !== '₹10,92,703') throw new Error('sips ' + (await g('sip')) + ' ' + (await g('sipstep')) + ' ' + (await g('lump')));
    const note = await p.locator('#out .note').first().innerText(); if (!note.includes('₹7,79,195') || !note.includes('₹42,57,145')) throw new Error('gap note ' + note.slice(0, 100));
    await p.selectOption('select[name=goal]', 'house'); if (!(await p.locator('#l-price').isVisible()) || (await p.locator('#l-cost').isVisible())) throw new Error('house fields');
    await p.fill('input[name=n]', '5'); await p.fill('input[name=infl]', '6'); await p.fill('input[name=ret]', '8'); await p.fill('input[name=have]', '500000');
    t = await best(); if (t !== '₹21,41,161' || (await g('sip')) !== '₹19,015') throw new Error('house ' + t + ' ' + (await g('sip')));
    return 'education 50.36L, SIP 13,211 / step 8,473 / lump 10.93L; house 21.41L, SIP 19,015';
  }],
  ['/emi-calculator-with-prepayment/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '13 years 11 months' || (await g('saved')) !== '₹14,13,746' || (await g('prepaid')) !== '₹5,00,000') throw new Error('once tenure ' + t + ' ' + (await g('saved')));
    const stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[2] !== '₹26,035') throw new Error('original EMI ' + stats);
    await p.click('label[for=s2]'); t = await best(); if (t !== '₹21,607' || (await g('saved')) !== '₹5,09,408') throw new Error('once emi ' + t + ' ' + (await g('saved')));
    await p.click('label[for=s1]'); await p.selectOption('select[name=mode]', 'yearly'); await p.fill('input[name=pre]', '100000'); t = await best(); if (t !== '11 years 9 months' || (await g('prepaid')) !== '₹11,00,000' || (await g('saved')) !== '₹14,84,494') throw new Error('yearly ' + t + ' ' + (await g('prepaid')));
    await p.selectOption('select[name=mode]', 'monthly'); await p.fill('input[name=pre]', '5000'); t = await best(); if (t !== '13 years 8 months' || (await g('saved')) !== '₹11,73,056') throw new Error('monthly ' + t + ' ' + (await g('saved')));
    if (await p.locator('#l-start').isVisible()) throw new Error('start month shown for monthly');
    const rows = await p.locator('#out table tbody tr').count(); if (rows !== 14) throw new Error('rows ' + rows);
    return 'once 5L: 13y11m, saves 14.14L / EMI option 21,607 / yearly 1L: 11y9m / monthly 5k: 13y8m';
  }],
  ['/term-insurance-cover-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹1,59,93,148' || (await g('round')) !== '₹1,75,00,000' || (await g('gross')) !== '₹2,19,93,148') throw new Error('need ' + t + ' ' + (await g('gross')));
    const stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[3] !== '10.7×') throw new Error('multiple ' + stats);
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (!rows[0].includes('₹1,61,18,798') || !rows[2].includes('₹28,74,350') || !rows[2].includes('₹79,30,423')) throw new Error('rows ' + rows.join('|'));
    await p.fill('input[name=cover]', '25000000'); t = await best(); if (t !== '₹0' || !(await p.locator('#out .stat.best span').innerText()).includes('No additional')) throw new Error('covered ' + t);
    return 'need 1.60 cr, rounded 1.75 cr, gross 2.20 cr, 10.7x income; covered case 0';
  }],
  ['/fd-laddering-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹10,11,694' || (await g('cagr')) !== '7.30%' || (await g('blend')) !== '6.90%' || (await g('single')) !== '₹10,25,685') throw new Error('ladder ' + t + ' ' + (await g('cagr')) + ' ' + (await g('single')));
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 14 || !rows[0].includes('₹1,06,660') || !rows[0].includes('Reinvested for 5 years at 7.25%') || !rows[13].includes('₹2,05,137') || !rows[13].includes('Paid out')) throw new Error('rows ' + rows.length + ' ' + rows[0] + ' | ' + rows[13]);
    await p.fill('input[name=h]', '5'); const r5 = await p.locator('#out table tbody tr').count(); if (r5 !== 9) throw new Error('5-year rows ' + r5);
    return 'ladder 10.12L, 7.30% vs single 10.26L, 14 maturities';
  }],
  ['/gst-late-fee-and-interest-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText(); const v = () => p.locator('#verdict').innerText();
    let t = await best(); if (t !== '₹850' || (await g('int')) !== '₹419' || (await g('total')) !== '₹1,269' || (await g('perday')) !== '₹50 a day') throw new Error('17 days ' + t + ' ' + (await g('int')) + ' ' + (await g('total')));
    await p.fill('input[name=filed]', '2027-02-01'); t = await best(); if (t !== '₹2,000' || !(await v()).includes('capped at ₹2,000')) throw new Error('cap 1.5cr ' + t);
    await p.check('input[name=nil]'); t = await best(); if (t !== '₹500' || (await g('perday')) !== '₹20 a day') throw new Error('nil ' + t);
    await p.uncheck('input[name=nil]'); await p.selectOption('select[name=band]', 'c'); t = await best(); if (t !== '₹3,650') throw new Error('above 5cr ' + t);
    await p.fill('input[name=filed]', '2027-07-28'); t = await best(); if (t !== '₹10,000' || !(await v()).includes('statutory maximum')) throw new Error('statutory cap ' + t);
    await p.selectOption('select[name=ret]', '9'); if (!(await p.locator('#l-to').isVisible()) || (await p.locator('#l-band').isVisible())) throw new Error('gstr9 fields');
    await p.fill('input[name=due]', '2026-12-31'); await p.fill('input[name=filed]', '2027-01-30'); t = await best(); if (t !== '₹1,500' || (await g('perday')) !== '₹50 a day') throw new Error('gstr9 30 days ' + t);
    await p.fill('input[name=to]', '5000000'); await p.fill('input[name=filed]', '2027-04-10'); t = await best(); if (t !== '₹2,000' || !(await v()).includes('0.04%')) throw new Error('gstr9 cap ' + t);
    await p.fill('input[name=tax]', '0'); if ((await g('int')) !== '₹0') throw new Error('no tax interest');
    const cite = await p.locator('#out .tiny').innerText(); if (!cite.includes('07/2023') || !cite.includes('13/2017')) throw new Error('cite ' + cite.slice(0, 120));
    return '3B 17 days 850 + interest 419 / cap 2,000 / nil 500 / above 5cr 3,650 and 10,000 / GSTR-9 1,500 and 0.04% cap 2,000';
  }],
  ['/leave-encashment-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹6,00,000' || (await g('taxable')) !== '₹6,00,000' || (await g('balance')) !== '550 days') throw new Error('default ' + t + ' ' + (await g('taxable')) + ' ' + (await g('balance')));
    const hl = await p.locator('#out table tbody tr.hl').innerText(); if (!hl.includes('Ten months')) throw new Error('binding limit ' + hl);
    await p.fill('input[name=avg]', '250000'); await p.fill('input[name=yrs]', '30'); await p.fill('input[name=availed]', '300'); await p.fill('input[name=recv]', '6000000');
    t = await best(); if (t !== '₹25,00,000' || (await g('taxable')) !== '₹35,00,000') throw new Error('limit ' + t);
    await p.fill('input[name=claimed]', '500000'); t = await best(); if (t !== '₹20,00,000' || (await g('taxable')) !== '₹40,00,000') throw new Error('earlier claim ' + t);
    await p.selectOption('select[name=kind]', 'govt'); t = await best(); if (t !== '₹60,00,000' || !(await p.locator('#out .note').innerText()).includes('without limit')) throw new Error('govt ' + t);
    return 'ten months binds 6L / 25L cap / 20L after earlier claim / govt full';
  }],
  ['/advance-tax-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹1,08,000' || (await g('i425')) !== '₹5,454' || (await g('i424')) !== '₹4,320') throw new Error('default ' + t + ' ' + (await g('i425')) + ' ' + (await g('i424')));
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 4 || !rows[0].includes('15 June 2026') || !rows[0].includes('₹16,200') || !rows[3].includes('15 March 2027') || !rows[3].includes('₹27,000')) throw new Error('rows ' + rows.join('|'));
    await p.fill('input[name=p1]', '20000'); await p.fill('input[name=p2]', '50000'); await p.fill('input[name=p3]', '80000'); await p.fill('input[name=p4]', '108000');
    if ((await g('i425')) !== '₹30' || (await g('i424')) !== '₹0') throw new Error('paid ' + (await g('i425')) + ' ' + (await g('i424')));
    await p.fill('input[name=p1]', '13000'); if (!(await p.locator('#out table tbody tr').first().innerText()).includes('safe harbour')) throw new Error('safe harbour');
    await p.check('input[name=presume]'); if ((await p.locator('#out table tbody tr').count()) !== 1 || (await g('i425')) !== '₹0') throw new Error('presumptive');
    await p.uncheck('input[name=presume]'); await p.selectOption('select[name=age]', '1'); await p.uncheck('input[name=biz]'); t = await best(); if (t !== 'Not liable' || !(await p.locator('#out .note').innerText()).includes('403(3)')) throw new Error('senior ' + t);
    await p.selectOption('select[name=age]', '0'); await p.fill('input[name=inc]', '500000'); await p.fill('input[name=tds]', '0'); t = await best(); if (t !== 'Not liable' || !(await p.locator('#out .note').innerText()).includes('₹10,000')) throw new Error('threshold ' + t);
    return '20L new: 1,08,000 in 16,200/32,400/32,400/27,000; 425 5,454; 424 4,320 / paid 30 / safe harbour / presumptive / senior / threshold';
  }],
  ['/simple-interest-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹24,000' || (await g('total')) !== '₹1,24,000' || (await g('ci')) !== '₹25,971') throw new Error('default ' + t + ' ' + (await g('total')) + ' ' + (await g('ci')));
    let rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 3 || !rows[1].includes('₹16,000')) throw new Error('rows ' + rows.join('|'));
    await p.fill('input[name=p]', '50000'); await p.fill('input[name=r]', '12'); await p.fill('input[name=t]', '18'); await p.selectOption('select[name=u]', 'm'); t = await best(); if (t !== '₹9,000' || (await g('total')) !== '₹59,000') throw new Error('18 months ' + t);
    rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 18 || !rows[17].includes('₹59,000')) throw new Error('month rows ' + rows.length);
    await p.selectOption('select[name=u]', 'd'); await p.fill('input[name=t]', '365'); t = await best(); if (t !== '₹6,000') throw new Error('days ' + t);
    return '1L at 8% for 3 years: 24,000, compound 25,971 / 50k at 12% for 18 months: 9,000 / 365 days 6,000';
  }],
  ['/compound-interest-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹1,26,824' || (await g('ci')) !== '₹26,824' || (await g('eff')) !== '8.24%' || (await g('dbl')) !== '8.8 years') throw new Error('quarterly ' + t + ' ' + (await g('eff')) + ' ' + (await g('dbl')));
    await p.selectOption('select[name=n]', '1'); t = await best(); if (t !== '₹1,25,971' || (await g('dbl')) !== '9.0 years') throw new Error('yearly ' + t);
    await p.selectOption('select[name=n]', '12'); t = await best(); if (t !== '₹1,27,024' || (await g('eff')) !== '8.30%') throw new Error('monthly ' + t);
    await p.selectOption('select[name=n]', '365'); t = await best(); if (t !== '₹1,27,122') throw new Error('daily ' + t);
    await p.selectOption('select[name=n]', '1'); await p.fill('input[name=t]', '20'); t = await best(); const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (t !== '₹4,66,096' || rows.length !== 20 || !rows[19].includes('₹34,526')) throw new Error('20 years ' + t + ' ' + rows[19]);
    return '1L at 8% for 3 years: quarterly 1,26,824 (8.24%), yearly 1,25,971, monthly 1,27,024, daily 1,27,122 / 20 years 4,66,096';
  }],
  ['/promissory-note-generator/', async (p) => {
    await p.fill('input[name=mk]', 'Arjun Nair'); await p.fill('input[name=py]', 'Meera Iyer'); await p.fill('input[name=place]', 'Kochi');
    let w = await p.locator('#sheet').innerText(); let r = await p.locator('#rules').innerText();
    if (!w.includes('PROMISSORY NOTE') || !w.includes('On demand, I, Arjun Nair') || !w.includes('Meera Iyer or order') || !w.includes('₹2,50,000') || !w.includes('Two Lakh Fifty Thousand') || !w.includes('12% per annum') || !w.includes('for value received') || !w.includes('Revenue stamp')) throw new Error('sheet ' + w.slice(0, 300));
    if (!r.includes('section 4') || !r.includes('Article 49') || !r.includes('sections 185 and 188') || !r.includes('Negotiable:')) throw new Error('rules ' + r.slice(0, 200));
    await p.selectOption('select[name=when]', 'date'); await p.fill('input[name=due]', '2027-06-20'); w = await p.locator('#sheet').innerText(); if (!w.includes('On 20 June 2027, I')) throw new Error('time note ' + w.slice(0, 120));
    await p.selectOption('select[name=ikind]', 'none'); await p.selectOption('select[name=order]', 'only'); w = await p.locator('#sheet').innerText(); r = await p.locator('#rules').innerText(); if (!w.includes('Meera Iyer only') || !w.includes('without interest') || !r.includes('Not transferable')) throw new Error('only, no interest ' + w.slice(0, 200));
    return 'demand note 2,50,000 at 12% or order / time note 20 June 2027 / payee only without interest';
  }],
  ['/personal-loan-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹17,089' || (await g('int')) !== '₹1,15,197' || (await g('eff')) !== '16.57%') throw new Error('default ' + t + ' ' + (await g('int')) + ' ' + (await g('eff')));
    const fc = await p.locator('#fc').innerText(); if (!fc.includes('₹3,55,921') || !fc.includes('₹14,237')) throw new Error('foreclosure ' + fc);
    await p.selectOption('select[name=kind]', 'flat'); await p.fill('input[name=r]', '8'); t = await best(); if (t !== '₹17,222' || (await g('equiv')) !== '14.55%') throw new Error('flat ' + t + ' ' + (await g('equiv')));
    await p.selectOption('select[name=kind]', 'red'); await p.fill('input[name=p]', '300000'); await p.fill('input[name=r]', '12'); await p.fill('input[name=n]', '24'); await p.fill('input[name=fc]', '0'); t = await best(); if (t !== '₹14,122' || (await p.locator('#fc').count()) !== 0 || (await p.locator('#equiv').count()) !== 0) throw new Error('3L ' + t);
    return '5L at 14% for 36 months: 17,089, interest 1,15,197, effective 16.57%, foreclosure at 12 months 3,55,921 + 14,237 / flat 8% = 14.55% / 3L 14,122';
  }],
  ['/loan-agreement-generator/', async (p) => {
    await p.fill('input[name=ln]', 'Meera Iyer'); await p.fill('input[name=bn]', 'Arjun Nair'); await p.fill('input[name=city]', 'Chennai');
    let w = await p.locator('#sheet').innerText(); let r = await p.locator('#rules').innerText();
    if (!w.includes('LOAN AGREEMENT') || !w.includes('Meera Iyer') || !w.includes('₹5,00,000') || !w.includes('Five Lakh') || !w.includes('10% per annum') || !w.includes('twelve (12) equal monthly instalments of ₹43,958') || !w.includes('sections 185 and 188') || !w.includes('courts at Chennai')) throw new Error('sheet ' + w.slice(0, 300));
    if (!r.includes('No TDS') || !r.includes('sections 185 and 188')) throw new Error('rules ' + r.slice(0, 200));
    await p.selectOption('select[name=btype]', 'spec'); r = await p.locator('#rules').innerText(); if (!r.includes('TDS applies') || !r.includes('₹10,000')) throw new Error('specified borrower ' + r.slice(0, 200));
    await p.selectOption('select[name=ikind]', 'none'); w = await p.locator('#sheet').innerText(); r = await p.locator('#rules').innerText(); if (!w.includes('interest-free') || !w.includes('₹41,667') || !r.includes('no income for the Lender')) throw new Error('interest-free ' + w.slice(0, 300));
    await p.selectOption('select[name=rkind]', 'lump'); w = await p.locator('#sheet').innerText(); if (!w.includes('in one sum on or before')) throw new Error('lump sum');
    await p.uncheck('input[name=prepay]'); w = await p.locator('#sheet').innerText(); if (!w.includes('only with the Lender’s written consent')) throw new Error('prepay');
    return 'agreement 5L at 10%: 12 instalments of 43,958 / TDS by specified borrower / interest-free 41,667 / lump sum / prepayment clause';
  }],
  ['/post-office-rd-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹3,56,829' || (await g('dep')) !== '₹3,00,000' || (await g('int')) !== '₹56,829') throw new Error('default ' + t + ' ' + (await g('dep')) + ' ' + (await g('int')));
    if (!(await p.locator('#out .stat.best span').innerText()).includes('₹7,136.58')) throw new Error('per 100');
    let rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 5 || !rows[0].includes('₹62,210') || !rows[2].includes('₹1,99,746')) throw new Error('rows ' + rows.join('|'));
    await p.fill('input[name=d]', '1000'); t = await best(); if (t !== '₹71,366') throw new Error('1000 ' + t);
    await p.fill('input[name=d]', '5000'); await p.fill('input[name=r]', '7.2'); t = await best(); if (t !== '₹3,61,569' || !(await p.locator('#out .stat.best span').innerText()).includes('₹7,231.38')) throw new Error('7.2 table check ' + t);
    await p.fill('input[name=r]', '6.7'); await p.selectOption('select[name=y]', '10'); t = await best(); rows = await p.locator('#out table tbody tr').allInnerTexts(); if (t !== '₹8,54,273' || rows.length !== 10) throw new Error('10 years ' + t + ' ' + rows.length);
    return '5,000 a month at 6.7%: 3,56,829 (7,136.58 per 100) / 1,000: 71,366 / 7.2% reproduces the scheme table 7,231.38 / 10 years ₹8,54,273';
  }],
  ['/car-loan-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹16,607' || (await g('int')) !== '₹1,96,401' || (await g('fee')) !== '₹8,000' || (await g('eff')) !== '9.85%') throw new Error('default ' + t + ' ' + (await g('int')) + ' ' + (await g('fee')) + ' ' + (await g('eff')));
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 5 || !rows[0].includes('₹66,616') || !rows[0].includes('₹6,67,336') || !rows[4].includes('₹0')) throw new Error('rows ' + rows.join('|'));
    if (!(await p.locator('#cost').innerText()).includes('₹2,076')) throw new Error('per lakh');
    await p.selectOption('select[name=y]', '7'); t = await best(); if (t !== '₹12,871' || (await g('int')) !== '₹2,81,186') throw new Error('7 years ' + t);
    await p.selectOption('select[name=y]', '5'); await p.fill('input[name=down]', '100000'); t = await best(); if (t !== '₹18,683') throw new Error('less down ' + t);
    await p.fill('input[name=down]', '1000000'); if (!(await p.locator('#out .note').innerText()).includes('nothing to borrow')) throw new Error('full down payment');
    return '8L at 9% for 5 years: EMI 16,607, interest 1,96,401, fee 8,000, effective 9.85% / 7 years 12,871 / 9L 18,683 / nothing to borrow';
  }],
  ['/kisan-vikas-patra-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    await p.fill('input[name=d]', '2026-12-13');
    let t = await best(); if (t !== '₹2,00,000' || (await g('gain')) !== '₹1,00,000' || (await g('implied')) !== '115.0 months') throw new Error('default ' + t + ' ' + (await g('implied')));
    const span = await p.locator('#out .stat.best span').innerText(); if (!span.includes('13/07/2036') || !span.includes('9 years 7 months')) throw new Error('maturity date ' + span);
    const rows = await p.locator('#out table tbody tr').count(); if (rows !== 10) throw new Error('rows ' + rows);
    await p.fill('input[name=p]', '250000'); t = await best(); if (t !== '₹5,00,000') throw new Error('2.5L ' + t);
    return '1L doubles to 2,00,000 on 13/07/2036, 115.0 months implied / 2.5L';
  }],
  ['/post-office-time-deposit-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹7,714' || (await g('total')) !== '₹38,570' || (await g('tds')) !== 'No TDS') throw new Error('5y ' + t + ' ' + (await g('total')) + ' ' + (await g('tds')));
    await p.selectOption('select[name=t]', '1'); t = await best(); if (t !== '₹7,081' || (await p.inputValue('input[name=r]')) !== '6.9') throw new Error('1y ' + t);
    await p.selectOption('select[name=t]', '5'); await p.fill('input[name=p]', '800000'); if ((await g('tds')) !== '₹6,171') throw new Error('tds ' + (await g('tds')));
    await p.check('input[name=senior]'); if ((await g('tds')) !== 'No TDS') throw new Error('senior tds');
    await p.fill('input[name=p]', '100000'); await p.selectOption('select[name=close]', 'early'); await p.fill('input[name=held]', '30'); if ((await g('early')) !== '₹1,00,000' || !(await p.locator('#how').innerText()).includes('four years')) throw new Error('5y 30 months ' + (await g('early')));
    await p.fill('input[name=held]', '50'); if ((await g('early')) !== '₹1,16,667') throw new Error('5y 50 months ' + (await g('early')));
    await p.selectOption('select[name=t]', '3'); await p.fill('input[name=held]', '16'); if ((await g('early')) !== '₹1,06,324' || !(await p.locator('#how').innerText()).includes('4.9%')) throw new Error('3y 16 months ' + (await g('early')));
    await p.fill('input[name=held]', '3'); if ((await g('early')) !== '₹1,00,000' || !(await p.locator('#how').innerText()).includes('six months')) throw new Error('3 months ' + (await g('early')));
    return '5y 7,714 a year, 38,570 total / 1y 7,081 / TDS 6,171 and senior / early: 5y locked till 4 years, 1,16,667 at 50 months, 3y 1,06,324 at 16 months';
  }],
  ['/post-office-mis-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹5,550' || (await g('yr')) !== '₹66,600' || (await g('total')) !== '₹3,33,000' || (await g('paid')) !== '₹9,00,000') throw new Error('default ' + t + ' ' + (await g('total')));
    if (!(await p.locator('#tds').innerText()).includes('₹6,660')) throw new Error('tds note');
    const sp = await p.locator('#out .stat.best span').innerText(); if (!sp.includes('at 7.4%')) throw new Error('rate display ' + sp);
    await p.check('input[name=senior]'); if (!(await p.locator('#tds').innerText()).includes('TDS: none, because')) throw new Error('senior tds');
    await p.fill('input[name=p]', '1500000'); t = await best(); if (t !== 'Above the limit') throw new Error('single limit ' + t);
    await p.selectOption('select[name=kind]', 'joint'); t = await best(); if (t !== '₹9,250') throw new Error('joint ' + t);
    await p.fill('input[name=p]', '500000'); await p.selectOption('select[name=close]', 'y1'); if ((await g('paid')) !== '₹4,90,000') throw new Error('2% ' + (await g('paid')));
    await p.selectOption('select[name=close]', 'y3'); if ((await g('paid')) !== '₹4,95,000') throw new Error('1% ' + (await g('paid')));
    await p.selectOption('select[name=close]', 'lt1'); if ((await g('paid')) !== 'Not allowed') throw new Error('first year ' + (await g('paid')));
    return '9L: 5,550 a month, 3,33,000 in 5 years, TDS 6,660 / senior / limits / joint 9,250 / closures 4,90,000, 4,95,000, first year barred';
  }],
  ['/nsc-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹1,44,903' || (await g('int')) !== '₹44,903' || (await g('tax')) !== '₹13,471') throw new Error('default ' + t + ' ' + (await g('int')) + ' ' + (await g('tax')));
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 5 || !rows[0].includes('₹7,700') || !rows[4].includes('₹10,360') || !rows[3].includes('Yes') || !rows[4].includes('No')) throw new Error('rows ' + rows.join('|'));
    if (!(await p.locator('#out .stat.best span').innerText()).includes('₹1,449.03')) throw new Error('per 1000');
    await p.fill('input[name=p]', '50000'); await p.selectOption('select[name=slab]', '0'); t = await best(); if (t !== '₹72,452' || (await g('tax')) !== '₹0') throw new Error('50k ' + t);
    return '1L at 7.7%: 1,44,903, year 1 7,700, year 5 10,360, tax 13,471 / 50k 72,452';
  }],
  ['/scss-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹61,500' || (await g('yr')) !== '₹2,46,000' || (await g('total')) !== '₹12,30,000' || (await g('paid')) !== '₹30,00,000') throw new Error('default ' + t + ' ' + (await g('total')));
    if (!(await p.locator('#tds').innerText()).includes('₹24,600')) throw new Error('tds note');
    await p.fill('input[name=p]', '3500000'); t = await best(); if (t !== 'Above the limit') throw new Error('limit ' + t);
    await p.fill('input[name=p]', '1000000'); t = await best(); if (t !== '₹20,500' || !(await p.locator('#tds').innerText()).includes('within')) throw new Error('10L ' + t);
    await p.selectOption('select[name=close]', 'y1'); if ((await g('paid')) !== '₹9,85,000' || !(await p.locator('#how').innerText()).includes('1.5%')) throw new Error('1 to 2 years ' + (await g('paid')));
    await p.selectOption('select[name=close]', 'y2'); if ((await g('paid')) !== '₹9,90,000') throw new Error('after 2 years ' + (await g('paid')));
    await p.selectOption('select[name=close]', 'lt1'); if ((await g('paid')) !== '₹9,59,000' || !(await p.locator('#how').innerText()).includes('₹41,000')) throw new Error('before 1 year ' + (await g('paid')));
    await p.selectOption('select[name=close]', 'extge1'); if ((await g('paid')) !== '₹10,00,000') throw new Error('extension ' + (await g('paid')));
    await p.fill('input[name=p]', '3000000'); await p.check('input[name=h15]'); if (!(await p.locator('#tds').innerText()).includes('none, on the strength')) throw new Error('15H');
    return '30L: 61,500 a quarter, 12,30,000 in 5 years, TDS 24,600 / limit / 10L 20,500 / closures 9,85,000, 9,90,000, 9,59,000, extension / 15H';
  }],
  ['/sukanya-samriddhi-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹71,82,119' || (await g('inv')) !== '₹22,50,000' || (await g('int')) !== '₹49,32,119') throw new Error('default ' + t + ' ' + (await g('inv')) + ' ' + (await g('int')));
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 21 || !rows[14].includes('₹44,75,989') || !rows[15].includes('No deposit') || !rows[16].includes('age 18')) throw new Error('rows ' + rows[14] + ' | ' + rows[16]);
    const hl = await p.locator('#out table tbody tr.hl').innerText(); if (!hl.includes('age 18')) throw new Error('age 18 row ' + hl);
    await p.selectOption('select[name=when]', 'end'); t = await best(); if (t !== '₹66,37,818') throw new Error('end of year ' + t);
    await p.selectOption('select[name=when]', 'start'); await p.fill('input[name=d]', '50000'); t = await best(); if (t !== '₹23,94,040' || (await g('inv')) !== '₹7,50,000') throw new Error('50k ' + t);
    return '1.5L at 8.2%: 71,82,119 on 22,50,000; year 15 44,75,989; end-of-year 66,37,818; 50k 23,94,040';
  }],
  ['/form-15g-15h-eligibility-checker/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== 'Eligible: Form 15G' || (await g('tax')) !== '₹0' || (await g('limit')) !== '₹4,00,000') throw new Error('default ' + t + ' ' + (await g('tax')) + ' ' + (await g('limit')));
    await p.fill('input[name=cov]', '450000'); t = await best(); if (t !== 'Not eligible' || !(await p.locator('#fails').innerText()).includes('₹4,00,000')) throw new Error('covered above limit ' + t);
    await p.selectOption('select[name=who]', '1'); t = await best(); if (t !== 'Eligible: Form 15H') throw new Error('senior ' + t);
    await p.fill('input[name=oth]', '900000'); t = await best(); if (t !== 'Not eligible' || (await g('tax')) !== '₹85,800') throw new Error('tax not nil ' + t + ' ' + (await g('tax')));
    await p.selectOption('select[name=who]', '0'); await p.selectOption('select[name=regime]', 'old'); await p.fill('input[name=cov]', '200000'); await p.fill('input[name=oth]', '240000'); t = await best(); if (t !== 'Eligible: Form 15G' || (await g('limit')) !== '₹2,50,000' || (await g('tax')) !== '₹0') throw new Error('old regime ' + t + ' ' + (await g('tax')));
    await p.selectOption('select[name=regime]', 'new'); await p.selectOption('select[name=who]', 'huf'); await p.selectOption('select[name=kind]', 'div'); t = await best(); if (t !== 'Not eligible' || !(await p.locator('#fails').innerText()).includes('dividend')) throw new Error('HUF dividend ' + t);
    await p.selectOption('select[name=kind]', 'bank'); t = await best(); if (t !== 'Eligible: Form 15G') throw new Error('HUF interest ' + t);
    await p.selectOption('select[name=who]', 'co'); t = await best(); if (t !== 'Not eligible') throw new Error('company ' + t);
    return '15G at 3L + 6L / 4.5L fails limit / 15H senior / tax 85,800 fails / old regime 2.5L / HUF dividend no, interest yes / company no';
  }],
  ['/partner-remuneration-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹11,58,000' || (await g('book')) !== '₹16,30,000' || (await g('addback')) !== '₹30,000' || (await g('taxable')) !== '₹10,30,000') throw new Error('default ' + t + ' ' + (await g('book')) + ' ' + (await g('addback')) + ' ' + (await g('taxable')));
    await p.fill('input[name=rem]', '1500000'); t = await best(); if (t !== '₹16,98,000' || (await g('book')) !== '₹25,30,000' || (await g('addback')) !== '₹30,000') throw new Error('15L remuneration ' + t + ' ' + (await g('addback')));
    await p.fill('input[name=rem]', '3000000'); t = await best(); if (t !== '₹25,98,000' || (await g('addback')) !== '₹4,32,000') throw new Error('excess remuneration ' + t + ' ' + (await g('addback')));
    await p.fill('input[name=np]', '-200000'); await p.fill('input[name=rem]', '400000'); await p.fill('input[name=int]', '0'); await p.fill('input[name=cap]', '0'); t = await best(); if (t !== '₹3,00,000' || (await g('book')) !== '₹2,00,000' || (await g('addback')) !== '₹1,00,000' || (await g('taxable')) !== '-₹1,00,000') throw new Error('loss ' + t + ' ' + (await g('book')) + ' ' + (await g('addback')) + ' ' + (await g('taxable')));
    await p.uncheck('input[name=deed]'); if ((await g('addback')) !== '₹4,00,000' || !(await p.locator('#nodeed').innerText()).includes('35(e)(ii)')) throw new Error('no deed ' + (await g('addback')));
    return 'limit 11,58,000 on book 16,30,000 / 15L and 30L remuneration / loss year 3,00,000 / no deed';
  }],
  ['/tds-rate-finder/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹12,000' || (await g('rate')) !== '10%' || (await g('th')) !== '₹50,000') throw new Error('professional ' + t + ' ' + (await g('rate')) + ' ' + (await g('th')));
    await p.uncheck('input[name=pan]'); t = await best(); if (t !== '₹24,000' || !(await p.locator('#how').innerText()).includes('397(2)(b)')) throw new Error('no PAN ' + t);
    await p.check('input[name=pan]'); await p.selectOption('select[name=payer]', 'ind'); t = await best(); if (t !== 'Nil' || (await g('th')) !== '₹50,00,000' || (await g('rate')) !== '2%') throw new Error('6(ii) ' + t + ' ' + (await g('th')));
    await p.selectOption('select[name=kind]', 'rent'); t = await best(); if (t !== '₹14,400' || !(await p.locator('#how').innerText()).includes('last month')) throw new Error('rent 2(i) ' + t);
    await p.selectOption('select[name=payer]', 'spec'); t = await best(); if (t !== '₹72,000' || (await g('rate')) !== '10%') throw new Error('rent 2(ii) land ' + t);
    await p.selectOption('select[name=rentkind]', 'mach'); t = await best(); if (t !== '₹14,400') throw new Error('rent machinery ' + t);
    await p.fill('input[name=rent]', '40000'); t = await best(); if (t !== 'Nil') throw new Error('rent below ' + t);
    await p.selectOption('select[name=kind]', 'cont'); await p.fill('input[name=amt]', '90000'); await p.fill('input[name=single]', '25000'); t = await best(); if (t !== 'Nil') throw new Error('contractor below ' + t);
    await p.fill('input[name=single]', '35000'); t = await best(); if (t !== '₹900' || (await g('rate')) !== '1%') throw new Error('contractor individual ' + t);
    await p.selectOption('select[name=payee]', 'other'); t = await best(); if (t !== '₹1,800') throw new Error('contractor firm ' + t);
    await p.selectOption('select[name=kind]', 'bankint'); await p.fill('input[name=amt]', '60000'); t = await best(); if (t !== '₹6,000' || (await g('th')) !== '₹50,000') throw new Error('bank interest ' + t);
    await p.check('input[name=senior]'); t = await best(); if (t !== 'Nil' || (await g('th')) !== '₹1,00,000') throw new Error('senior ' + t);
    await p.selectOption('select[name=kind]', 'prop'); await p.fill('input[name=amt]', '6000000'); t = await best(); if (t !== '₹65,000' || (await g('rate')) !== '1%') throw new Error('property ' + t);
    await p.fill('input[name=amt]', '4500000'); await p.fill('input[name=sdv]', '4800000'); t = await best(); if (t !== 'Nil') throw new Error('property below ' + t);
    await p.selectOption('select[name=kind]', 'goods'); await p.fill('input[name=amt]', '8000000'); t = await best(); if (t !== '₹3,000' || (await g('rate')) !== '0.1%') throw new Error('goods ' + t);
    await p.uncheck('input[name=pan]'); t = await best(); if (t !== '₹1,50,000') throw new Error('goods no PAN ' + t);
    await p.check('input[name=pan]'); await p.uncheck('input[name=big]'); t = await best(); if (t !== 'Nil') throw new Error('small buyer ' + t);
    await p.selectOption('select[name=kind]', 'lottery'); await p.fill('input[name=amt]', '50000'); t = await best(); if (t !== '₹15,000' || (await g('rate')) !== '30%') throw new Error('lottery ' + t);
    return 'professional 12,000 / no PAN 24,000 / 6(ii) nil / rent 14,400 and 72,000 / contractor 900 and 1,800 / bank 6,000 and senior nil / property 65,000 / goods 3,000 and 1,50,000 / lottery 15,000';
  }],
  ['/tcs-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== '₹3,00,000' || (await g('rate')) !== '20%') throw new Error('LRS ' + t + ' ' + (await g('rate')));
    await p.selectOption('select[name=purpose]', 'edu'); t = await best(); if (t !== '₹75,000' || (await g('rate')) !== '5%') throw new Error('education ' + t);
    await p.check('input[name=loan]'); t = await best(); if (t !== 'Nil' || !(await p.locator('#how').innerText()).includes('394(4)(b)')) throw new Error('loan ' + t);
    await p.selectOption('select[name=kind]', 'tour'); await p.fill('input[name=amt]', '1500000'); t = await best(); if (t !== '₹1,50,000') throw new Error('tour ' + t);
    await p.selectOption('select[name=kind]', 'car'); t = await best(); if (t !== '₹15,000' || (await g('rate')) !== '1%') throw new Error('car ' + t);
    await p.fill('input[name=amt]', '900000'); t = await best(); if (t !== '₹0') throw new Error('car below ' + t);
    await p.selectOption('select[name=kind]', 'scrap'); await p.fill('input[name=amt]', '200000'); t = await best(); if (t !== '₹2,000') throw new Error('scrap ' + t);
    await p.uncheck('input[name=pan]'); t = await best(); if (t !== '₹10,000' || (await g('rate')) !== '5%') throw new Error('scrap no PAN ' + t);
    await p.selectOption('select[name=kind]', 'tendu'); await p.fill('input[name=amt]', '100000'); t = await best(); if (t !== '₹10,000' || (await g('rate')) !== '10%') throw new Error('tendu no PAN ' + t);
    await p.check('input[name=pan]'); await p.check('input[name=decl]'); t = await best(); if (t !== 'Nil' || !(await p.locator('#how').innerText()).includes('394(2)')) throw new Error('declaration ' + t);
    return 'LRS 3,00,000 / education 75,000 / loan nil / tour 1,50,000 / car 15,000 / scrap 2,000 and 10,000 / tendu 10,000 / declaration nil';
  }],
  ['/gst-composition-scheme-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText(); const g = (id) => p.locator('#' + id + ' b').innerText();
    let t = await best(); if (t !== 'Eligible' || (await g('tax')) !== '₹20,000' || (await g('rate')) !== '1%') throw new Error('trader ' + t + ' ' + (await g('tax')));
    await p.selectOption('select[name=kind]', 'rest'); if ((await g('tax')) !== '₹1,00,000' || (await g('rate')) !== '5%') throw new Error('restaurant ' + (await g('tax')));
    await p.selectOption('select[name=kind]', 'svc'); t = await best(); if (t !== 'Not eligible' || !(await p.locator('#fails').innerText()).includes('₹50,00,000')) throw new Error('service limit ' + t);
    await p.fill('input[name=prev]', '4000000'); t = await best(); if (t !== 'Eligible' || (await g('tax')) !== '₹1,20,000' || (await g('rate')) !== '6%') throw new Error('service ' + t + ' ' + (await g('tax')));
    await p.selectOption('select[name=kind]', 'mfr'); await p.fill('input[name=prev]', '9000000'); await p.check('input[name=excl]'); t = await best(); if (t !== 'Not eligible' || !(await p.locator('#fails').innerText()).includes('14/2019')) throw new Error('excluded goods ' + t);
    await p.uncheck('input[name=excl]'); await p.selectOption('select[name=st]', 's'); t = await best(); if (t !== 'Not eligible' || !(await p.locator('#fails').innerText()).includes('₹75,00,000')) throw new Error('special state ' + t);
    await p.selectOption('select[name=st]', 'n'); await p.check('input[name=inter]'); t = await best(); if (t !== 'Not eligible') throw new Error('inter-State ' + t);
    await p.uncheck('input[name=inter]'); await p.fill('input[name=svc]', '1000000'); t = await best(); if (t !== 'Not eligible' || !(await p.locator('#fails').innerText()).includes('₹9,00,000')) throw new Error('services cap ' + t);
    return 'trader 1% 20,000 / restaurant 5% / services 50L limit then 6% / excluded goods / 75L States / inter-State / services cap';
  }],
  ['/inflation-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText();
    let t = await best(); if (t !== '₹1,79,085') throw new Error('future cost ' + t);
    const stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[1] !== '55.8%' || stats[2] !== '5.66%') throw new Error('stats ' + stats);
    await p.click('label[for=m2]'); t = await best(); if (t !== '₹55,839') throw new Error('purchasing power ' + t);
    const rows = await p.locator('#out table tbody tr').count(); if (rows !== 10) throw new Error('rows ' + rows);
    const r5 = await p.locator('#out table tbody tr').nth(4).innerText(); if (!r5.includes('₹1,33,823') || !r5.includes('₹74,726')) throw new Error('year 5 ' + r5);
    const note = await p.locator('#out .note').innerText(); if (!note.includes('0.34 points')) throw new Error('shortcut gap ' + note.slice(-80));
    return 'future 1,79,085 / 55.8% / real 5.66% / back 55,839 / year 5';
  }],
  ['/home-loan-eligibility-calculator/', async (p) => {
    const best = () => p.locator('#out .stat.best b').innerText();
    let t = await best(); if (t !== '₹46,09,234') throw new Error('loan ' + t);
    let stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[1] !== '₹40,000' || stats[2] !== '20 years') throw new Error('stats ' + stats);
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (rows.length !== 5 || !rows[1].includes('₹40,61,988') || !rows[3].includes('₹49,67,543') || !rows[4].includes('₹52,02,146')) throw new Error('tenure table ' + rows.join('|'));
    await p.fill('input[name=age]', '45'); t = await best(); if (t !== '₹40,61,988') throw new Error('age cap 15 years ' + t);
    stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[2] !== '15 years') throw new Error('tenure cut ' + stats[2]);
    await p.fill('input[name=age]', '30'); await p.fill('input[name=price]', '5000000'); t = await best(); if (t !== '₹40,00,000') throw new Error('LTV 80 on 50L ' + t);
    stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[3] !== '₹40,00,000') throw new Error('cap stat ' + stats);
    await p.fill('input[name=price]', '3000000'); stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[3] !== '₹27,00,000') throw new Error('LTV 90 on 30L ' + stats[3]);
    await p.fill('input[name=price]', '10000000'); stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[3] !== '₹75,00,000') throw new Error('LTV 75 on 1 cr ' + stats[3]);
    await p.fill('input[name=co]', '50000'); await p.fill('input[name=price]', '0'); t = await best(); if (t !== '₹74,90,005') throw new Error('co-applicant ' + t);
    return 'loan 46,09,234 / EMI 40,000 / table / age cap / LTV 80, 90, 75 / co-applicant';
  }],
  ['/loan-prepayment-vs-investment-calculator/', async (p) => {
    const g = (id) => p.locator('#' + id + ' b').innerText();
    if ((await g('wa')) !== '₹19,23,427' || (await g('wb')) !== '₹29,97,901' || (await g('be')) !== '8.48%') throw new Error('wealth ' + (await g('wa')) + ' ' + (await g('wb')) + ' ' + (await g('be')));
    if (!(await p.locator('#wb').getAttribute('class')).includes('best')) throw new Error('invest should win at 12%');
    const rows = await p.locator('#out table tbody tr').allInnerTexts();
    if (!rows[0].includes('₹29,542') || !rows[0].includes('₹23,17,594') || !rows[1].includes('130') || !rows[1].includes('₹9,88,521') || !rows[2].includes('₹24,618') || !rows[2].includes('₹3,86,266')) throw new Error('table ' + rows.join('|'));
    await p.fill('input[name=ri]', '7'); if (!(await p.locator('#wa').getAttribute('class')).includes('best')) throw new Error('prepay should win at 7%');
    const note = await p.locator('#out .note').first().innerText(); if (!note.includes('prepaying leaves you')) throw new Error('verdict ' + note.slice(0, 80));
    return 'A 19,23,427 / B 29,97,901 / break-even 8.48% / 130 months, 9,88,521 saved / keep tenure 24,618';
  }],
  ['/credit-note-generator/', async (p) => {
    let w = await p.locator('#sheet').innerText();
    if (!w.includes('Credit Note') || !w.includes('₹21,240.00') || !w.includes('SGST / UTGST') || !w.includes('₹1,620.00') || !w.includes('Section 34(1)') || !w.includes('INV-2026-001') || !w.includes('Twenty One Thousand Two Hundred Forty')) throw new Error(w.slice(0, 400));
    await p.selectOption('#pos', '07'); w = await p.locator('#sheet').innerText(); if (!w.includes('Inter-state: IGST') || w.includes('SGST / UTGST') || !w.includes('₹3,240.00')) throw new Error('IGST ' + w.slice(0, 300));
    await p.selectOption('select[name=kind]', 'debit'); w = await p.locator('#sheet').innerText(); if (!w.includes('Debit Note') || !w.includes('Section 34(3)') || !w.includes('Taxable value added')) throw new Error('debit ' + w.slice(0, 300));
    await p.selectOption('select[name=kind]', 'credit'); await p.click('#add'); const rows = await p.locator('#items .item').count(); if (rows !== 2) throw new Error('rows ' + rows);
    return 'credit 21,240 CGST / IGST 3,240 / debit note / add line';
  }],
  ['/purchase-order-generator/', async (p) => {
    let w = await p.locator('#sheet').innerText();
    if (!w.includes('Purchase Order') || !w.includes('₹32,800.00') || !w.includes('IGST') || !w.includes('₹5,904.00') || !w.includes('₹38,704.00') || !w.includes('PO-2026-001') || !w.includes('Thirty Eight Thousand Seven Hundred Four') || !w.includes('Deliver by')) throw new Error(w.slice(0, 400));
    await p.selectOption('#pos', '27'); w = await p.locator('#sheet').innerText(); if (!w.includes('SGST / UTGST') || !w.includes('₹2,952.00')) throw new Error('intra-state ' + w.slice(0, 300));
    await p.fill('textarea[name=ship]', 'Warehouse 3, Bhiwandi'); w = await p.locator('#sheet').innerText(); if (!w.includes('Warehouse 3, Bhiwandi')) throw new Error('ship to');
    return 'PO 32,800 + IGST 5,904 = 38,704 / CGST split / ship to';
  }],
  ['/cash-receipt-generator/', async (p) => {
    let w = await p.locator('#sheet').innerText();
    if (!w.includes('Receipt') || !w.includes('₹25,000.00') || !w.includes('Twenty Five Thousand') || !w.includes('UPI') || !w.includes('INV-2026-001') || !w.includes('Balance due') || !w.includes('₹4,500.00') || !w.includes('revenue stamp')) throw new Error(w.slice(0, 400));
    let note = await p.locator('#cashnote').innerText(); if (!note.includes('Article 53')) throw new Error('stamp note ' + note.slice(0, 80));
    await p.fill('input[name=prev]', '4500'); w = await p.locator('#sheet').innerText(); if (!w.includes('₹0.00') || !w.includes('Received earlier')) throw new Error('balance zero ' + w.slice(0, 300));
    await p.selectOption('select[name=mode]', 'Cash'); await p.fill('input[name=amt]', '250000'); note = await p.locator('#cashnote').innerText(); if (!note.includes('Section 186')) throw new Error('cash limit ' + note.slice(0, 80));
    await p.fill('input[name=amt]', '4000'); w = await p.locator('#sheet').innerText(); if (w.includes('revenue stamp') || !(await p.locator('#cashnote').isHidden())) throw new Error('no stamp under 5,000');
    await p.selectOption('select[name=mode]', 'Cheque'); w = await p.locator('#sheet').innerText(); if (!w.includes('Subject to realisation')) throw new Error('cheque note');
    return 'receipt 25,000, balance 4,500, stamp / zero balance / cash limit / under 5,000 / cheque';
  }],
  ['/offer-letter-generator/', async (p) => {
    await p.fill('input[name=co]', 'Acme Technologies Pvt Ltd'); await p.fill('input[name=cand]', 'Priya Nair'); await p.fill('input[name=desig]', 'Senior Analyst'); await p.fill('input[name=join]', '2027-01-04');
    let w = await p.locator('#sheet').innerText();
    if (!w.includes('Offer of employment as Senior Analyst') || !w.includes('₹12,00,000') || !w.includes('Twelve Lakh') || !w.includes('probation for 6 months') || !w.includes('60 days') || !w.includes('15 days') || !w.includes('4 January 2027') || !w.includes('₹11,40,000')) throw new Error(w.slice(0, 500));
    await p.fill('input[name=prob]', '0'); w = await p.locator('#sheet').innerText(); if (!w.includes('no probation period') || w.includes('15 days')) throw new Error('no probation ' + w.slice(0, 300));
    await p.fill('textarea[name=extra]', 'Laptop provided.\nRelocation allowance of 50,000.'); w = await p.locator('#sheet').innerText(); if (!w.includes('7. Other terms') || !w.includes('Relocation allowance')) throw new Error('extra terms');
    return 'CTC 12,00,000 in words / probation and notice / extra terms';
  }],
  ['/experience-letter-generator/', async (p) => {
    await p.fill('input[name=co]', 'Acme Technologies Pvt Ltd'); await p.fill('input[name=emp]', 'Priya Nair'); await p.fill('input[name=desig]', 'Senior Analyst');
    let w = await p.locator('#sheet').innerText();
    if (!w.includes('EXPERIENCE AND RELIEVING LETTER') || !w.includes('1 July 2022') || !w.includes('30 November 2026') || !w.includes('4 years and 5 months') || !w.includes('relieved from the services') || !w.includes('All dues have been settled') || !w.includes('Priya to be sincere')) throw new Error(w.slice(0, 500));
    await p.selectOption('select[name=kind]', 'exp'); w = await p.locator('#sheet').innerText(); if (!w.includes('EXPERIENCE CERTIFICATE') || w.includes('relieved from the services')) throw new Error('exp only');
    await p.selectOption('select[name=kind]', 'rel'); w = await p.locator('#sheet').innerText(); if (!w.includes('RELIEVING LETTER') || w.includes('sincere')) throw new Error('rel only');
    await p.fill('input[name=from]', '2026-11-15'); w = await p.locator('#sheet').innerText(); if (!w.includes('less than a month')) throw new Error('short tenure ' + w.slice(0, 300));
    await p.fill('input[name=from]', '2025-11-30'); w = await p.locator('#sheet').innerText(); if (!w.includes('a period of 1 year')) throw new Error('one year ' + w.slice(0, 300));
    return 'tenure 4 years 5 months / three kinds / edge tenures';
  }],
  ['/noc-letter-generator/', async (p) => {
    await p.fill('input[name=co]', 'Acme Technologies Pvt Ltd'); await p.fill('input[name=who]', 'Priya Nair'); await p.fill('input[name=to]', 'The Visa Officer');
    let w = await p.locator('#sheet').innerText(); if (!w.includes('NO OBJECTION CERTIFICATE') || !w.includes('travelling abroad') || !w.includes('The Visa Officer') || !w.includes('does not constitute a guarantee')) throw new Error(w.slice(0, 400));
    await p.selectOption('select[name=purpose]', 'tenant'); await p.fill('input[name=subject]', 'Flat 12, Lake View'); w = await p.locator('#sheet').innerText(); if (!w.includes('Flat 12, Lake View') || !w.includes('does not create any right')) throw new Error('tenant ' + w.slice(0, 300));
    await p.selectOption('select[name=purpose]', 'vehicle'); w = await p.locator('#sheet').innerText(); if (!w.includes('no claim or lien')) throw new Error('vehicle');
    await p.selectOption('select[name=purpose]', 'bank'); w = await p.locator('#sheet').innerText(); if (!w.includes('charge or mortgage')) throw new Error('bank');
    await p.selectOption('select[name=purpose]', 'other'); await p.fill('input[name=ptext]', 'installing a signboard'); w = await p.locator('#sheet').innerText(); if (!w.includes('installing a signboard')) throw new Error('other');
    return 'visa / tenant / vehicle / bank / other';
  }],
  ['/rent-agreement-generator/', async (p) => {
    await p.fill('input[name=ll]', 'Sunita Verma'); await p.fill('input[name=tn]', 'Rahul Sharma'); await p.fill('textarea[name=prem]', 'Flat 302, Sunrise Apartments, Pune');
    let w = await p.locator('#sheet').innerText(); let r = await p.locator('#rules').innerText();
    if (!w.includes('LEAVE AND LICENCE AGREEMENT') || !w.includes('eleven (11) months') || !w.includes('1 December 2026') || !w.includes('31 October 2027') || !w.includes('₹25,000') || !w.includes('Twenty Five Thousand') || !w.includes('₹50,000') || !w.includes('first six (6) months') || !w.includes('one (1) month\u2019s written notice') || !w.includes('Section 55') || !w.includes('Licensor')) throw new Error(w.slice(0, 600));
    if (!r.includes('Section 55') || !r.includes('No TDS')) throw new Error('rules ' + r.slice(0, 200));
    await p.selectOption('select[name=state]', 'KA'); w = await p.locator('#sheet').innerText(); r = await p.locator('#rules').innerText(); if (!w.includes('RENT AGREEMENT') || !w.includes('Tenant') || w.includes('Licensor') || !r.includes('outside compulsory registration')) throw new Error('KA ' + r.slice(0, 200));
    await p.fill('input[name=term]', '24'); r = await p.locator('#rules').innerText(); w = await p.locator('#sheet').innerText(); if (!r.includes('Registration required') || !w.includes('30 November 2028')) throw new Error('24 months ' + r.slice(0, 200));
    await p.fill('input[name=rent]', '60000'); r = await p.locator('#rules').innerText(); w = await p.locator('#sheet').innerText(); if (!r.includes('TDS applies') || !r.includes('2 per cent') || !w.includes('deduct tax at source')) throw new Error('TDS ' + r.slice(0, 200));
    await p.fill('input[name=lock]', '0'); w = await p.locator('#sheet').innerText(); if (w.includes('lock-in period')) throw new Error('lock-in removed');
    return 'MH leave and licence, dates, words, s.55 / KA rent agreement / 24 months registration / TDS above 50,000 / no lock-in';
  }],
  ['/epf-calculator/', async (p) => { let t = await p.locator('#out .stat.best b').innerText(); if (!/^₹\d,\d\d,\d\d,\d\d\d$/.test(t)) throw new Error('default ' + t); await p.fill('input[name=age]', '55'); await p.fill('input[name=g]', '0'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹3,04,651') throw new Error('3 years ' + t); const rows = await p.locator('#out table tbody tr').count(); if (rows !== 3) throw new Error('rows ' + rows); const r1 = await p.locator('#out table tbody tr').first().innerText(); if (!r1.includes('₹2,717') || !r1.includes('₹2,083')) throw new Error(r1); await p.selectOption('select[name=base]', 'cap'); t = await p.locator('#out .stat.best b').innerText(); if (t !== '₹2,31,700') throw new Error('capped ' + t); let pen = await p.locator('#out .stat').nth(3).innerText(); if (!pen.startsWith('₹0')) throw new Error('pension under 10 years ' + pen.slice(0, 20)); await p.fill('input[name=past]', '20'); pen = await p.locator('#out .stat').nth(3).innerText(); if (!pen.startsWith('₹8,929')) throw new Error('pension 23y + 2 ' + pen.slice(0, 20)); await p.fill('input[name=ret]', '57'); pen = await p.locator('#out .stat').nth(3).innerText(); if (!pen.startsWith('₹7,857')) throw new Error('no weightage before 58 ' + pen.slice(0, 20)); return '3y full 3,04,651 / capped 2,31,700 / pension 0, 8,929, 7,857'; }],
  ['/nps-calculator/', async (p) => { let t = await p.locator('#out .stat.best b').innerText(); if (!/^₹1,1\d,\d\d,\d\d\d$/.test(t)) throw new Error('default ' + t); await p.fill('input[name=age]', '58'); t = await p.locator('#out .stat.best b').innerText(); if (!/^₹1,33,33[67]$/.test(t)) throw new Error('2 years ' + t); const pen = await p.locator('#out .stat').nth(3).innerText(); if (!pen.startsWith('₹267')) throw new Error('pension ' + pen.slice(0, 20)); return '2y 1,33,33x / pension 267'; }],
  ['/bill-of-supply-generator/', async (p) => { let w = await p.locator('#sheet').innerText(); if (!w.includes('Bill of Supply') || !w.includes('not eligible to collect tax on supplies') || !w.includes('₹25,000.00') || w.includes('CGST')) throw new Error(w.slice(0, 300)); await p.selectOption('select[name=reason]', 'unreg'); w = await p.locator('#sheet').innerText(); if (!w.includes('not registered under GST')) throw new Error(w.slice(0, 200)); return 'composition + unregistered ok'; }],
  ['/quotation-generator/', async (p) => { let w = await p.locator('#sheet').innerText(); if (!w.includes('Quotation') || !w.includes('₹29,500.00') || !w.includes('CGST') || !w.includes('not a tax invoice')) throw new Error(w.slice(0, 300)); await p.selectOption('#pos', '07'); w = await p.locator('#sheet').innerText(); if (!w.includes('IGST') || !w.includes('₹4,500.00')) throw new Error(w.slice(0, 300)); return 'intra + inter ok'; }],
  ['/delivery-challan-generator/', async (p) => { let w = await p.locator('#sheet').innerText(); if (!w.includes('Delivery Challan') || !w.includes('ORIGINAL FOR CONSIGNEE') || !w.includes('₹25,000.00') || w.includes('CGST') || w.includes('IGST')) throw new Error(w.slice(0, 300)); await p.selectOption('select[name=purpose]', 'supply'); await p.selectOption('#pos', '27'); await p.selectOption('select[name=copy]', 'DUPLICATE FOR TRANSPORTER'); w = await p.locator('#sheet').innerText(); if (!w.includes('IGST') || !w.includes('₹4,500.00') || !w.includes('DUPLICATE FOR TRANSPORTER') || !w.includes('₹29,500.00')) throw new Error(w.slice(0, 400)); return 'job work + supply ok'; }],
  ['/shots/', async (p) => { const n = await p.locator('.card').count(); if (n < 6) throw new Error('shots ' + n); return n + ' shot(s)'; }],
  ['/shots/what-your-loan-really-costs/', async (p) => {
    const g = (id) => p.locator('#' + id).innerText();
    if ((await g('c-eff')) !== '19.20%' || (await g('c-red')) !== '16.24%' || (await g('c-emi')) !== '₹10,583') throw new Error('default ' + (await g('c-eff')) + ' ' + (await g('c-red')) + ' ' + (await g('c-emi')));
    if (!(await g('c-emilabel')).includes('₹81,000') || !(await g('c-note')).includes('16.24%')) throw new Error('labels');
    await p.selectOption('select[name=kind]', 'red'); await p.fill('input[name=r]', '12'); await p.fill('input[name=fee]', '1'); if ((await g('c-eff')) !== '13.47%' || (await g('c-red')) !== '12.00%' || (await g('c-emi')) !== '₹9,964') throw new Error('reducing ' + (await g('c-eff')) + ' ' + (await g('c-emi')));
    await p.fill('input[name=fee]', '0'); if ((await g('c-eff')) !== '12.68%' || !(await g('c-note')).includes('With no fee')) throw new Error('no fee ' + (await g('c-eff')));
    const src = await p.locator('#c-img').getAttribute('src'); if (!src || !src.startsWith('data:image/png')) throw new Error('card image');
    return '9% flat for 36 months with 2% fee: 19.20% (16.24% reducing), EMI 10,583 / 12% reducing 1% fee 13.47% / no fee 12.68%';
  }],
  ['/shots/one-lakh-five-years-scoreboard/', async (p) => {
    const g = (id) => p.locator('#' + id).innerText();
    if ((await g('c-top')) !== 'NSC' || (await g('c-topval')) !== '₹1,30,893' || (await g('c-gap')) !== '₹5,424') throw new Error('default ' + (await g('c-top')) + ' ' + (await g('c-topval')) + ' ' + (await g('c-gap')));
    let rows = await p.locator('#c-table tr').allInnerTexts(); if (rows.length !== 4 || !rows[0].includes('₹1,44,903') || !rows[1].includes('₹1,41,478') || !rows[1].includes('₹1,28,537') || !rows[2].includes('₹1,38,570') || !rows[3].includes('₹1,37,020') || !rows[3].includes('₹1,25,470')) throw new Error('rows ' + rows.join('|'));
    await p.check('input[name=senior]'); rows = await p.locator('#c-table tr').allInnerTexts(); if (rows.length !== 5 || !rows[2].includes('Senior Citizens') || !rows[2].includes('₹1,41,000') || !rows[2].includes('₹1,28,208')) throw new Error('senior ' + rows.join('|'));
    await p.selectOption('select[name=slab]', '0'); if ((await g('c-topval')) !== '₹1,44,903' || !(await g('c-note')).includes('no tax')) throw new Error('nil slab ' + (await g('c-topval')));
    await p.fill('input[name=fd]', '8'); if ((await g('c-top')) !== 'Bank FD' || (await g('c-topval')) !== '₹1,48,595') throw new Error('8 pct FD ' + (await g('c-top')) + ' ' + (await g('c-topval')));
    const src = await p.locator('#c-img').getAttribute('src'); if (!src || !src.startsWith('data:image/png')) throw new Error('card image');
    return '1L at 30%: NSC 1,30,893 leads, FD 1,28,537, TD 1,26,536, MIS 1,25,470; senior adds SCSS 1,28,208 in third place; nil slab 1,44,903; 8% FD leads at 1,48,595';
  }],
  ['/shots/what-your-fd-really-earns/', async (p) => {
    const g = (id) => p.locator('#' + id).innerText();
    if ((await g('c-real')) !== '-1.28%' || (await g('c-post')) !== '4.82%' || (await g('c-left')) !== '₹98,725') throw new Error('default ' + (await g('c-real')) + ' ' + (await g('c-post')) + ' ' + (await g('c-left')));
    const rows = await p.locator('#c-table tr').allInnerTexts(); if (rows.length !== 5 || !rows[0].includes('₹7,000') || !rows[1].includes('₹2,184') || !rows[4].includes('₹98,725')) throw new Error('rows ' + rows.join('|'));
    if (!(await g('c-note')).includes('loses purchasing power')) throw new Error('note');
    await p.selectOption('select[name=slab]', '0'); if ((await g('c-real')) !== '0.78%' || !(await g('c-note')).includes('keeps ahead')) throw new Error('nil slab ' + (await g('c-real')));
    await p.selectOption('select[name=slab]', '30'); await p.fill('input[name=i]', '4'); if ((await g('c-real')) !== '0.78%') throw new Error('4 pct inflation ' + (await g('c-real')));
    await p.fill('input[name=r]', '8'); await p.fill('input[name=i]', '6.17'); if ((await g('c-real')) !== '-0.63%') throw new Error('8 pct FD ' + (await g('c-real')));
    const src = await p.locator('#c-img').getAttribute('src'); if (!src || !src.startsWith('data:image/png')) throw new Error('card image');
    return '7% at 30% with 6.17% CPI: real -1.28%, post-tax 4.82%, 98,725 / nil slab 0.78% / 4% inflation 0.78% / 8% FD -0.63%';
  }],
  ['/shots/late-return-countdown-fy-2025-26/', async (p) => {
    const g = (id) => p.locator('#' + id).innerText();
    await p.fill('input[name=when]', '2026-12-01');
    if ((await g('c-days')) !== '30' || (await g('c-cost')) !== '₹5,000' || (await g('c-months')) !== '5') throw new Error('default ' + (await g('c-days')) + ' ' + (await g('c-cost')) + ' ' + (await g('c-months')));
    await p.fill('input[name=unpaid]', '50000'); if ((await g('c-cost')) !== '₹7,500') throw new Error('interest ' + (await g('c-cost')));
    const rows = await p.locator('#c-table tr').allInnerTexts(); if (rows.length !== 3 || !rows[0].includes('1 December 2026') || !rows[1].includes('8 December 2026') || !rows[2].includes('31 December 2026 (last date)') || !rows[2].includes('₹7,500')) throw new Error('rows ' + rows.join('|'));
    await p.selectOption('select[name=band]', 'exempt'); if ((await g('c-cost')) !== '₹2,500') throw new Error('exempt band ' + (await g('c-cost')));
    await p.selectOption('select[name=band]', 'low'); if ((await g('c-cost')) !== '₹3,500') throw new Error('low band ' + (await g('c-cost')));
    await p.fill('input[name=when]', '2026-11-30'); if ((await g('c-months')) !== '4' || (await g('c-cost')) !== '₹3,000') throw new Error('four months ' + (await g('c-cost')));
    await p.fill('input[name=when]', '2027-01-15'); if ((await g('c-days')) !== 'Closed' || !(await g('c-note')).includes('updated return')) throw new Error('closed');
    await p.fill('input[name=when]', '2026-07-15'); if ((await g('c-days')) !== '169' || (await g('c-cost')) !== '₹0' || (await g('c-months')) !== '0') throw new Error('on time ' + (await g('c-days')));
    const src = await p.locator('#c-img').getAttribute('src'); if (!src || !src.startsWith('data:image/png')) throw new Error('card image');
    return '30 days / 5 months 5,000 / interest 7,500 / bands / 4 months / closed / on time 169';
  }],
  ['/shots/ctc-in-one-card-fy-2026-27/', async (p) => {
    const inhand = () => p.locator('#c-inhand').innerText();
    let t = await inhand(); if (t !== '₹90,200') throw new Error('12L MH new ' + t);
    if ((await p.locator('#c-pct').innerText()) !== '90%' || (await p.locator('#c-days').innerText()) !== '0') throw new Error('12L pct or days');
    await p.fill('input[name=ctc]', '2400000'); t = await inhand(); if (t !== '₹1,58,721') throw new Error('24L MH new ' + t);
    if ((await p.locator('#c-days').innerText()) !== '40') throw new Error('24L tax days ' + (await p.locator('#c-days').innerText()));
    const legend = await p.locator('#c-legend li').allInnerTexts(); if (legend.length !== 5 || !legend[1].includes('₹2,62,548')) throw new Error('legend ' + legend.join('|'));
    await p.selectOption('select[name=regime]', 'old'); t = await inhand(); if (t !== '₹1,42,710') throw new Error('24L MH old ' + t);
    await p.selectOption('select[name=regime]', 'new'); await p.selectOption('select[name=state]', 'NONE'); t = await inhand(); if (t !== '₹1,58,921') throw new Error('24L no PT ' + t);
    const src = await p.locator('#c-img').getAttribute('src'); if (!src || !src.startsWith('data:image/png')) throw new Error('card image missing');
    const dl = await p.locator('#c-download').getAttribute('href'); if (dl !== src) throw new Error('download link');
    const note = await p.locator('#c-note').innerText(); if (!note.includes('₹2,30,400')) throw new Error('PF both shares ' + note.slice(0, 80));
    return '12L 90,200 90% / 24L 1,58,721 40 days / old 1,42,710 / no PT 1,58,921 / card';
  }],
  ['/shots/money-rules-quiz-fy-2026-27/', async (p) => {
    const KEY = ['₹12,75,000', '₹25,000', '7.1%', '20%', '₹1,25,000', '₹75,000', '31 December 2026', '₹5,000', '70', 'Odisha'];
    const play = async (wrongFirst) => { for (let i = 0; i < KEY.length; i++) { if (i === 0 && wrongFirst) { await p.locator('.opt').filter({ hasNotText: KEY[0] }).first().click(); } else await p.locator('.opt', { hasText: KEY[i] }).first().click(); if (await p.locator('#q-explain').isHidden()) throw new Error('no explanation after answer ' + (i + 1)); await p.click('#q-next'); } return p.locator('#r-score').innerText(); };
    let s = await play(false); if (s !== '10') throw new Error('perfect run scored ' + s);
    const t = await p.locator('#r-title').innerText(); if (t !== 'CA material') throw new Error('verdict ' + t);
    const href = await p.locator('#r-download').getAttribute('href'); if (!href || !href.startsWith('data:image/png') || href.length < 5000) throw new Error('score card image missing');
    const dims = await p.locator('#r-img').evaluate((img) => [img.naturalWidth, img.naturalHeight]); if (dims[0] !== 1200 || dims[1] !== 630) throw new Error('card size ' + dims);
    await p.click('#r-again'); s = await play(true); if (s !== '9') throw new Error('one wrong scored ' + s);
    const misses = await p.locator('#r-review li.miss').count(); if (misses !== 1) throw new Error('misses ' + misses);
    return 'perfect 10, one wrong 9, card 1200x630';
  }],
  ['/about/', async () => 'ok'], ['/privacy/', async () => 'ok'], ['/terms/', async () => 'ok'],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
let failed = 0;
for (const [url, fn] of checks) {
  try {
    const r = await page.goto(base + url);
    if (r.status() !== 200) throw new Error('status ' + r.status());
    const out = await fn(page);
    await page.screenshot({ path: path.join(shots, url.replace(/\//g, '_') || '_home') + '.png' });
    console.log('PASS', url, out || '');
  } catch (e) { failed++; console.log('FAIL', url, e.message); }
}
// Mobile pass on two pages
const mob = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await mob.newPage();
await mp.goto(base + '/gst-invoice-generator/');
const overflow = await mp.evaluate(() => { const w = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > w + 1).map((el) => el.tagName + '.' + el.className).slice(0, 5); return document.documentElement.scrollWidth > w + 1 ? bad : null; });
if (overflow) { failed++; console.log('FAIL mobile overflow on invoice page', overflow); } else console.log('PASS mobile no horizontal overflow');
await mp.goto(base + '/shots/late-return-countdown-fy-2025-26/');
const overflow6 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow6) { failed++; console.log('FAIL mobile overflow on the countdown page'); } else console.log('PASS mobile no horizontal overflow on the countdown page');
await mp.goto(base + '/shots/what-your-loan-really-costs/');
const overflow9 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow9) { failed++; console.log('FAIL mobile overflow on the loan cost shot'); } else console.log('PASS mobile no horizontal overflow on the loan cost shot');
await mp.goto(base + '/shots/one-lakh-five-years-scoreboard/');
const overflow8 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow8) { failed++; console.log('FAIL mobile overflow on the scoreboard shot'); } else console.log('PASS mobile no horizontal overflow on the scoreboard shot');
await mp.goto(base + '/shots/what-your-fd-really-earns/');
const overflow7 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow7) { failed++; console.log('FAIL mobile overflow on the FD real return page'); } else console.log('PASS mobile no horizontal overflow on the FD real return page');
await mp.goto(base + '/shots/ctc-in-one-card-fy-2026-27/');
const overflow5 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow5) { failed++; console.log('FAIL mobile overflow on the CTC card page'); } else console.log('PASS mobile no horizontal overflow on the CTC card page');
await mp.goto(base + '/shots/money-rules-quiz-fy-2026-27/');
const overflow4 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow4) { failed++; console.log('FAIL mobile overflow on the quiz page'); } else console.log('PASS mobile no horizontal overflow on the quiz page');
await mp.goto(base + '/delivery-challan-generator/');
const overflow3 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow3) { failed++; console.log('FAIL mobile overflow on delivery challan page'); } else console.log('PASS mobile no horizontal overflow on delivery challan page');
for (const u of ['/simple-interest-calculator/', '/compound-interest-calculator/', '/promissory-note-generator/', '/personal-loan-calculator/', '/loan-agreement-generator/', '/post-office-rd-calculator/', '/car-loan-calculator/', '/kisan-vikas-patra-calculator/', '/post-office-time-deposit-calculator/', '/post-office-mis-calculator/', '/nsc-calculator/', '/scss-calculator/', '/sukanya-samriddhi-calculator/', '/form-15g-15h-eligibility-checker/', '/partner-remuneration-calculator/', '/tds-rate-finder/', '/tcs-calculator/', '/leave-encashment-calculator/', '/advance-tax-calculator/', '/gst-composition-scheme-calculator/', '/fd-laddering-calculator/', '/gst-late-fee-and-interest-calculator/', '/goal-planner-calculator/', '/emi-calculator-with-prepayment/', '/term-insurance-cover-calculator/', '/capital-gains-calculator-property/', '/capital-gains-calculator-debt-funds/', '/retirement-corpus-calculator/', '/inflation-calculator/', '/home-loan-eligibility-calculator/', '/loan-prepayment-vs-investment-calculator/', '/credit-note-generator/', '/purchase-order-generator/', '/cash-receipt-generator/', '/offer-letter-generator/', '/experience-letter-generator/', '/noc-letter-generator/', '/rent-agreement-generator/']) {
  await mp.goto(base + u);
  const o = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  if (o) { failed++; console.log('FAIL mobile overflow on ' + u); } else console.log('PASS mobile no horizontal overflow on ' + u);
}
await mp.goto(base + '/in-hand-salary-calculator/');
const overflow2 = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow2) { failed++; console.log('FAIL mobile overflow on in-hand salary page'); } else console.log('PASS mobile no horizontal overflow on in-hand salary page');
await mp.screenshot({ path: path.join(shots, '_mobile_inhand.png'), fullPage: false });
await mp.goto(base + '/rent-receipt-generator/'); await mp.fill('input[name=tenant]', 'A'); await mp.fill('input[name=landlord]', 'B'); await mp.click('#go');
await mp.emulateMedia({ media: 'print' });
// A hidden ancestor leaves an element with no client rects, so this catches the sheet being inside a hidden form.
const printOk = await mp.evaluate(() => { const visible = (sel) => document.querySelector(sel).getClientRects().length > 0; return !visible('.nav') && !visible('h1') && visible('#sheet') && visible('.receipt') && document.querySelectorAll('.receipt').length === 12; });
if (!printOk) { failed++; console.log('FAIL print stylesheet'); } else console.log('PASS print stylesheet hides chrome and keeps receipts');
for (const u of ['/offer-letter-generator/', '/experience-letter-generator/', '/noc-letter-generator/', '/rent-agreement-generator/', '/loan-agreement-generator/', '/promissory-note-generator/']) {
  await mp.emulateMedia({ media: 'screen' }); await mp.goto(base + u); await mp.emulateMedia({ media: 'print' });
  const ok = await mp.evaluate(() => { const visible = (sel) => { const el = document.querySelector(sel); return !!el && el.getClientRects().length > 0; }; return !visible('.nav') && !visible('h1') && !visible('.actions') && !visible('.tool-note') && visible('#sheet') && document.querySelector('#sheet').innerText.length > 200; });
  if (!ok) { failed++; console.log('FAIL print view of ' + u); } else console.log('PASS print view shows only the letter on ' + u);
}
await mp.emulateMedia({ media: 'screen' });
await mp.emulateMedia({ media: 'screen' });
await mp.goto(base + '/delivery-challan-generator/'); await mp.emulateMedia({ media: 'print' });
const challanPrint = await mp.evaluate(() => { const visible = (sel) => document.querySelector(sel).getClientRects().length > 0; return !visible('#items') && !visible('.nav') && visible('#sheet') && visible('#sheet table'); });
if (!challanPrint) { failed++; console.log('FAIL print view of the delivery challan'); } else console.log('PASS print view hides the challan form and shows the sheet');
await mp.emulateMedia({ media: 'screen' });
await mp.screenshot({ path: path.join(shots, '_mobile_invoice.png'), fullPage: false });
await mp.goto(base + '/');
await mp.screenshot({ path: path.join(shots, '_mobile_home.png'), fullPage: false });
await browser.close(); server.close();
if (errors.length) { console.log('Console/page errors:', errors); failed++; }
console.log(failed ? `${failed} failure(s)` : 'All checks passed');
process.exit(failed ? 1 : 0);
