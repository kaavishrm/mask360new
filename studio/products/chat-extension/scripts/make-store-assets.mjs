// Renders the Chrome Web Store listing images from the fixtures: four 1280 by 800 screenshots of the
// shelf on each site, a 440 by 280 small promo tile, a 1400 by 560 marquee tile and a 128 pixel store
// icon with the 16 pixel transparent padding the store asks for. Run: node scripts/make-store-assets.mjs
// Sizes follow developer.chrome.com/docs/webstore/images (read 28 December 2026).
import http from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'store');
await mkdir(out, { recursive: true });
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
const fixtureFor = (p) => p.startsWith('/c/') ? 'chatgpt' : p.startsWith('/chat/') ? 'claude' : p.startsWith('/app/') ? 'gemini' : null;
const server = http.createServer(async (req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  const fx = fixtureFor(p);
  const file = fx ? path.join(root, 'test', 'fixtures', fx + '.html') : path.join(root, p);
  try { await stat(file); res.writeHead(200, { 'content-type': file.endsWith('.js') ? 'text/javascript' : 'text/html' }); res.end(await readFile(file)); }
  catch { res.writeHead(404); res.end('nf'); }
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

// Listing screenshots are taken on the local fixture pages, not the live sites. This stylesheet lays the
// fixture out as a plain, unbranded chat page (a grey sidebar and message bubbles) so the shelf is seen in
// context; the fixtures themselves are not changed. The trap paragraph the tests need is hidden here only.
const DRESS = `
body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1f2328;background:#f7f7f5}
nav,.sidenav{position:fixed;left:0;top:0;bottom:0;width:260px;box-sizing:border-box;padding:22px 16px;background:#ececea;overflow:auto}
nav a,.sidenav a{display:block;padding:7px 10px;border-radius:8px;color:#1f2328;text-decoration:none;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
nav h3,.sidenav h3{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#7a7f85;margin:18px 0 4px;font-weight:600}
nav ol,nav ul,.sidenav ol,.sidenav ul{list-style:none;margin:0;padding:0}
main{margin-left:260px;padding:48px 48px 48px;max-width:600px}
main > a,main article{display:none}
main p{margin:14px 0;padding:14px 18px;border-radius:16px;background:#fff;line-height:1.55;font-size:15px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
main .user p,main p:nth-of-type(odd){background:#e4efe8;margin-left:120px}
main .assistant p,main p:nth-of-type(even){margin-right:60px}
main .user p{margin-left:120px}main .assistant p{margin-right:60px;background:#fff}
body::after{content:'Shown on a sample page, not the live site';position:fixed;left:284px;bottom:18px;font-size:13px;color:#7a7f85}
`;
const dress = (page) => page.addStyleTag({ content: DRESS });
async function scene(url, fn, file) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const load = async (u) => { await page.goto(base + u); for (const js of manifest.content_scripts[0].js) await page.addScriptTag({ url: base + '/' + js }); await page.waitForSelector('#conversation-shelf', { state: 'attached' }); };
  await load(url); await dress(page);
  await fn(page, load); await dress(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, file), type: 'jpeg', quality: 92, fullPage: false });
  await ctx.close();
  console.log('wrote', file);
}
const addFolder = async (page, name) => { await page.locator('#shelf-folders .add').click(); await page.locator('#shelf-newf input').fill(name); await page.locator('#shelf-newf button[type=submit]').click(); await page.locator('#shelf-folders .chip[data-id=""]').click(); };
const file = (page, id, folder) => page.locator('#shelf-list select[data-id="' + id + '"]').selectOption({ label: folder });
const indexed = (page, n, of) => page.waitForFunction(([n, of]) => (document.querySelector('#conversation-shelf').shadowRoot.querySelector('#shelf-meta span') || {}).textContent === 'Messages searchable for ' + n + ' of ' + of, [n, of], { timeout: 4000 }).catch(() => {});

// 1. Folders on ChatGPT: two folders, every conversation filed, the open one marked.
await scene('/c/aaa-111', async (page) => {
  await addFolder(page, 'Trips'); await addFolder(page, 'Work');
  await file(page, 'aaa-111', 'Trips'); await file(page, 'bbb-222', 'Work'); await file(page, 'ccc-333', 'Work');
  await indexed(page, 1, 3);
}, 'screenshot-1-folders.jpg');
// 2. Search on ChatGPT: a word from inside a conversation finds it, with the snippet marked.
await scene('/c/aaa-111', async (page, load) => {
  await indexed(page, 1, 3); await load('/c/bbb-222'); await indexed(page, 2, 3);
  await page.locator('#conversation-shelf .filter').fill('palolem');
}, 'screenshot-2-search.jpg');
// 3. Claude: a folder and the export button on the open conversation.
await scene('/chat/9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d', async (page) => {
  await addFolder(page, 'Home');
  await file(page, '0f1e2d3c-4b5a-6978-8a9b-0c1d2e3f4a5b', 'Home'); await file(page, '9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d', 'Home');
  await indexed(page, 1, 2);
}, 'screenshot-3-claude.jpg');
// 4. Gemini: the plain list.
await scene('/app/0a1b2c3d4e5f', async () => {}, 'screenshot-4-gemini.jpg');

// Promo tiles: the icon artwork and the name on the site's paper colour, no other text (the store says to avoid text).
const art = (s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="#0f5132"/><rect x="24" y="34" width="80" height="12" rx="6" fill="#fff"/><rect x="24" y="58" width="80" height="12" rx="6" fill="#fff" opacity=".85"/><rect x="24" y="82" width="52" height="12" rx="6" fill="#fff" opacity=".7"/></svg>`;
async function tile(w, h, icon, font, file, type) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0;width:${w}px;height:${h}px;background:#faf8f3;display:flex;align-items:center;justify-content:center;gap:${Math.round(icon / 4)}px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">${art(icon)}<div style="font-weight:700;font-size:${font}px;color:#0f5132;letter-spacing:-.01em;line-height:1.05">Conversation<br>Shelf</div></body>`);
  await page.screenshot({ path: path.join(out, file), type, quality: type === 'jpeg' ? 92 : undefined, clip: { x: 0, y: 0, width: w, height: h } });
  await page.close(); console.log('wrote', file);
}
await tile(440, 280, 120, 44, 'promo-small-440x280.jpg', 'jpeg');
await tile(1400, 560, 240, 96, 'promo-marquee-1400x560.jpg', 'jpeg');
// Store icon: 96 pixel artwork inside a 128 pixel transparent square.
{
  const page = await browser.newPage({ viewport: { width: 128, height: 128 }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0;background:transparent"><div style="padding:16px;width:96px;height:96px">${art(96)}</div></body>`);
  await page.screenshot({ path: path.join(out, 'icon-128.png'), omitBackground: true, clip: { x: 0, y: 0, width: 128, height: 128 } });
  await page.close(); console.log('wrote icon-128.png');
}
await browser.close(); server.close();
