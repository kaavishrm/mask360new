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
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  try { await stat(file); res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); res.end(await readFile(file)); } catch { res.writeHead(404); res.end('nf'); }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port; const base = `http://127.0.0.1:${port}`;
await mkdir(shots, { recursive: true });

const best = (p) => p.locator('#out .stat.best b').innerText();
const checks = [
  ['/', async (p) => { const n = await p.locator('.card').count(); if (n < 7) throw new Error('home cards ' + n); return n + ' cards'; }],
  ['/prorated-rent-calculator/', async (p) => {
    let t = await best(p); if (t !== '$725.81') throw new Error('actual days ' + t);
    const stats = await p.locator('#out .stat b').allInnerTexts(); if (stats[1] !== '$750.00' || stats[2] !== '$739.73') throw new Error('other methods ' + stats);
    await p.click('label[for=k2]'); await p.fill('input[name=date]', '2026-12-10'); t = await best(p); if (t !== '$483.87') throw new Error('move-out ' + t);
    await p.click('label[for=k1]'); await p.fill('input[name=date]', '2027-02-10'); t = await best(p); if (t !== '$1,017.86') throw new Error('february ' + t);
    await p.selectOption('select[name=due]', '15'); await p.fill('input[name=date]', '2026-12-20'); t = await best(p); if (t !== '$1,258.06') throw new Error('due on 15th ' + t);
    return 'Dec 17 725.81 / out Dec 10 483.87 / Feb 1,017.86 / due 15th 1,258.06';
  }],
  ['/security-deposit-return-deadline-calculator/', async (p) => {
    const run = async (st, term, out) => { await p.selectOption('#state', st); await p.fill('input[name=term]', term); await p.fill('input[name=out]', out); return best(p); };
    let t = await run('NY', '2026-10-31', '2026-11-01'); if (t !== 'November 15, 2026') throw new Error('NY ' + t);
    t = await run('FL', '2026-10-31', '2026-10-31'); if (t !== 'November 15, 2026') throw new Error('FL ' + t);
    const fl = await p.locator('#out table tbody tr').nth(1).innerText(); if (!fl.includes('30 days') || !fl.includes('November 30, 2026')) throw new Error('FL claim notice ' + fl);
    t = await run('OH', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('OH later of two ' + t);
    t = await run('OH', '2026-11-05', '2026-11-02'); if (t !== 'December 5, 2026') throw new Error('OH termination later ' + t);
    t = await run('NC', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('NC ' + t);
    const nc = await p.locator('#out table tbody tr').nth(1).innerText(); if (!nc.includes('60 days') || !nc.includes('January 1, 2027')) throw new Error('NC final accounting ' + nc);
    const cite = await p.locator('#out .tiny').innerText(); if (!cite.includes('§ 42-52') || !cite.includes('2026-11-21')) throw new Error('citation ' + cite.slice(0, 120));
    t = await run('CA', '2026-10-31', '2026-11-01'); if (t !== 'November 22, 2026') throw new Error('CA 21 days ' + t);
    t = await run('PA', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('PA earlier-of ' + t);
    t = await run('IL', '2026-10-31', '2026-11-01'); if (t !== 'December 1, 2026') throw new Error('IL statement ' + t);
    const il = await p.locator('#out table tbody tr').nth(1).innerText(); if (!il.includes('45 days') || !il.includes('December 16, 2026')) throw new Error('IL 45 from vacating ' + il);
    t = await run('GA', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('GA possession ' + t);
    t = await run('NJ', '2026-10-31', '2026-11-05'); if (t !== 'November 30, 2026') throw new Error('NJ termination ' + t);
    t = await run('TX', '2026-10-31', '2026-11-01'); if (t !== 'December 1, 2026') throw new Error('TX surrender ' + t);
    const txNote = await p.locator('#out .note').first().innerText(); if (!txNote.includes('forwarding address')) throw new Error('TX note missing');
    await p.fill('input[name=fwd]', '2026-12-15'); t = await best(p); if (t !== 'December 15, 2026') throw new Error('TX address later ' + t);
    await p.fill('input[name=fwd]', '');
    t = await run('WA', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('WA later-of ' + t);
    t = await run('MA', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('MA termination ' + t);
    t = await run('AZ', '2026-10-31', '2026-11-02'); if (t !== 'November 20, 2026') throw new Error('AZ 14 business days from Monday Nov 2 ' + t);
    const az = await p.locator('#out table tbody tr').first().innerText(); if (!az.includes('14 business days')) throw new Error('AZ row ' + az);
    t = await run('AZ', '2026-11-06', '2026-11-06'); if (t !== 'November 26, 2026') throw new Error('AZ from Friday Nov 6 ' + t);
    t = await run('MI', '2026-10-31', '2026-11-01'); if (t !== 'November 30, 2026') throw new Error('MI ' + t);
    const mi = await p.locator('#out table tbody tr').allInnerTexts(); if (mi.length !== 3 || !mi[0].includes('November 4, 2026') || !mi[2].includes('December 15, 2026')) throw new Error('MI rows ' + mi);
    if ((await p.locator('#out table tbody tr.tenant').count()) !== 1) throw new Error('MI tenant row');
    t = await run('VA', '2026-10-31', '2026-11-02'); if (t !== 'December 17, 2026') throw new Error('VA 45 ' + t);
    const va = await p.locator('#out table tbody tr').nth(1).innerText(); if (!va.includes('60 days') || !va.includes('January 1, 2027')) throw new Error('VA extra 15 ' + va);
    t = await run('CO', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('CO one month ' + t);
    t = await run('CO', '2026-01-31', '2026-01-31'); if (t !== 'February 28, 2026') throw new Error('CO month clamp ' + t);
    const co = await p.locator('#out table tbody tr').first().innerText(); if (!co.includes('one month')) throw new Error('CO row ' + co);
    t = await run('MD', '2026-10-31', '2026-11-02'); if (t !== 'December 15, 2026') throw new Error('MD 45 from end ' + t);
    t = await run('TN', '2026-10-31', '2026-11-01'); if (t !== 'No fixed deadline') throw new Error('TN ' + t);
    const tn = await p.locator('#out table tbody tr').first().innerText(); if (!tn.includes('December 1, 2026')) throw new Error('TN discovery cutoff ' + tn);
    t = await run('IN', '2026-10-31', '2026-11-02'); if (t !== 'December 17, 2026') throw new Error('IN 45 ' + t);
    const inNote = await p.locator('#out .note').first().innerText(); if (!inNote.includes('forwarding address')) throw new Error('IN note missing');
    await p.fill('input[name=fwd]', '2026-12-20'); t = await best(p); if (t !== 'December 20, 2026') throw new Error('IN address later ' + t);
    const inNote2 = await p.locator('#out .note').first().innerText(); if (!inNote2.includes('45 days from') || !inNote2.includes('December 17, 2026')) throw new Error('IN late-address note ' + inNote2);
    await p.fill('input[name=fwd]', '');
    t = await run('MO', '2026-10-31', '2026-11-03'); if (t !== 'November 30, 2026') throw new Error('MO termination ' + t);
    const mo = await p.locator('#out .tiny').innerText(); if (!mo.includes('535.300') || !mo.includes('2026-11-23')) throw new Error('MO citation ' + mo.slice(0, 120));
    t = await run('MN', '2026-10-31', '2026-11-01'); if (t !== 'November 21, 2026') throw new Error('MN 3 weeks ' + t);
    await p.fill('input[name=fwd]', '2026-11-25'); t = await best(p); if (t !== 'November 25, 2026') throw new Error('MN address later ' + t); await p.fill('input[name=fwd]', '');
    t = await run('OR', '2026-10-31', '2026-11-02'); if (t !== 'December 3, 2026') throw new Error('OR 31 later-of ' + t);
    t = await run('NV', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('NV 30 from termination ' + t);
    t = await run('CT', '2026-10-31', '2026-11-02'); if (t !== 'November 21, 2026') throw new Error('CT 21 ' + t);
    const ctNote = await p.locator('#out .note').first().innerText(); if (!ctNote.includes('15 days after')) throw new Error('CT note ' + ctNote);
    await p.fill('input[name=fwd]', '2026-11-10'); t = await best(p); if (t !== 'November 25, 2026') throw new Error('CT 15 after address ' + t);
    await p.fill('input[name=fwd]', '2026-11-03'); t = await best(p); if (t !== 'November 21, 2026') throw new Error('CT early address ' + t); await p.fill('input[name=fwd]', '');
    t = await run('SC', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('SC ' + t);
    const sc = await p.locator('#out .tiny').innerText(); if (!sc.includes('27-40-410') || !sc.includes('2026-12-04')) throw new Error('SC cite ' + sc.slice(0, 120));
    t = await run('WI', '2026-10-31', '2026-11-02'); if (t !== 'November 21, 2026') throw new Error('WI 21 from termination ' + t);
    t = await run('KY', '2026-10-31', '2026-11-02'); if (t !== 'No fixed deadline') throw new Error('KY ' + t);
    const ky = await p.locator('#out table tbody tr').allInnerTexts(); if (ky.length !== 2 || !ky[0].includes('December 2, 2026') || !ky[1].includes('January 1, 2027') || (await p.locator('#out table tbody tr.tenant').count()) !== 1) throw new Error('KY rows ' + ky.join('|'));
    t = await run('LA', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('LA one month ' + t);
    t = await run('AL', '2026-10-31', '2026-11-02'); if (t !== 'January 1, 2027') throw new Error('AL 60 later-of ' + t);
    t = await run('OK', '2026-10-31', '2026-11-02'); if (t !== 'December 17, 2026') throw new Error('OK 45 ' + t);
    const ok = await p.locator('#out .tiny').innerText(); if (!ok.includes('§ 115') || !ok.includes('2026-12-05')) throw new Error('OK cite ' + ok.slice(0, 120));
    t = await run('KS', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('KS 30 later-of ' + t);
    const ks = await p.locator('#out .tiny').innerText(); if (!ks.includes('58-2550') || !ks.includes('2026-12-21')) throw new Error('KS cite ' + ks.slice(0, 120));
    t = await run('IA', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('IA 30 from termination ' + t);
    await p.fill('input[name=fwd]', '2026-11-10'); t = await best(p); if (t !== 'December 10, 2026') throw new Error('IA 30 after address ' + t); await p.fill('input[name=fwd]', '');
    t = await run('AR', '2026-10-31', '2026-11-02'); if (t !== 'January 1, 2027') throw new Error('AR 60 ' + t);
    t = await run('MS', '2026-10-31', '2026-11-02'); if (t !== 'December 17, 2026') throw new Error('MS 45 ' + t);
    t = await run('UT', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('UT 30 from vacating ' + t);
    const ut = await p.locator('#out table tbody tr').nth(1).innerText(); if (!ut.includes('five business days') || !ut.includes('December 2, 2026')) throw new Error('UT notice step ' + ut);
    t = await run('NM', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('NM 30 later-of ' + t);
    t = await run('NE', '2026-10-31', '2026-11-02'); if (t !== 'November 14, 2026') throw new Error('NE 14 from termination ' + t);
    t = await run('ID', '2026-10-31', '2026-11-02'); if (t !== 'November 23, 2026') throw new Error('ID 21 from surrender ' + t);
    const id2 = await p.locator('#out table tbody tr').nth(1).innerText(); if (!id2.includes('30 days') || !id2.includes('December 2, 2026')) throw new Error('ID outer limit ' + id2);
    t = await run('HI', '2026-10-31', '2026-11-02'); if (t !== 'November 14, 2026') throw new Error('HI 14 ' + t);
    const hi = await p.locator('#out .tiny').innerText(); if (!hi.includes('521-44') || !hi.includes('2026-12-22')) throw new Error('HI cite ' + hi.slice(0, 120));
    t = await run('WV', '2026-10-31', '2026-11-02'); if (t !== 'December 30, 2026') throw new Error('WV 60 from termination ' + t);
    const wv = await p.locator('#out table tbody tr').nth(1).innerText(); if (!wv.includes('75 days') || !wv.includes('January 14, 2027')) throw new Error('WV 15 more days ' + wv);
    t = await run('ME', '2026-10-31', '2026-11-02'); if (t !== 'November 23, 2026') throw new Error('ME 21 later-of ' + t);
    t = await run('NH', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('NH 30 ' + t);
    t = await run('RI', '2026-10-31', '2026-11-02'); if (t !== 'November 22, 2026') throw new Error('RI 20 ' + t);
    await p.fill('input[name=fwd]', '2026-11-10'); t = await best(p); if (t !== 'November 30, 2026') throw new Error('RI 20 after address ' + t); await p.fill('input[name=fwd]', '');
    t = await run('MT', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('MT 30 earlier-of ' + t);
    t = await run('DE', '2026-10-31', '2026-11-02'); if (t !== 'November 20, 2026') throw new Error('DE 20 ' + t);
    const de = await p.locator('#out table tbody tr').nth(1).innerText(); if (!de.includes('Object in writing') || !de.includes('November 30, 2026')) throw new Error('DE objection step ' + de);
    t = await run('AK', '2026-10-31', '2026-11-02'); if (t !== 'November 16, 2026') throw new Error('AK 14 later-of ' + t);
    const ak = await p.locator('#out table tbody tr').nth(1).innerText(); if (!ak.includes('30 days') || !ak.includes('December 2, 2026')) throw new Error('AK outer limit ' + ak);
    t = await run('ND', '2026-10-31', '2026-11-02'); if (t !== 'December 2, 2026') throw new Error('ND 30 ' + t);
    t = await run('SD', '2026-10-31', '2026-11-02'); if (t !== 'November 21, 2026') throw new Error('SD 21 ' + t);
    await p.fill('input[name=fwd]', '2026-11-10'); t = await best(p); if (t !== 'December 1, 2026') throw new Error('SD 21 after address ' + t); await p.fill('input[name=fwd]', '');
    t = await run('VT', '2026-10-31', '2026-11-02'); if (t !== 'November 16, 2026') throw new Error('VT 14 from vacating ' + t);
    t = await run('WY', '2026-10-31', '2026-11-02'); if (t !== 'November 30, 2026') throw new Error('WY 30 ' + t);
    await p.fill('input[name=fwd]', '2026-11-20'); t = await best(p); if (t !== 'December 5, 2026') throw new Error('WY 15 after address ' + t); await p.fill('input[name=fwd]', '');
    const wy = await p.locator('#out table tbody tr').nth(1).innerText(); if (!wy.includes('60 days') || !wy.includes('December 30, 2026')) throw new Error('WY damage extension ' + wy);
    const n = await p.locator('#state option').count(); if (n !== 50) throw new Error('states ' + n);
    return 'NY 14d / FL 15d+30d / OH later-of / NC 30d+60d / CA 21d / PA earlier-of / IL 30d+45d / GA / NJ / TX address rule / WA / MA / AZ 14 business days / MI 4+30+45 / VA 45+60 / CO month / MD / TN none / IN address / MO / KS demand / IA address + 30 / AR 60 / MS 45 / UT 30 + notice / NM / NE 14 / ID 21 + 30 / HI 14 / WV 60 + 15 / ME 21 / NH 30 / RI 20 + address / MT earlier-of / DE 20 + 10 / AK 14 + 30 / ND 30 / SD 21 + address / VT 14 / WY 30 or 15 + 30, 50 states cited';
  }],
  ['/late-rent-fee-checker/', async (p) => {
    const set = async (o) => { for (const [k, v] of Object.entries(o)) { if (k === 'state' || k === 'period' || k === 'units') await p.selectOption('select[name=' + k + ']', v); else await p.fill('input[name=' + k + ']', v); } return best(p); };
    const stats = () => p.locator('#out .stat b').allInnerTexts();
    const verdict = () => p.locator('#verdict').innerText();
    let t = await set({ state: 'TX', rent: '1500', period: 'm', due: '2026-11-01', paid: '2026-11-10', fee: '100', unpaid: '1500', units: '4' });
    let st = await stats(); if (t !== '$100.00' || st[1] !== '$180.00' || st[2] !== 'November 4, 2026' || st[3] !== '9') throw new Error('TX ' + st);
    if (!(await p.locator('#units-wrap').isVisible())) throw new Error('TX units hidden');
    t = await set({ units: '5' }); st = await stats(); if (st[1] !== '$150.00') throw new Error('TX 10 percent ' + st);
    t = await set({ paid: '2026-11-03', units: '4' }); if (t !== '$0.00' || !(await verdict()).includes('before November 4, 2026')) throw new Error('TX two full days ' + t);
    t = await set({ state: 'NY', paid: '2026-11-10' }); st = await stats(); if (t !== '$50.00' || st[1] !== '$50.00' || st[2] !== 'November 7, 2026' || !(await verdict()).includes('above the New York cap')) throw new Error('NY ' + t + ' ' + st);
    if (await p.locator('#units-wrap').isVisible()) throw new Error('NY units shown');
    t = await set({ state: 'NC' }); st = await stats(); if (t !== '$75.00' || st[2] !== 'November 6, 2026') throw new Error('NC ' + st);
    t = await set({ period: 'w', rent: '300', unpaid: '300' }); st = await stats(); if (st[1] !== '$15.00') throw new Error('NC weekly ' + st);
    t = await set({ state: 'CO', period: 'm', rent: '1500', unpaid: '1500' }); st = await stats(); if (t !== '$75.00' || st[2] !== 'November 8, 2026') throw new Error('CO ' + st);
    t = await set({ unpaid: '500' }); st = await stats(); if (st[1] !== '$50.00') throw new Error('CO floor ' + st);
    t = await set({ state: 'MA', unpaid: '1500' }); st = await stats(); if (t !== '$0.00' || st[1] !== 'No cap' || st[2] !== 'December 1, 2026') throw new Error('MA thirty days ' + st);
    t = await set({ state: 'MD' }); st = await stats(); if (t !== '$75.00' || st[2] !== 'No grace period') throw new Error('MD ' + st);
    t = await set({ state: 'VA' }); st = await stats(); if (t !== '$100.00' || st[1] !== '$150.00') throw new Error('VA ' + st);
    t = await set({ unpaid: '500' }); if (t !== '$50.00') throw new Error('VA remaining balance ' + t);
    t = await set({ state: 'TN', unpaid: '1500' }); st = await stats(); if (t !== '$100.00' || st[1] !== '$150.00' || st[2] !== 'November 6, 2026') throw new Error('TN ' + st);
    t = await set({ paid: '2026-11-05' }); if (t !== '$0.00') throw new Error('TN grace ' + t);
    t = await set({ state: 'NJ', paid: '2026-11-10' }); st = await stats(); if (t !== '$100.00' || st[1] !== 'No cap' || st[2] !== 'November 7, 2026' || !(await verdict()).includes('covered group')) throw new Error('NJ ' + st);
    t = await set({ state: 'AZ' }); st = await stats(); if (t !== '$100.00' || st[1] !== 'No cap' || st[2] !== 'No grace period') throw new Error('AZ ' + st);
    t = await set({ state: 'WA' }); st = await stats(); if (t !== '$100.00' || st[1] !== 'No cap' || st[2] !== 'November 7, 2026') throw new Error('WA ' + st);
    t = await set({ paid: '2026-11-06' }); if (t !== '$0.00') throw new Error('WA within five days ' + t);
    t = await set({ state: 'CA', paid: '2026-11-10' }); if (t !== '$100.00' || !(await verdict()).includes('No statewide statute')) throw new Error('CA ' + t);
    const cite = await p.locator('#out .tiny').innerText(); if (!cite.includes('2026-11-23') || !cite.includes('secondary-source')) throw new Error('CA source ' + cite.slice(0, 120));
    t = await set({ state: 'MN' }); st = await stats(); if (t !== '$100.00' || st[1] !== '$120.00' || st[2] !== 'No grace period') throw new Error('MN 8 pct ' + st);
    t = await set({ state: 'NV' }); st = await stats(); if (t !== '$75.00' || st[1] !== '$75.00' || st[2] !== 'November 4, 2026') throw new Error('NV 5 pct, 3 days ' + st);
    t = await set({ state: 'CT' }); st = await stats(); if (t !== '$0.00' || st[1] !== '$50.00' || st[2] !== 'November 11, 2026') throw new Error('CT grace ' + st);
    t = await set({ paid: '2026-11-12' }); if (t !== '$50.00') throw new Error('CT cap ' + t);
    t = await set({ period: 'w', rent: '300', unpaid: '300' }); st = await stats(); if (st[1] !== '$15.00' || st[2] !== 'November 6, 2026') throw new Error('CT weekly ' + st);
    t = await set({ state: 'OR', period: 'm', rent: '1500', unpaid: '1500', paid: '2026-11-10' }); st = await stats(); if (t !== '$100.00' || st[1] !== 'One of three' || st[2] !== 'November 5, 2026') throw new Error('OR ' + st);
    const orV = await verdict(); if (!orV.includes('five-day period') || !orV.includes('$75.00 for 1 period')) throw new Error('OR verdict ' + orV);
    t = await set({ state: 'SC' }); if (!(await verdict()).includes('No statewide statute')) throw new Error('SC none');
    t = await set({ state: 'WI' }); st = await stats(); if (t !== '$100.00' || st[1] !== 'No cap' || st[2] !== 'No grace period' || !(await verdict()).includes('sets no cap')) throw new Error('WI ' + st);
    for (const sc2 of ['KY', 'LA', 'AL', 'OK']) { await set({ state: sc2 }); if (!(await verdict()).includes('No statewide statute')) throw new Error(sc2 + ' none'); }
    t = await set({ state: 'IA', rent: '1500', period: 'm', due: '2026-11-01', paid: '2026-11-10', fee: '100', unpaid: '1500' }); st = await stats(); if (t !== '$100.00' || st[1] !== '$100.00' || st[2] !== 'No grace period' || st[3] !== '9') throw new Error('IA over 700 ' + st);
    t = await set({ rent: '600', unpaid: '600' }); st = await stats(); if (t !== '$60.00' || st[1] !== '$60.00') throw new Error('IA 700 or less ' + st);
    t = await set({ paid: '2026-11-03' }); st = await stats(); if (t !== '$24.00' || st[1] !== '$24.00' || !(await verdict()).includes('above the Iowa cap')) throw new Error('IA two days ' + st);
    t = await set({ state: 'UT', rent: '1500', unpaid: '1500', paid: '2026-11-10' }); st = await stats(); if (t !== '$100.00' || st[1] !== '$150.00' || st[2] !== 'No grace period') throw new Error('UT 10 pct ' + st);
    t = await set({ rent: '600', unpaid: '600' }); st = await stats(); if (t !== '$75.00' || st[1] !== '$75.00') throw new Error('UT 75 floor ' + st);
    await set({ rent: '1500', unpaid: '1500' });
    for (const sc3 of ['KS', 'AR', 'MS']) { await set({ state: sc3 }); if (!(await verdict()).includes('No statewide statute')) throw new Error(sc3 + ' none'); }
    t = await set({ state: 'NM', rent: '1500', unpaid: '1500', paid: '2026-11-10', fee: '100' }); st = await stats(); if (t !== '$75.00' || st[1] !== '$75.00' || st[2] !== 'No grace period' || !(await verdict()).includes('above the New Mexico cap')) throw new Error('NM 5 pct ' + st);
    t = await set({ state: 'HI' }); st = await stats(); if (t !== '$100.00' || st[1] !== '$120.00' || st[2] !== 'No grace period') throw new Error('HI 8 pct ' + st);
    for (const sc4 of ['NE', 'ID', 'WV']) { await set({ state: sc4 }); if (!(await verdict()).includes('No statewide statute')) throw new Error(sc4 + ' none'); }
    t = await set({ state: 'ME', rent: '1500', unpaid: '1500', paid: '2026-11-10', fee: '100' }); st = await stats(); if (t !== '$0.00' || st[1] !== '$60.00' || st[2] !== 'November 17, 2026') throw new Error('ME 15 days ' + st);
    t = await set({ paid: '2026-11-20' }); st = await stats(); if (t !== '$60.00' || !(await verdict()).includes('above the Maine cap')) throw new Error('ME 4 pct ' + st);
    t = await set({ state: 'DE', paid: '2026-11-10' }); st = await stats(); if (t !== '$75.00' || st[1] !== '$75.00' || st[2] !== 'November 7, 2026') throw new Error('DE 5 pct ' + st);
    t = await set({ paid: '2026-11-05' }); if (t !== '$0.00') throw new Error('DE five days ' + t);
    await set({ paid: '2026-11-10' });
    for (const sc5 of ['NH', 'RI', 'MT']) { await set({ state: sc5 }); if (!(await verdict()).includes('No statewide statute')) throw new Error(sc5 + ' none'); }
    for (const sc6 of ['AK', 'ND', 'SD', 'VT', 'WY']) { await set({ state: sc6 }); if (!(await verdict()).includes('No statewide statute')) throw new Error(sc6 + ' none'); }
    const n = await p.locator('#state option').count(); if (n !== 50) throw new Error('states ' + n);
    return 'TX 12/10 pct + 2 full days / NY 50 / NC 75, weekly 15 / CO 75, floor 50 / MA 30 days / MD / VA balance / TN grace / NJ business days / AZ / WA five days / CA none / IA per day / UT 10 pct or 75 / NM 5 pct / HI 8 pct / ME 4 pct after 15 days / DE 5 pct after 5 days / AK, ND, SD, VT, WY none, 50 states';
  }],
  ['/notice-to-vacate-date-calculator/', async (p) => {
    const set = async (o) => { for (const [k, v] of Object.entries(o)) { if (k === 'state' || k === 'who' || k === 'due') await p.selectOption('select[name=' + k + ']', v); else await p.fill('input[name=' + k + ']', v); } return best(p); };
    const stat = (i) => p.locator('#out .stat b').nth(i).innerText();
    let t = await set({ state: 'NY', who: 'tenant', date: '2026-11-27', due: '1', months: '18' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '1 month') throw new Error('NY tenant ' + t);
    t = await set({ who: 'landlord' }); if (t !== 'January 26, 2027' || (await stat(1)) !== '60 days') throw new Error('NY landlord 18 months ' + t);
    t = await set({ months: '30' }); if (t !== 'February 25, 2027') throw new Error('NY landlord 30 months ' + t);
    t = await set({ months: '6' }); if (t !== 'December 27, 2026') throw new Error('NY landlord 6 months ' + t);
    t = await set({ state: 'OH', who: 'tenant', months: '18' }); if (t !== 'December 31, 2026' || (await stat(2)) !== 'Rent day') throw new Error('OH ' + t);
    const rows = await p.locator('#out table tbody tr').allInnerTexts(); if (!rows.some((r) => r.includes('December 27, 2026')) || !rows.some((r) => r.includes('January 1, 2027')) || !rows.some((r) => r.includes('7 days'))) throw new Error('OH rows ' + rows.join('|'));
    t = await set({ due: '15' }); if (t !== 'January 14, 2027') throw new Error('OH due 15th ' + t);
    t = await set({ state: 'CA', due: '1' }); if (t !== 'December 27, 2026' || (await stat(2)) !== 'Any day') throw new Error('CA tenant ' + t);
    t = await set({ who: 'landlord' }); if (t !== 'January 26, 2027') throw new Error('CA landlord 18 months ' + t);
    t = await set({ months: '6' }); if (t !== 'December 27, 2026') throw new Error('CA landlord under a year ' + t);
    t = await set({ state: 'WA' }); if (t !== 'Cause required') throw new Error('WA landlord ' + t);
    t = await set({ who: 'tenant' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '20 days') throw new Error('WA tenant ' + t);
    t = await set({ state: 'TX' }); if (t !== 'December 27, 2026') throw new Error('TX ' + t);
    t = await set({ state: 'MD', who: 'landlord' }); if (t !== 'January 31, 2027') throw new Error('MD landlord 60 to period ' + t);
    t = await set({ who: 'tenant' }); if (t !== 'December 31, 2026') throw new Error('MD tenant ' + t);
    t = await set({ state: 'PA' }); if (t !== 'December 12, 2026') throw new Error('PA 15 days ' + t);
    t = await set({ state: 'GA', who: 'landlord' }); if (t !== 'January 26, 2027') throw new Error('GA landlord 60 ' + t);
    t = await set({ state: 'MI', who: 'tenant' }); if (t !== 'December 31, 2026') throw new Error('MI month to period ' + t);
    t = await set({ state: 'MA' }); if (t !== 'December 27, 2026') throw new Error('MA ' + t);
    t = await set({ state: 'NC' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '7 days') throw new Error('NC ' + t);
    t = await set({ state: 'MO' }); if (t !== 'December 31, 2026') throw new Error('MO ' + t);
    t = await set({ state: 'NJ', who: 'landlord' }); if (t !== 'December 27, 2026' || !(await p.locator('#out .note').first().innerText()).includes('Anti-Eviction')) throw new Error('NJ landlord ' + t);
    const cite = await p.locator('#out .tiny').innerText(); if (!cite.includes('2A:18-56') || !cite.includes('2026-11-27')) throw new Error('cite ' + cite.slice(0, 100));
    t = await set({ state: 'MN', who: 'tenant' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '1 month') throw new Error('MN ' + t);
    t = await set({ state: 'OR', who: 'landlord' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '30 days') throw new Error('OR first year ' + t);
    t = await set({ months: '18' }); if (t !== 'February 25, 2027' || (await stat(1)) !== '90 days' || !(await p.locator('#out .note').first().innerText()).includes('qualifying landlord reason')) throw new Error('OR after first year ' + t);
    t = await set({ state: 'NV' }); if (t !== 'December 27, 2026' || !(await p.locator('#out .note').first().innerText()).includes('60 or older')) throw new Error('NV ' + t);
    t = await set({ state: 'CT' }); if (t !== 'November 30, 2026' || (await stat(1)) !== '3 days') throw new Error('CT landlord ' + t);
    t = await set({ who: 'tenant' }); if (t !== 'Set by the lease' || (await stat(1)) !== 'Set by the lease') throw new Error('CT tenant ' + t);
    t = await set({ state: 'SC' }); if (t !== 'December 27, 2026') throw new Error('SC ' + t);
    t = await set({ state: 'WI' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '28 days' || (await stat(2)) !== 'Rent day') throw new Error('WI 28 to period ' + t);
    t = await set({ state: 'KY' }); if (t !== 'December 31, 2026') throw new Error('KY ' + t);
    t = await set({ state: 'LA' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '10 days') throw new Error('LA late for November ' + t);
    t = await set({ date: '2026-11-15' }); if (t !== 'November 30, 2026') throw new Error('LA in time for November ' + t);
    t = await set({ state: 'AL', date: '2026-11-27' }); if (t !== 'December 31, 2026') throw new Error('AL ' + t);
    t = await set({ state: 'OK' }); if (t !== 'December 27, 2026' || (await stat(2)) !== 'Any day') throw new Error('OK ' + t);
    t = await set({ state: 'KS', who: 'tenant', date: '2026-11-27', due: '1', months: '18' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '30 days' || (await stat(2)) !== 'Rent day') throw new Error('KS ' + t);
    t = await set({ state: 'IA' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '30 days') throw new Error('IA ' + t);
    const iaRows = await p.locator('#out table tbody tr').allInnerTexts(); if (!iaRows.some((r) => r.includes('10 days'))) throw new Error('IA week 10 ' + iaRows.join('|'));
    t = await set({ state: 'AR' }); if (t !== 'December 27, 2026' || (await stat(2)) !== 'Any day') throw new Error('AR ' + t);
    t = await set({ state: 'MS' }); if (t !== 'December 27, 2026' || (await stat(2)) !== 'Any day') throw new Error('MS ' + t);
    t = await set({ state: 'UT', who: 'landlord' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '15 days' || (await stat(2)) !== 'Rent day') throw new Error('UT landlord ' + t);
    t = await set({ date: '2026-12-16' }); if (t !== 'December 31, 2026') throw new Error('UT 15 days to period end ' + t);
    t = await set({ date: '2026-12-17' }); if (t !== 'January 31, 2027') throw new Error('UT 14 days is too few ' + t);
    t = await set({ who: 'tenant', date: '2026-11-27' }); if (t !== 'Set by the lease') throw new Error('UT tenant ' + t);
    t = await set({ state: 'LA', date: '2026-12-21' }); if (t !== 'December 31, 2026') throw new Error('LA 10 days to month end ' + t);
    t = await set({ date: '2026-12-22' }); if (t !== 'January 31, 2027') throw new Error('LA 9 days is too few ' + t);
    await set({ date: '2026-11-27' });
    t = await set({ state: 'NM', who: 'tenant' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '30 days' || (await stat(2)) !== 'Rent day') throw new Error('NM ' + t);
    t = await set({ state: 'NE', who: 'landlord' }); if (t !== 'December 31, 2026' || (await stat(2)) !== 'Rent day') throw new Error('NE ' + t);
    t = await set({ state: 'ID', who: 'tenant' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '1 month' || (await stat(2)) !== 'Any day') throw new Error('ID one month ' + t);
    t = await set({ state: 'HI' }); if (t !== 'December 25, 2026' || (await stat(1)) !== '28 days' || (await stat(2)) !== 'Any day') throw new Error('HI tenant 28 ' + t);
    const hiRows = await p.locator('#out table tbody tr').allInnerTexts(); if (!hiRows.some((r) => r.includes('10 days'))) throw new Error('HI week 10 ' + hiRows.join('|'));
    t = await set({ who: 'landlord' }); if (t !== 'January 11, 2027' || (await stat(1)) !== '45 days') throw new Error('HI landlord 45 ' + t);
    t = await set({ state: 'WV', who: 'tenant' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '1 month' || (await stat(2)) !== 'Rent day') throw new Error('WV full month ' + t);
    t = await set({ date: '2026-12-01' }); if (t !== 'December 31, 2026') throw new Error('WV notice on the 1st ' + t);
    t = await set({ date: '2026-12-02' }); if (t !== 'January 31, 2027') throw new Error('WV notice on the 2nd ' + t);
    await set({ date: '2026-11-27' });
    t = await set({ state: 'ME', who: 'tenant' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '30 days' || (await stat(2)) !== 'Any day') throw new Error('ME ' + t);
    t = await set({ state: 'NH', who: 'landlord' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '30 days') throw new Error('NH landlord ' + t);
    t = await set({ who: 'tenant' }); if (t !== 'Set by the lease') throw new Error('NH tenant ' + t);
    t = await set({ state: 'RI' }); if (t !== 'December 27, 2026') throw new Error('RI ' + t);
    const riRows = await p.locator('#out table tbody tr').allInnerTexts(); if (!riRows.some((r) => r.includes('10 days'))) throw new Error('RI week 10 ' + riRows.join('|'));
    t = await set({ state: 'MT' }); if (t !== 'December 27, 2026' || (await stat(2)) !== 'Any day') throw new Error('MT ' + t);
    t = await set({ state: 'DE' }); if (t !== 'January 30, 2027' || (await stat(1)) !== '60 days' || (await stat(2)) !== 'Any day') throw new Error('DE 60 from the 1st ' + t);
    t = await set({ date: '2026-12-01' }); if (t !== 'March 2, 2027') throw new Error('DE notice on the 1st still starts next month ' + t);
    await set({ date: '2026-11-27' });
    t = await set({ state: 'AK', who: 'tenant' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '30 days' || (await stat(2)) !== 'Rent day') throw new Error('AK ' + t);
    const akRows = await p.locator('#out table tbody tr').allInnerTexts(); if (!akRows.some((r) => r.includes('14 days'))) throw new Error('AK week 14 ' + akRows.join('|'));
    t = await set({ state: 'ND' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '1 month' || (await stat(2)) !== 'Any day') throw new Error('ND calendar month ' + t);
    t = await set({ state: 'SD' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '1 month' || (await stat(2)) !== 'Rent day') throw new Error('SD month to period ' + t);
    t = await set({ state: 'VT' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '1 month') throw new Error('VT tenant ' + t);
    t = await set({ who: 'landlord' }); if (t !== 'January 26, 2027' || (await stat(1)) !== '60 days') throw new Error('VT landlord 18 months ' + t);
    t = await set({ months: '30' }); if (t !== 'February 25, 2027' || (await stat(1)) !== '90 days') throw new Error('VT landlord 30 months ' + t);
    t = await set({ state: 'WY', months: '18' }); if (t !== 'Set by the lease') throw new Error('WY landlord ' + t);
    t = await set({ who: 'tenant' }); if (t !== 'Set by the lease') throw new Error('WY tenant ' + t);
    const n = await p.locator('#state option').count(); if (n !== 50) throw new Error('states ' + n);
    return 'NY 1 month / 30-60-90 / OH rent day, due 15th / CA any day / WA cause / TX / MD 60 / PA 15 / GA / MI / MA / NC 7 / MO / NJ / KS / IA week 10 / AR / MS / UT 15 to period end / LA end-of-month boundary / NM / NE / ID month / HI 28 and 45 / WV full month / ME / NH lease / RI week 10 / MT / DE 60 from next month / AK week 14 / ND calendar month / SD to period / VT 60 and 90 / WY lease, 50 states';
  }],
  ['/rent-increase-notice-generator/', async (p) => {
    const set = async (o) => { for (const [k, v] of Object.entries(o)) { if (k === 'state' || k === 'due' || k === 'how') await p.selectOption('select[name=' + k + ']', v); else await p.fill('input[name=' + k + ']', v); } return best(p); };
    const stat = (i) => p.locator('#out .stat b').nth(i).innerText();
    let t = await set({ state: 'NY', cur: '1500', nw: '1600', date: '2026-11-27', due: '1', months: '24' }); if (t !== 'March 1, 2027' || (await stat(1)) !== '90 days' || (await stat(2)) !== '+6.7%') throw new Error('NY 90 ' + t);
    t = await set({ months: '14' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '60 days') throw new Error('NY 60 ' + t);
    t = await set({ nw: '1550', months: '24' }); if (t !== 'March 1, 2027' || !(await p.locator('#out .note').first().innerText()).includes('below 5 percent')) throw new Error('NY below 5 ' + t);
    t = await set({ state: 'CA', nw: '1700' }); if (t !== 'March 1, 2027' || (await stat(1)) !== '90 days') throw new Error('CA over 10 ' + t);
    t = await set({ nw: '1600' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('CA 30 ' + t);
    t = await set({ how: 'First-class mail' }); if (!(await p.locator('#out .note').first().innerText()).includes('section 1013')) throw new Error('CA mail note');
    t = await set({ state: 'WA', how: 'Hand delivered' }); if (t !== 'March 1, 2027' || (await stat(1)) !== '90 days') throw new Error('WA 90 ' + t);
    t = await set({ state: 'VA' }); if (t !== 'January 1, 2027') throw new Error('VA ' + t);
    t = await set({ state: 'MD' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '60 days') throw new Error('MD ' + t);
    t = await set({ state: 'TX' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '1 month' || !(await p.locator('#out .note').first().innerText()).includes('no statutory rent increase rule')) throw new Error('TX fallback ' + t);
    t = await set({ state: 'GA' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '60 days') throw new Error('GA landlord 60 fallback ' + t);
    t = await set({ state: 'OR' }); if (t !== 'March 1, 2027' || (await stat(1)) !== '90 days') throw new Error('OR 90 ' + t);
    t = await set({ state: 'NV' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '60 days') throw new Error('NV 60 ' + t);
    t = await set({ state: 'MN' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '1 month' || !(await p.locator('#out .note').first().innerText()).includes('no statutory rent increase rule')) throw new Error('MN fallback ' + t);
    t = await set({ state: 'CT' }); if (t !== 'December 1, 2026' || (await stat(1)) !== '3 days') throw new Error('CT term end ' + t);
    t = await set({ state: 'WI' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '28 days') throw new Error('WI increase ' + t);
    t = await set({ state: 'LA' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '10 days') throw new Error('LA increase ' + t);
    t = await set({ state: 'OK' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('OK increase ' + t);
    t = await set({ state: 'KS', date: '2026-11-27', due: '1' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('KS increase ' + t);
    t = await set({ state: 'IA' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days' || !(await p.locator('#out .note').first().innerText()).includes('statute requires 30 days')) throw new Error('IA increase ' + t);
    t = await set({ state: 'AR' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('AR increase ' + t);
    t = await set({ state: 'MS' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('MS increase ' + t);
    t = await set({ state: 'UT' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '15 days') throw new Error('UT increase ' + t);
    t = await set({ date: '2026-12-17' }); if (t !== 'February 1, 2027') throw new Error('UT increase 14 days too few ' + t);
    t = await set({ date: '2026-12-16' }); if (t !== 'January 1, 2027') throw new Error('UT increase 15 days ' + t);
    await set({ date: '2026-11-27' });
    t = await set({ state: 'NM' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days' || !(await p.locator('#out .note').first().innerText()).includes('statute requires 30 days')) throw new Error('NM increase ' + t);
    t = await set({ state: 'NE' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('NE increase ' + t);
    t = await set({ state: 'ID' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days' || !(await p.locator('#out .note').first().innerText()).includes('statute requires 30 days')) throw new Error('ID increase ' + t);
    t = await set({ state: 'HI' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '45 days') throw new Error('HI increase 45 ' + t);
    t = await set({ state: 'WV' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '1 month') throw new Error('WV increase ' + t);
    t = await set({ state: 'ME', nw: '1600' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '45 days' || !(await p.locator('#out .note').first().innerText()).includes('below 10 percent')) throw new Error('ME 45 ' + t);
    t = await set({ nw: '1650' }); if (t !== 'March 1, 2027' || (await stat(1)) !== '75 days' || !(await p.locator('#out .note').first().innerText()).includes('10 percent or more')) throw new Error('ME 75 at exactly 10 ' + t);
    t = await set({ state: 'NH', nw: '1600' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('NH increase ' + t);
    t = await set({ state: 'RI' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '60 days') throw new Error('RI 60 ' + t);
    t = await set({ state: 'MT' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('MT increase ' + t);
    t = await set({ state: 'DE' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '60 days') throw new Error('DE increase from next month ' + t);
    t = await set({ state: 'AK' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('AK increase ' + t);
    t = await set({ state: 'ND' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days' || !(await p.locator('#out .note').first().innerText()).includes('statute requires 30 days')) throw new Error('ND increase ' + t);
    t = await set({ date: '2026-12-02' }); if (t !== 'February 1, 2027') throw new Error('ND 30 days to month end, too late ' + t);
    t = await set({ date: '2026-12-01' }); if (t !== 'January 1, 2027') throw new Error('ND 30 days to month end ' + t);
    t = await set({ state: 'SD', date: '2026-11-27' }); if (t !== 'January 1, 2027' || (await stat(1)) !== '30 days') throw new Error('SD increase ' + t);
    t = await set({ state: 'VT' }); if (t !== 'February 1, 2027' || (await stat(1)) !== '60 days') throw new Error('VT 60 ' + t);
    t = await set({ state: 'WY' }); if (t !== 'Set by the lease') throw new Error('WY increase ' + t);
    await p.click('#go'); if (await p.locator('#sheet').isVisible()) throw new Error('WY should write no letter');
    t = await set({ state: 'NY', nw: '1600', months: '24' });
    await p.fill('input[name=ll]', 'Jordan Lee'); await p.fill('input[name=tn]', 'Sam Rivera'); await p.fill('textarea[name=prop]', 'Apt 4B, 88 Elm Avenue'); await p.click('#go');
    const sheet = await p.locator('#sheet').innerText(); if (!(await p.locator('#sheet').isVisible()) || !sheet.includes('March 1, 2027') || !sheet.includes('$1,600.00') || !sheet.includes('226-c') || !sheet.includes('Sam Rivera') || !sheet.includes('90 days')) throw new Error('sheet ' + sheet.slice(0, 200));
    const n = await p.locator('#state option').count(); if (n !== 50) throw new Error('states ' + n);
    return 'NY 90/60, below 5 / CA 90/30 + mail / WA 90 / VA / MD 60 / TX month / GA 60 / letter / KS / IA 30 statute / AR / MS / UT 15 to period end / NM 30 statute / NE / ID 30 statute / HI 45 / WV month / ME 45 and 75 inclusive / NH / RI 60 / MT / DE / AK / ND to month end / SD / VT 60 / WY lease, 50 states';
  }],
  ['/notice-to-vacate-letter-generator/', async (p) => {
    const set = async (o) => { for (const [k, v] of Object.entries(o)) { if (k === 'state' || k === 'who' || k === 'due' || k === 'how') await p.selectOption('select[name=' + k + ']', v); else await p.fill(k === 'prop' || k === 'toaddr' || k === 'fwd' ? 'textarea[name=' + k + ']' : 'input[name=' + k + ']', v); } return best(p); };
    const stat = (i) => p.locator('#out .stat b').nth(i).innerText();
    let t = await set({ state: 'OH', who: 'tenant', date: '2026-11-27', due: '1', months: '18', want: '' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '30 days' || (await stat(2)) !== 'Rent day') throw new Error('OH tenant ' + t);
    if (await p.locator('#warn').count()) throw new Error('OH warn shown without a chosen date');
    t = await set({ want: '2027-01-31' }); if (t !== 'January 31, 2027' || (await p.locator('#warn').count())) throw new Error('OH later rent-day end ' + t);
    t = await set({ want: '2027-01-10' }); if (t !== 'January 10, 2027') throw new Error('OH mid-period ' + t);
    let w = await p.locator('#warn').innerText(); if (!w.includes('not the day before the rent day') || !w.includes('January 31, 2027')) throw new Error('OH mid-period warning ' + w);
    t = await set({ want: '2026-12-15' }); if (t !== 'December 31, 2026') throw new Error('OH too early ' + t);
    w = await p.locator('#warn').innerText(); if (!w.includes('earlier than the statute allows')) throw new Error('OH early warning ' + w);
    await set({ want: '' });
    if (!(await p.locator('#fwd-l').isVisible()) || (await p.locator('#why-l').isVisible())) throw new Error('tenant fields');
    await p.fill('input[name=tn]', 'Sam Rivera'); await p.fill('input[name=ll]', 'Jordan Lee'); await p.fill('textarea[name=prop]', 'Apt 4B, 88 Elm Avenue'); await p.fill('textarea[name=fwd]', '9 New Road, Dayton'); await p.click('#go');
    let sheet = await p.locator('#sheet').innerText(); if (!(await p.locator('#sheet').isVisible()) || !sheet.includes('Notice of Intent to Vacate') || !sheet.includes('December 31, 2026') || !sheet.includes('5321.17') || !sheet.includes('9 New Road') || !sheet.includes('Sam Rivera') || !sheet.includes('30 days or more') || !sheet.includes('end of a rental period')) throw new Error('tenant sheet ' + sheet.slice(0, 200));
    t = await set({ state: 'NY', who: 'landlord' }); if (t !== 'January 26, 2027' || (await stat(1)) !== '60 days' || (await stat(2)) !== 'Any day') throw new Error('NY landlord 18 months ' + t);
    if ((await p.locator('#fwd-l').isVisible()) || !(await p.locator('#why-l').isVisible())) throw new Error('landlord fields');
    await p.fill('input[name=why]', 'Owner will occupy the unit'); await p.click('#go');
    sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('Notice to Vacate') || sheet.includes('Intent to Vacate') || !sheet.includes('January 26, 2027') || !sheet.includes('226-c') || !sheet.includes('Reason: Owner will occupy') || !sheet.includes('forwarding address')) throw new Error('landlord sheet ' + sheet.slice(0, 200));
    t = await set({ months: '30' }); if (t !== 'February 25, 2027') throw new Error('NY landlord 30 months ' + t);
    t = await set({ state: 'WA' }); if (t !== 'Cause required' || (await p.locator('#sheet').isVisible())) throw new Error('WA landlord ' + t);
    t = await set({ who: 'tenant' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '20 days') throw new Error('WA tenant ' + t);
    t = await set({ state: 'CA' }); if (t !== 'December 27, 2026' || (await stat(2)) !== 'Any day') throw new Error('CA tenant ' + t);
    t = await set({ state: 'NJ', who: 'landlord' }); if (t !== 'December 27, 2026') throw new Error('NJ landlord ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('Anti-Eviction')) throw new Error('NJ sheet cause note');
    t = await set({ state: 'TX', who: 'tenant', due: '15' }); if (t !== 'December 27, 2026' || (await stat(1)) !== '1 month') throw new Error('TX month ' + t);
    t = await set({ state: 'MI' }); if (t !== 'January 14, 2027') throw new Error('MI month to period, due 15th ' + t);
    const cite = await p.locator('#out .tiny').innerText(); if (!cite.includes('554.134') || !cite.includes('2026-11-27')) throw new Error('cite ' + cite.slice(0, 100));
    t = await set({ state: 'CT', due: '1' }); if (t !== 'Set by the lease') throw new Error('CT tenant ' + t);
    await p.click('#go'); if ((await p.locator('#sheet').isVisible()) || !(await p.locator('#warn').innerText()).includes('Enter the last day')) throw new Error('CT lease needs a date');
    t = await set({ want: '2026-12-31' }); if (t !== 'December 31, 2026') throw new Error('CT chosen date ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('December 31, 2026') || !sheet.includes('as the rental agreement requires') || !sheet.includes('47a-23')) throw new Error('CT sheet ' + sheet.slice(0, 200));
    t = await set({ who: 'landlord', want: '' }); if (t !== 'November 30, 2026' || (await stat(1)) !== '3 days') throw new Error('CT landlord ' + t);
    t = await set({ state: 'OR' }); if (t !== 'February 25, 2027') throw new Error('OR landlord 30 months ' + t);
    t = await set({ state: 'SC', who: 'tenant' }); if (t !== 'December 27, 2026') throw new Error('SC ' + t);
    t = await set({ state: 'KY', who: 'landlord' }); if (t !== 'December 31, 2026') throw new Error('KY landlord ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('383.695') || !sheet.includes('December 31, 2026')) throw new Error('KY sheet ' + sheet.slice(0, 200));
    t = await set({ state: 'OK', who: 'tenant' }); if (t !== 'December 27, 2026') throw new Error('OK ' + t);
    t = await set({ state: 'KS', who: 'tenant', date: '2026-11-27', due: '1', months: '18', want: '' }); if (t !== 'December 31, 2026') throw new Error('KS tenant ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('58-2570') || !sheet.includes('December 31, 2026')) throw new Error('KS sheet ' + sheet.slice(0, 200));
    t = await set({ state: 'UT', who: 'landlord' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '15 days') throw new Error('UT landlord ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('78B-6-802') || !sheet.includes('December 31, 2026')) throw new Error('UT sheet ' + sheet.slice(0, 200));
    t = await set({ who: 'tenant' }); if (t !== 'Set by the lease') throw new Error('UT tenant ' + t);
    t = await set({ state: 'AR' }); if (t !== 'December 27, 2026') throw new Error('AR tenant ' + t);
    t = await set({ state: 'MS', who: 'landlord' }); if (t !== 'December 27, 2026') throw new Error('MS landlord ' + t);
    t = await set({ state: 'IA' }); if (t !== 'December 31, 2026') throw new Error('IA landlord ' + t);
    t = await set({ state: 'NM', who: 'tenant' }); if (t !== 'December 31, 2026') throw new Error('NM tenant ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('47-8-37') || !sheet.includes('December 31, 2026')) throw new Error('NM sheet ' + sheet.slice(0, 200));
    t = await set({ state: 'HI', who: 'landlord' }); if (t !== 'January 11, 2027' || (await stat(1)) !== '45 days') throw new Error('HI landlord ' + t);
    t = await set({ who: 'tenant' }); if (t !== 'December 25, 2026') throw new Error('HI tenant ' + t);
    t = await set({ state: 'ID' }); if (t !== 'December 27, 2026') throw new Error('ID tenant ' + t);
    t = await set({ state: 'NE', who: 'landlord' }); if (t !== 'December 31, 2026') throw new Error('NE landlord ' + t);
    t = await set({ state: 'WV', who: 'tenant' }); if (t !== 'December 31, 2026' || (await stat(1)) !== '1 month') throw new Error('WV tenant ' + t);
    t = await set({ state: 'ME' }); if (t !== 'December 27, 2026') throw new Error('ME tenant ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('6002') || !sheet.includes('December 27, 2026')) throw new Error('ME sheet ' + sheet.slice(0, 200));
    t = await set({ state: 'DE' }); if (t !== 'January 30, 2027') throw new Error('DE tenant ' + t);
    t = await set({ state: 'NH' }); if (t !== 'Set by the lease') throw new Error('NH tenant ' + t);
    t = await set({ who: 'landlord' }); if (t !== 'December 27, 2026') throw new Error('NH landlord ' + t);
    t = await set({ state: 'RI' }); if (t !== 'December 27, 2026') throw new Error('RI landlord ' + t);
    t = await set({ state: 'MT' }); if (t !== 'December 27, 2026') throw new Error('MT landlord ' + t);
    t = await set({ state: 'AK', who: 'tenant' }); if (t !== 'December 31, 2026') throw new Error('AK tenant ' + t);
    await p.click('#go'); sheet = await p.locator('#sheet').innerText(); if (!sheet.includes('34.03.290') || !sheet.includes('December 31, 2026')) throw new Error('AK sheet ' + sheet.slice(0, 200));
    t = await set({ state: 'VT' }); if (t !== 'December 27, 2026') throw new Error('VT tenant ' + t);
    t = await set({ state: 'WY' }); if (t !== 'Set by the lease') throw new Error('WY tenant ' + t);
    t = await set({ state: 'ND', who: 'landlord' }); if (t !== 'December 27, 2026') throw new Error('ND landlord ' + t);
    t = await set({ state: 'SD', who: 'tenant' }); if (t !== 'December 31, 2026') throw new Error('SD tenant ' + t);
    const n = await p.locator('#state option').count(); if (n !== 50) throw new Error('states ' + n);
    return 'OH tenant letter + later/mid-period/early dates / NY landlord letter with reason / WA cause / CA / NJ note / TX / MI / KS / UT / AR / MS / IA / NM / HI / ID / NE / WV / ME / DE / NH / RI / MT / AK / VT / WY / ND / SD, 50 states';
  }],
  ['/move-out-inspection-checklist/', async (p) => {
    const set = async (o) => { for (const [k, v] of Object.entries(o)) { if (k === 'state' || k === 'beds' || k === 'baths') await p.selectOption('select[name=' + k + ']', v); else await p.fill('input[name=' + k + ']', v); } return best(p); };
    const rows = () => p.locator('#out table tbody tr').allInnerTexts();
    const has = (rs, a, b) => rs.some((r) => r.includes(a) && (!b || r.includes(b)));
    let t = await set({ state: 'CA', out: '2026-12-31' }); let rs = await rows(); if (t !== 'Yes' || !has(rs, 'Earliest day', 'December 17, 2026') || !has(rs, 'Final itemized', 'January 21, 2027')) throw new Error('CA ' + t + ' ' + rs.join('|'));
    t = await set({ state: 'NY' }); rs = await rows(); if (t !== 'Yes' || !has(rs, 'Inspection window', 'December 17, 2026 to December 24, 2026') || !has(rs, 'Deposit and itemized', 'January 14, 2027')) throw new Error('NY ' + rs.join('|'));
    t = await set({ state: 'MD' }); rs = await rows(); if (t !== 'Yes' || !has(rs, 'certified-mail request by', 'December 16, 2026') || !has(rs, 'Inspection window', 'December 26, 2026 to January 5, 2027') || !has(rs, 'actual costs due', 'February 14, 2027')) throw new Error('MD ' + rs.join('|'));
    t = await set({ state: 'GA' }); rs = await rows(); if (t !== 'On request' || !has(rs, 'damage list due', 'January 5, 2027') || !has(rs, 'runs until', 'January 7, 2027')) throw new Error('GA business days ' + rs.join('|'));
    t = await set({ state: 'VA' }); rs = await rows(); if (t !== 'Yes' || !has(rs, 'Inspection due by', 'January 3, 2027') || !has(rs, 'disposition statement due', 'February 14, 2027')) throw new Error('VA ' + rs.join('|'));
    t = await set({ state: 'TN' }); rs = await rows(); if (t !== 'On request' || !has(rs, 'Inspection window', 'December 31, 2026 to January 4, 2027') || !has(rs, 'discovered by', 'January 30, 2027')) throw new Error('TN ' + rs.join('|'));
    t = await set({ state: 'MA' }); rs = await rows(); if (t !== 'Not in the statute' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'enter to assess damage from', 'December 1, 2026') || !has(rs, 'refund due', 'January 30, 2027')) throw new Error('MA ' + rs.join('|'));
    t = await set({ state: 'MI' }); rs = await rows(); if (t !== 'Not in the statute' || !has(rs, 'forwarding address', 'January 4, 2027')) throw new Error('MI ' + rs.join('|'));
    t = await set({ state: 'TX' }); if (t !== 'Not in the statute' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'None') throw new Error('TX ' + t);
    const cite = await p.locator('#out .tiny').innerText(); if (!cite.includes('92.104') || !cite.includes('2026-12-30')) throw new Error('cite ' + cite.slice(0, 100));
    t = await set({ state: 'MO' }); if (t !== 'Yes') throw new Error('MO ' + t);
    t = await set({ state: 'MN' }); rs = await rows(); if (t !== 'Yes' || !has(rs, 'Earliest day', 'December 26, 2026')) throw new Error('MN 5 days ' + rs.join('|'));
    t = await set({ state: 'NV' }); rs = await rows(); if (t !== 'Not in the statute' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'remainder due', 'January 30, 2027')) throw new Error('NV ' + rs.join('|'));
    t = await set({ state: 'CT' }); rs = await rows(); if (!has(rs, 'forwarding address', 'January 21, 2027')) throw new Error('CT ' + rs.join('|'));
    t = await set({ state: 'OR' }); rs = await rows(); if (!has(rs, 'accounting', 'January 31, 2027')) throw new Error('OR ' + rs.join('|'));
    t = await set({ state: 'SC' }); rs = await rows(); if (!has(rs, 'Itemized notice', 'whichever is later')) throw new Error('SC ' + rs.join('|'));
    t = await set({ state: 'WI' }); rs = await rows(); if (t !== 'Not in the statute' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'statement of claims', 'January 21, 2027')) throw new Error('WI ' + rs.join('|'));
    t = await set({ state: 'KY' }); if (t !== 'On request' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes') throw new Error('KY ' + t);
    t = await set({ state: 'LA' }); rs = await rows(); if (!has(rs, 'Deposit due', 'One month')) throw new Error('LA ' + rs.join('|'));
    t = await set({ state: 'AL' }); rs = await rows(); if (!has(rs, 'itemized list due', 'March 1, 2027')) throw new Error('AL 60 ' + rs.join('|'));
    t = await set({ state: 'OK' }); rs = await rows(); if (!has(rs, 'written demand') || !has(rs, 'statement due', 'February 14, 2027')) throw new Error('OK 45 ' + rs.join('|'));
    t = await set({ state: 'KS' }); rs = await rows(); if (t !== 'Not in the statute' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'Joint move-in inventory') || !has(rs, 'itemized notice due', 'January 30, 2027')) throw new Error('KS ' + rs.join('|'));
    t = await set({ state: 'IA' }); rs = await rows(); if (t !== 'Not in the statute' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'None' || !has(rs, 'mailing address') || !has(rs, 'written statement due', 'January 30, 2027')) throw new Error('IA ' + rs.join('|'));
    t = await set({ state: 'AR' }); rs = await rows(); if (!has(rs, 'itemized notice due', 'March 1, 2027') || !has(rs, '180 days')) throw new Error('AR 60 ' + rs.join('|'));
    t = await set({ state: 'MS' }); rs = await rows(); if (!has(rs, 'demand for the deposit') || !has(rs, 'itemized notice due', 'February 14, 2027')) throw new Error('MS 45 ' + rs.join('|'));
    t = await set({ state: 'UT' }); rs = await rows(); if ((await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'itemized notice due', 'January 30, 2027') || !has(rs, '57-17-3(3)', 'business days')) throw new Error('UT ' + rs.join('|'));
    t = await set({ state: 'NM' }); rs = await rows(); if (t !== 'Not in the statute' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'None' || !has(rs, 'Itemized list', 'January 30, 2027')) throw new Error('NM ' + rs.join('|'));
    t = await set({ state: 'NE' }); rs = await rows(); if (!has(rs, 'itemized statement due', 'January 14, 2027')) throw new Error('NE 14 ' + rs.join('|'));
    t = await set({ state: 'ID' }); rs = await rows(); if (!has(rs, 'itemized statement due', 'January 21, 2027') || !has(rs, 'Outer limit', 'January 30, 2027') || !has(rs, '6-320(d)')) throw new Error('ID ' + rs.join('|'));
    t = await set({ state: 'HI' }); rs = await rows(); if ((await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'retained amounts due', 'January 14, 2027')) throw new Error('HI ' + rs.join('|'));
    t = await set({ state: 'WV' }); rs = await rows(); if (!has(rs, 'itemization due', 'March 1, 2027') || !has(rs, 'third-party', 'March 16, 2027') || !has(rs, 'deduction records')) throw new Error('WV ' + rs.join('|'));
    t = await set({ state: 'ME' }); rs = await rows(); if (!has(rs, 'itemized statement due', 'January 21, 2027') || !has(rs, 'written lease', 'January 30, 2027')) throw new Error('ME ' + rs.join('|'));
    t = await set({ state: 'NH' }); rs = await rows(); if ((await p.locator('#out .stat b').nth(1).innerText()) !== 'None' || !has(rs, 'itemized list due', 'January 30, 2027') || !has(rs, 'Five days')) throw new Error('NH ' + rs.join('|'));
    t = await set({ state: 'RI' }); rs = await rows(); if (!has(rs, 'itemized notice due', 'January 20, 2027') || !has(rs, 'forwarding address')) throw new Error('RI ' + rs.join('|'));
    t = await set({ state: 'MT' }); rs = await rows(); if (t !== 'On request' || (await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'Request the move-out inspection') || !has(rs, 'Written list and balance due', 'January 30, 2027')) throw new Error('MT ' + rs.join('|'));
    t = await set({ state: 'DE' }); rs = await rows(); if (!has(rs, 'itemized list due', 'January 20, 2027') || !has(rs, 'Object in writing')) throw new Error('DE ' + rs.join('|'));
    t = await set({ state: 'AK' }); rs = await rows(); if ((await p.locator('#out .stat b').nth(1).innerText()) !== 'None' || !has(rs, 'proper notice given', 'January 14, 2027') || !has(rs, 'Outer limit', 'January 30, 2027')) throw new Error('AK ' + rs.join('|'));
    t = await set({ state: 'ND' }); rs = await rows(); if ((await p.locator('#out .stat b').nth(1).innerText()) !== 'Yes' || !has(rs, 'Itemization and refund due', 'January 30, 2027')) throw new Error('ND ' + rs.join('|'));
    t = await set({ state: 'SD' }); rs = await rows(); if (!has(rs, 'written statement due', 'January 21, 2027') || !has(rs, '45 days')) throw new Error('SD ' + rs.join('|'));
    t = await set({ state: 'VT' }); rs = await rows(); if (!has(rs, 'itemized statement due', 'January 14, 2027')) throw new Error('VT ' + rs.join('|'));
    t = await set({ state: 'WY' }); rs = await rows(); if (!has(rs, 'itemization due', 'January 30, 2027') || !has(rs, 'damage is deducted', 'March 1, 2027')) throw new Error('WY ' + rs.join('|'));
    await set({ state: 'CA', beds: '2', baths: '1' }); await p.fill('input[name=tn]', 'Sam Rivera'); await p.fill('textarea[name=prop]', 'Apt 4B, 88 Elm Avenue'); await p.click('#go');
    const sheet = await p.locator('#sheet').innerText(); const h3 = await p.locator('#sheet h3').allInnerTexts();
    if (!(await p.locator('#sheet').isVisible()) || !sheet.includes('Move-Out Inspection Checklist') || !sheet.includes('1950.5') || !sheet.includes('Sam Rivera') || !sheet.includes('Move-out date: December 31, 2026')) throw new Error('sheet ' + sheet.slice(0, 200));
    if (!h3.includes('Kitchen') || !h3.includes('Bedroom 1') || !h3.includes('Bedroom 2') || h3.includes('Bedroom 3') || !h3.includes('Bathroom') || h3.includes('Bathroom 1') || !h3.includes('Laundry') || h3.includes('Garage or parking') || !h3.includes('General')) throw new Error('sections ' + h3.join('|'));
    const items = await p.locator('#sheet table tbody tr').count(); if (items !== 56) throw new Error('items ' + items + ', expected 8 + 9 + 14 + 8 + 3 + 5 + 9');
    await p.check('input[name=garage]'); await p.selectOption('select[name=beds]', '3'); await p.click('#go');
    const h3b = await p.locator('#sheet h3').allInnerTexts(); if (!h3b.includes('Garage or parking') || !h3b.includes('Bedroom 3')) throw new Error('sections after change ' + h3b.join('|'));
    const n = await p.locator('#state option').count(); if (n !== 50) throw new Error('states ' + n);
    return 'CA 2 weeks + 21 / NY window / MD 15 certified + window / GA business days / VA 72h / TN 4 days / MA / MI / TX none / MO / sheet sections / KS inventory / IA / AR 60 / MS 45 / UT 30 + notice / NM / NE 14 / ID 21 + 30 / HI inventory / WV 60 + 15 / ME 21 + 30 / NH / RI 20 / MT request / DE 20 / AK 14 + 30 / ND statement / SD 21 + 45 / VT 14 / WY 30 + 30, 50 states';
  }],
  ['/states/', async (p) => {
    const rows = await p.locator('table tbody tr').count(); if (rows !== 50) throw new Error('state rows ' + rows);
    const ny = await p.locator('table tbody tr').filter({ hasText: 'New York' }).first().innerText(); if (!ny.includes('14 days from moving out') || !ny.includes('Up to $50.00') || !ny.includes('no fee before day 6') || !ny.includes('30, 60, 90 days by length of occupancy')) throw new Error('NY row ' + ny);
    const wa = await p.locator('table tbody tr').filter({ hasText: 'Washington' }).first().innerText(); if (!wa.includes('Cause required') || !wa.includes('90 days')) throw new Error('WA row ' + wa);
    const ct = await p.locator('table tbody tr').filter({ hasText: 'Connecticut' }).first().innerText(); if (!ct.includes('Set by the lease')) throw new Error('CT row ' + ct);
    const de = await p.locator('table tbody tr').filter({ hasText: 'Delaware' }).first().innerText(); if (!de.includes('60 days from the first of the following month') || !de.includes('no fee before day 6')) throw new Error('DE row ' + de);
    if (!(await p.locator('a[href="/states/utah/"]').count()) || !(await p.locator('a[href="/states/west-virginia/"]').count())) throw new Error('state links');
    return '50 rows, NY / WA / CT / DE summaries';
  }],
  ['/states/utah/', async (p) => {
    const h = await p.locator('h1').innerText(); if (!h.startsWith('Utah')) throw new Error('h1 ' + h);
    const body = await p.locator('main').innerText();
    for (const t of ['57-17-3', '57-22-4', '78B-6-802', '2026-12-31', 'le.utah.gov', 'send electronically by a means you provided', 'greater of 10 percent', 'Set by the lease', '15 days, to the end of a rental period', 'Up to $150.00 on $1,500 rent', 'civil penalty of $100']) if (!body.includes(t)) throw new Error('UT page missing ' + t);
    for (const href of ['/security-deposit-return-deadline-calculator/?state=UT', '/late-rent-fee-checker/?state=UT', '/notice-to-vacate-date-calculator/?state=UT', '/rent-increase-notice-generator/?state=UT', '/notice-to-vacate-letter-generator/?state=UT', '/move-out-inspection-checklist/?state=UT']) if (!(await p.locator('a[href="' + href + '"]').count())) throw new Error('UT link ' + href);
    if (await p.locator('a[href="/states/utah/"]').count()) throw new Error('UT links to itself');
    return 'facts, sections, six deep links';
  }],
  ['/states/new-york/', async (p) => {
    const body = await p.locator('main').innerText();
    for (const t of ['7-108', '238-a', '226-c', 'Tenant’s notice to end a month-to-month tenancy\t1 month, to the end of a rental period', '30, 60, 90 days by length of occupancy, for increases of 5 percent or more', 'Yes']) if (!body.includes(t)) throw new Error('NY page missing ' + t);
    return 'NY facts';
  }],
  ['/states/alaska/', async (p) => {
    const body = await p.locator('main').innerText();
    for (const t of ['34.03.070(a) to (e), (g) and (h)', 'akleg.gov', 'Alaska Statutes 2025', 'more than $2,000 a month', 'Week-to-week notice\t14 days', '2027-01-01']) if (!body.includes(t)) throw new Error('AK page missing ' + t);
    if (body.includes('While rent is current, either party')) throw new Error('AK month-to-month wrongly conditioned on current rent');
    return 'AK from the official text';
  }],
  ['/states/texas/', async (p) => {
    const body = await p.locator('main').innerText();
    for (const t of ['92.1041', 'postmarked by the 30th day', 'Week-to-week notice\t7 days', '92.0191', '2026-12-30', 'current through the 89th Legislature']) if (!body.includes(t)) throw new Error('TX page missing ' + t);
    return 'TX from the official text';
  }],
  ['/states/georgia/', async (p) => {
    const body = await p.locator('main').innerText();
    for (const t of ['44-7-35(b) and (c)', 'three times the sum improperly withheld', '90 days after mailing', '2026-12-29']) if (!body.includes(t)) throw new Error('GA page missing ' + t);
    return 'GA penalty from 44-7-35';
  }],
  ['/security-deposit-return-deadline-calculator/?state=UT', async (p) => {
    const v = await p.locator('#state').inputValue(); if (v !== 'UT') throw new Error('preselect ' + v);
    const t = await best(p); if (t !== 'November 30, 2026') throw new Error('UT from the query ' + t);
    const sub = await p.locator('#out .stat.best span').innerText(); if (!sub.includes('Utah')) throw new Error('UT label ' + sub);
    return 'deep link preselects Utah';
  }],
  ['/late-rent-fee-checker/?state=ZZ', async (p) => { const v = await p.locator('#state').inputValue(); if (v !== 'TX') throw new Error('unknown state should keep the default ' + v); return 'unknown state ignored'; }],
  ['/shots/', async (p) => { const n = await p.locator('.card').count(); if (n < 1) throw new Error('shots ' + n); return n + ' shot(s)'; }],
  ['/shots/your-deposit-deadline/', async (p) => {
    const set = async (o) => { for (const [k, v] of Object.entries(o)) { if (k === 'state') await p.selectOption('select[name=' + k + ']', v); else await p.fill('input[name=' + k + ']', v); } return p.locator('#c-date').innerText(); };
    let t = await set({ state: 'CA', term: '2026-12-31', out: '2026-12-31' }); if (t !== 'January 21, 2027') throw new Error('CA 21 ' + t);
    const img = await p.locator('#c-img').getAttribute('src'); if (!img || !img.startsWith('data:image/png')) throw new Error('card image missing');
    if ((await p.locator('#c-start').innerText()) !== 'December 31, 2026') throw new Error('start ' + (await p.locator('#c-start').innerText()));
    t = await set({ state: 'NY' }); if (t !== 'January 14, 2027') throw new Error('NY 14 ' + t);
    t = await set({ state: 'AZ' }); if (t !== 'January 20, 2027') throw new Error('AZ 14 business days ' + t);
    t = await set({ state: 'CO' }); if (t !== 'January 31, 2027') throw new Error('CO one month ' + t);
    t = await set({ state: 'TN' }); if (t !== 'No fixed deadline') throw new Error('TN ' + t);
    t = await set({ state: 'TX' }); if (t !== 'January 30, 2027' || !(await p.locator('#c-note').innerText()).includes('forwarding address')) throw new Error('TX ' + t);
    t = await set({ state: 'IL', term: '2026-12-15', out: '2026-12-31' }); if (t !== 'January 30, 2027') throw new Error('IL later-of ' + t);
    t = await set({ state: 'PA' }); if (t !== 'January 14, 2027') throw new Error('PA earlier-of ' + t);
    const src = await p.locator('#c-source').innerText(); if (!src.includes('250.512') || !src.includes('read in the')) throw new Error('source ' + src.slice(0, 120));
    return 'CA 21 / NY 14 / AZ business days / CO month / TN none / TX address note / IL later / PA earlier, card drawn';
  }],
  ['/about/', async () => 'ok'], ['/privacy/', async () => 'ok'], ['/terms/', async () => 'ok'],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(page.url() + ' ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(page.url() + ' ' + m.text()); });
let failed = 0;
for (const [url, fn] of checks) {
  try { const r = await page.goto(base + url); if (r.status() !== 200) throw new Error('status ' + r.status()); const out = await fn(page); await page.screenshot({ path: path.join(shots, url.replace(/\//g, '_') || '_home') + '.png' }); console.log('PASS', url, out || ''); }
  catch (e) { failed++; console.log('FAIL', url, e.message); }
}
const mob = await browser.newContext({ ...devices['iPhone 13'] });
const mp = await mob.newPage();
for (const u of ['/shots/', '/shots/your-deposit-deadline/', '/states/', '/states/california/', '/security-deposit-return-deadline-calculator/', '/prorated-rent-calculator/', '/late-rent-fee-checker/', '/notice-to-vacate-date-calculator/', '/rent-increase-notice-generator/', '/notice-to-vacate-letter-generator/', '/move-out-inspection-checklist/']) {
  await mp.goto(base + u);
  if (await mp.locator('#go').count()) { await mp.fill('input[name=tn]', 'Sam Rivera'); await mp.fill('textarea[name=prop]', 'Apt 4B, 88 Elm Avenue, Columbus, OH 43215'); await mp.click('#go'); }
  const over = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  if (over) { failed++; console.log('FAIL mobile overflow on ' + u); } else console.log('PASS mobile no horizontal overflow on ' + u);
}
await mp.screenshot({ path: path.join(shots, '_mobile_prorated.png') });
// Print view of the rent increase letter: chrome hidden, sheet visible
const pp = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await pp.goto(base + '/rent-increase-notice-generator/'); await pp.fill('input[name=ll]', 'A'); await pp.fill('input[name=tn]', 'B'); await pp.click('#go');
await pp.emulateMedia({ media: 'print' });
const printOk = await pp.evaluate(() => { const visible = (sel) => document.querySelector(sel).getClientRects().length > 0; return !visible('.nav') && !visible('h1') && visible('#sheet') && !visible('.actions'); });
if (!printOk) { failed++; console.log('FAIL print view of the rent increase notice'); } else console.log('PASS print view shows only the notice letter');
await pp.close();
// Print view of the two new sheets
for (const [u, fill] of [['/notice-to-vacate-letter-generator/', 'input[name=tn]'], ['/move-out-inspection-checklist/', 'input[name=tn]']]) {
  const pq = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await pq.goto(base + u); await pq.fill(fill, 'A'); await pq.click('#go');
  await pq.emulateMedia({ media: 'print' });
  const ok = await pq.evaluate(() => { const visible = (sel) => document.querySelector(sel).getClientRects().length > 0; return !visible('.nav') && !visible('h1') && visible('#sheet') && !visible('.actions') && !visible('#out'); });
  if (!ok) { failed++; console.log('FAIL print view of ' + u); } else console.log('PASS print view shows only the sheet on ' + u);
  await pq.close();
}
await browser.close(); server.close();
if (errors.length) { console.log('Console/page errors:', errors); failed++; }
console.log(failed ? `${failed} failure(s)` : 'All checks passed');
process.exit(failed ? 1 : 0);
