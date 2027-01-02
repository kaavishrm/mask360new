// Loads each saved fixture, injects the content scripts the way the browser would, and checks the shelf.
// Run: node test/run.mjs
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtureFor = (p) => p.startsWith('/c/') ? 'chatgpt' : p.startsWith('/chat/') ? 'claude' : p.startsWith('/app/') ? 'gemini' : null;
const server = http.createServer(async (req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  const fx = fixtureFor(p);
  const file = fx ? path.join(root, 'test', 'fixtures', fx + '.html') : path.join(root, p);
  try { await stat(file); res.writeHead(200, { 'content-type': file.endsWith('.js') ? 'text/javascript' : file.endsWith('.json') ? 'application/json' : 'text/html' }); res.end(await readFile(file)); }
  catch { res.writeHead(404); res.end('nf'); }
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;

let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' ' + detail : '')); if (!ok) failed++; };

// Manifest sanity
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
check('manifest v3', manifest.manifest_version === 3);
check('manifest content scripts cover the three sites', ['https://chatgpt.com/*', 'https://claude.ai/*', 'https://gemini.google.com/*'].every((m) => manifest.content_scripts[0].matches.includes(m)));
for (const f of [...manifest.content_scripts[0].js, ...Object.values(manifest.icons)]) { try { await stat(path.join(root, f)); check('file exists ' + f, true); } catch { check('file exists ' + f, false); } }
check('only the storage permission is requested', JSON.stringify(manifest.permissions) === JSON.stringify(['storage']));

// Store listing assets (milestone 6): sizes from developer.chrome.com/docs/webstore/images, summary limit from best-listing
const jpegSize = (b) => { let i = 2; while (i < b.length) { if (b[i] !== 0xFF) return null; const m = b[i + 1]; if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) }; i += 2 + b.readUInt16BE(i + 2); } return null; };
const pngSize = (b) => ({ w: b.readUInt32BE(16), h: b.readUInt32BE(20) });
for (const [f, w, h] of [['screenshot-1-folders.jpg', 1280, 800], ['screenshot-2-search.jpg', 1280, 800], ['screenshot-3-claude.jpg', 1280, 800], ['screenshot-4-gemini.jpg', 1280, 800], ['promo-small-440x280.jpg', 440, 280], ['promo-marquee-1400x560.jpg', 1400, 560], ['icon-128.png', 128, 128]]) {
  try { const b = await readFile(path.join(root, 'store', f)); const s = f.endsWith('.png') ? pngSize(b) : jpegSize(b); check('store asset ' + f + ' is ' + w + 'x' + h, s && s.w === w && s.h === h, JSON.stringify(s)); }
  catch { check('store asset ' + f + ' exists', false); }
}
const listing = await readFile(path.join(root, 'store', 'listing.md'), 'utf8');
const summary = (listing.split('## Summary')[1] || '').split('##')[0].trim();
check('store listing summary is 132 characters or fewer', summary.length > 0 && summary.length <= 132, summary.length + ' chars');
check('store listing has the privacy practices fields', ['Single purpose', 'storage', 'Remote code', 'Data usage disclosure', 'Privacy policy URL'].every((k) => listing.includes(k)));
check('store privacy policy present and names the storage area and the sites', await readFile(path.join(root, 'store', 'privacy-policy.md'), 'utf8').then((t) => t.includes('chrome.storage.local') && t.includes('gemini.google.com')));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
async function load(url) {
  await page.goto(base + url);
  for (const js of manifest.content_scripts[0].js) await page.addScriptTag({ url: base + '/' + js });
  await page.waitForSelector('#conversation-shelf', { state: 'attached' });
}
const titles = () => page.locator('#shelf-list a').allInnerTexts();

// ChatGPT fixture, served at a conversation URL so the active item can be checked
await load('/c/aaa-111');
check('chatgpt adapter detected from link shapes', await page.evaluate(() => window.ConversationShelf.detect().id) === 'chatgpt');
let t = await titles();
check('chatgpt: three conversations, deduplicated, nav only', JSON.stringify(t) === JSON.stringify(['Trip to Goa budget', 'Python regex help', 'Resume rewrite']), JSON.stringify(t));
check('chatgpt: hrefs are absolute', (await page.locator('#shelf-list a').evaluateAll((as) => as.every((a) => a.href.startsWith('http')))));
check('chatgpt: current conversation marked active', await page.locator('#shelf-list a.active').getAttribute('data-id') === 'aaa-111');
check('chatgpt: count shows 3', (await page.locator('#conversation-shelf .count').innerText()) === '3');
// Live update when the site adds a conversation
await page.evaluate(() => { const li = document.createElement('li'); li.innerHTML = '<a href="/c/ddd-444">New chat about PF</a>'; document.querySelector('nav ol:last-of-type').appendChild(li); });
await page.waitForFunction(() => document.querySelector('#conversation-shelf').shadowRoot.querySelectorAll('#shelf-list a').length === 4, null, { timeout: 3000 }).catch(() => {});
t = await titles();
check('chatgpt: list updates after the page adds a link', t.length === 4 && t[3] === 'New chat about PF', JSON.stringify(t));
// Filter
await page.locator('#conversation-shelf .filter').fill('regex');
t = await titles();
check('chatgpt: title search narrows the list', JSON.stringify(t) === JSON.stringify(['Python regex help']), JSON.stringify(t));
check('chatgpt: a title-only hit carries no snippet', (await page.locator('#shelf-list .snip').count()) === 0);
await page.locator('#conversation-shelf .filter').fill('');
// Collapse persists across reload
await page.locator('#conversation-shelf .toggle').click();
check('collapse hides the list', await page.locator('#shelf-list').isHidden());
await load('/c/aaa-111');
check('collapsed state survives reload', await page.locator('#conversation-shelf .shelf').evaluate((el) => el.classList.contains('collapsed')));
await page.locator('#conversation-shelf .toggle').click();
check('expand shows the list again', await page.locator('#shelf-list').isVisible());
const shots = path.join(root, 'test', 'shots');
await import('node:fs/promises').then((fs) => fs.mkdir(shots, { recursive: true }));
await page.screenshot({ path: path.join(shots, 'chatgpt.png') });

// Folders (milestone 2), on the chatgpt fixture with the localStorage fallback
await load('/c/aaa-111');
const chips = () => page.locator('#shelf-folders .chip[data-id]').allInnerTexts();
check('folders: the new-folder form is hidden until asked for', await page.locator('#shelf-newf').isHidden());
check('folders: only the All chip before any folder exists', JSON.stringify(await chips()) === JSON.stringify(['All3']), JSON.stringify(await chips()));
await page.locator('#shelf-folders .add').click();
await page.locator('#shelf-newf input').fill('Trips');
await page.locator('#shelf-newf button[type=submit]').click();
check('folders: the form hides again after saving', await page.locator('#shelf-newf').isHidden());
check('folders: new folder appears, selected, empty', JSON.stringify(await chips()) === JSON.stringify(['All3', 'Trips0', 'Unfiled3']), JSON.stringify(await chips()));
check('folders: selected folder shows its empty message', (await page.locator('#shelf-list .empty').innerText()) === 'Nothing in this folder yet.');
await page.locator('#shelf-folders .chip[data-id=""]').click();
await page.locator('#shelf-list select[data-id="aaa-111"]').selectOption({ label: 'Trips' });
check('folders: filing a conversation updates the counts', JSON.stringify(await chips()) === JSON.stringify(['All3', 'Trips1', 'Unfiled2']), JSON.stringify(await chips()));
await page.locator('#shelf-folders .chip', { hasText: 'Trips' }).click();
t = await titles();
check('folders: folder filter shows only the filed conversation', JSON.stringify(t) === JSON.stringify(['Trip to Goa budget']), JSON.stringify(t));
await page.locator('#shelf-folders .chip', { hasText: 'Unfiled' }).click();
t = await titles();
check('folders: unfiled filter shows the rest', JSON.stringify(t) === JSON.stringify(['Python regex help', 'Resume rewrite']), JSON.stringify(t));
await load('/c/bbb-222');
check('folders: folder and filing survive reload', JSON.stringify(await chips()) === JSON.stringify(['All3', 'Trips1', 'Unfiled2']), JSON.stringify(await chips()));
check('folders: the select shows the stored folder after reload', (await page.locator('#shelf-list select[data-id="aaa-111"]').evaluate((s) => s.selectedOptions[0].textContent)) === 'Trips');
await page.locator('#shelf-folders .chip', { hasText: 'Trips' }).click();
await page.locator('#shelf-tools .rename').click();
await page.locator('#shelf-newf input').fill('Travel');
await page.locator('#shelf-newf button[type=submit]').click();
check('folders: rename keeps the filing', JSON.stringify(await chips()) === JSON.stringify(['All3', 'Travel1', 'Unfiled2']), JSON.stringify(await chips()));
await page.locator('#shelf-folders .chip', { hasText: 'Travel' }).click();
await page.locator('#shelf-tools .del').click();
check('folders: delete removes the folder and unfiles its conversations', JSON.stringify(await chips()) === JSON.stringify(['All3']), JSON.stringify(await chips()));
check('folders: data persisted in localStorage for the site', await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('conversationShelf.v1.chatgpt')); return d && d.folders.length === 0 && Object.keys(d.assign).length === 0; }));
await page.screenshot({ path: path.join(shots, 'folders.png') });

// Search (milestone 3): message text of opened conversations is indexed locally and searched with titles
const meta = () => page.locator('#shelf-meta span').innerText();
const waitIndexed = (n) => page.waitForFunction((n) => (document.querySelector('#conversation-shelf').shadowRoot.querySelector('#shelf-meta span') || {}).textContent === 'Messages searchable for ' + n + ' of 3', n, { timeout: 4000 }).catch(() => {});
await load('/c/aaa-111'); await waitIndexed(1);
check('search: opening a conversation indexes its messages', (await meta()) === 'Messages searchable for 1 of 3', await meta());
await page.locator('#conversation-shelf .filter').fill('palolem');
t = await titles();
check('search: a word from the messages finds the conversation', t.length === 1 && t[0].startsWith('Trip to Goa budget'), JSON.stringify(t));
check('search: the hit is badged and shows a snippet with the match marked', (await page.locator('#shelf-list .badge').innerText()) === 'in messages' && (await page.locator('#shelf-list .snip mark').innerText()) === 'Palolem' && (await page.locator('#shelf-list .snip').innerText()).includes('three nights'));
await page.locator('#conversation-shelf .filter').fill('palolem regex');
check('search: every word must match within one conversation', (await page.locator('#shelf-list .empty').innerText()) === 'Nothing matches in titles or the messages searched so far.');
await page.locator('#conversation-shelf .filter').fill('goa 9,000');
t = await titles();
check('search: words can come from the title and the text together', t.length === 1 && t[0].startsWith('Trip to Goa budget'), JSON.stringify(t));
await page.locator('#conversation-shelf .filter').fill('');
await load('/c/bbb-222'); await waitIndexed(2);
check('search: a second opened conversation joins the index', (await meta()) === 'Messages searchable for 2 of 3', await meta());
await page.locator('#conversation-shelf .filter').fill('lookahead');
t = await titles();
check('search: finds text in the second conversation', t.length === 1 && t[0].startsWith('Python regex help'), JSON.stringify(t));
await page.locator('#conversation-shelf .filter').fill('');
check('search: index persisted in localStorage with capped text', await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('conversationShelf.index.v1.chatgpt')); return d && Object.keys(d).length === 2 && d['aaa-111'].title === 'Trip to Goa budget' && d['aaa-111'].text.includes('Palolem') && !d['aaa-111'].text.includes('Lookahead'); }));
check('search: stored text is capped at TEXT_CAP characters', await page.evaluate(async () => { const S = window.ConversationShelfStore; await S.indexText('captest', 'x1', 'T', 'a'.repeat(S.TEXT_CAP + 5000)); const d = await S.loadIndex('captest'); return d.x1.text.length === S.TEXT_CAP; }));
check('search: the index does not mark a title-only match as in messages', await page.evaluate(() => { const m = window.ConversationShelf.match('goa budget', 'Trip to Goa budget', ''); return m && m.inTitle && m.snippet === ''; }));
// Folder filter and search combine
await page.locator('#shelf-folders .add').click(); await page.locator('#shelf-newf input').fill('Trips'); await page.locator('#shelf-newf button[type=submit]').click();
await page.locator('#shelf-folders .chip[data-id=""]').click();
await page.locator('#shelf-list select[data-id="aaa-111"]').selectOption({ label: 'Trips' });
await page.locator('#shelf-folders .chip', { hasText: 'Trips' }).click();
await page.locator('#conversation-shelf .filter').fill('lookahead');
check('search: folder filter and search combine (no hit in this folder)', (await page.locator('#shelf-list .empty').innerText()) === 'Nothing matches in titles or the messages searched so far.');
await page.locator('#conversation-shelf .filter').fill('palolem');
t = await titles();
check('search: folder filter and search combine (hit in this folder)', t.length === 1 && t[0].startsWith('Trip to Goa budget'), JSON.stringify(t));
await page.locator('#conversation-shelf .filter').fill('');
await page.locator('#shelf-folders .chip[data-id=""]').click();
await page.locator('#shelf-folders .chip', { hasText: 'Trips' }).click(); await page.locator('#shelf-tools .del').click();
await page.screenshot({ path: path.join(shots, 'search.png') });
await page.locator('#shelf-meta .clear-index').click();
check('search: clear forgets the stored text', (await meta()) === 'Open a conversation to make its messages searchable' && await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('conversationShelf.index.v1.chatgpt'))) === '{}'));

// Export (milestone 4): the open conversation as Markdown with roles, a folder as a zip of Markdown files
await load('/c/aaa-111'); await waitIndexed(1);
const msgs = await page.evaluate(() => window.ConversationShelf.pageMessages());
check('export: messages split with roles from class names', msgs.length === 3 && msgs[1].role === 'user' && msgs[1].text.startsWith('Plan a four night') && msgs[2].role === 'assistant' && msgs[2].text.startsWith('Stay at Palolem'), JSON.stringify(msgs).slice(0, 300));
let [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#shelf-export').click()]);
check('export: Markdown file named after the title', dl.suggestedFilename() === 'trip-to-goa-budget.md', dl.suggestedFilename());
let md = await readFile(await dl.path(), 'utf8');
check('export: Markdown has the title, source and labelled messages', md.startsWith('# Trip to Goa budget\n') && md.includes('Source: http') && md.includes('Site: ChatGPT') && md.includes('**You:** Plan a four night') && md.includes('**Assistant:** Stay at Palolem') && !md.includes('\u2014'), md.slice(0, 300));
check('export: messages with roles are stored in the index', await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('conversationShelf.index.v1.chatgpt')); return d['aaa-111'].msgs.length === 3 && d['aaa-111'].msgs[2].role === 'assistant'; }));
await load('/c/bbb-222'); await waitIndexed(2);
await page.locator('#shelf-folders .add').click(); await page.locator('#shelf-newf input').fill('Trips'); await page.locator('#shelf-newf button[type=submit]').click();
await page.locator('#shelf-folders .chip[data-id=""]').click();
for (const id of ['aaa-111', 'bbb-222', 'ccc-333']) await page.locator('#shelf-list select[data-id="' + id + '"]').selectOption({ label: 'Trips' });
await page.locator('#shelf-folders .chip', { hasText: 'Trips' }).click();
[dl] = await Promise.all([page.waitForEvent('download'), page.locator('#shelf-tools .zip').click()]);
check('export: folder zip named after the folder', dl.suggestedFilename() === 'trips.zip', dl.suggestedFilename());
const zipPath = path.join(shots, 'trips.zip'); await dl.saveAs(zipPath);
const zipInfo = execFileSync('python3', ['-I', '-c', 'import zipfile,sys,json\nz=zipfile.ZipFile(sys.argv[1])\nprint(json.dumps({"bad": z.testzip(), "names": z.namelist(), "a": z.read("trip-to-goa-budget-aaa-111.md").decode(), "c": z.read("resume-rewrite-ccc-333.md").decode()}))', zipPath], { encoding: 'utf8' });
const zi = JSON.parse(zipInfo);
check('export: zip passes zipfile integrity check with one file per conversation', zi.bad === null && JSON.stringify(zi.names) === JSON.stringify(['trip-to-goa-budget-aaa-111.md', 'python-regex-help-bbb-222.md', 'resume-rewrite-ccc-333.md']), JSON.stringify(zi.names) + ' bad=' + zi.bad);
check('export: zip entries carry the stored messages, and a stub for an unopened conversation', zi.a.includes('**Assistant:** Stay at Palolem') && zi.c.includes('No message text has been captured') && zi.c.includes('Source: http'), zi.c.slice(0, 200));
await page.locator('#shelf-folders .chip', { hasText: 'Trips' }).click(); await page.locator('#shelf-tools .del').click();
check('export: zip writer round-trips non-ASCII text', await (async () => { const bytes = await page.evaluate(() => Array.from(window.ConversationShelfExport.zip([{ name: 'a.md', text: 'Rupees \u20b9 1,000 and caf\u00e9' }, { name: 'b.md', text: 'second' }]))); const fp = path.join(shots, 'unit.zip'); await import('node:fs/promises').then((fs) => fs.writeFile(fp, Buffer.from(bytes))); const out = execFileSync('python3', ['-I', '-c', 'import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1])\nprint(z.testzip(), z.read("a.md").decode(), z.read("b.md").decode(), sep="|")', fp], { encoding: 'utf8' }).trim(); return out === 'None|Rupees \u20b9 1,000 and caf\u00e9|second'; })());

// Storage backend: with a chrome.storage.local shim present, folders go there and not to localStorage
const ctx2 = await browser.newContext({ viewport: { width: 1200, height: 800 } });
await ctx2.addInitScript(() => { window.chrome = { storage: { local: { _d: {}, get(k, cb) { cb({ [k]: this._d[k] }); }, set(o, cb) { Object.assign(this._d, o); if (cb) cb(); } } } }; });
const p2 = await ctx2.newPage();
await p2.goto(base + '/c/aaa-111');
for (const js of manifest.content_scripts[0].js) await p2.addScriptTag({ url: base + '/' + js });
await p2.waitForSelector('#conversation-shelf', { state: 'attached' });
check('store: chrome.storage.local backend detected when present', await p2.evaluate(() => window.ConversationShelfStore.backend()) === 'chrome.storage.local');
await p2.locator('#shelf-folders .add').click(); await p2.locator('#shelf-newf input').fill('Work'); await p2.locator('#shelf-newf button[type=submit]').click();
check('store: folder written to chrome.storage.local, not localStorage', await p2.evaluate(() => { const d = window.chrome.storage.local._d['conversationShelf.v1.chatgpt']; return d && d.folders.length === 1 && d.folders[0].name === 'Work' && localStorage.getItem('conversationShelf.v1.chatgpt') === null; }));
await p2.waitForFunction(() => !!window.chrome.storage.local._d['conversationShelf.index.v1.chatgpt'], null, { timeout: 4000 }).catch(() => {});
check('store: search index written to chrome.storage.local, not localStorage', await p2.evaluate(() => { const d = window.chrome.storage.local._d['conversationShelf.index.v1.chatgpt']; return d && d['aaa-111'] && d['aaa-111'].text.includes('Palolem') && localStorage.getItem('conversationShelf.index.v1.chatgpt') === null; }));
await ctx2.close();

// Claude fixture
await load('/chat/9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d');
check('claude adapter detected', await page.evaluate(() => window.ConversationShelf.detect().id) === 'claude');
t = await titles();
check('claude: two conversations from the nav, message link ignored', JSON.stringify(t) === JSON.stringify(['Lease agreement review', 'Weekly meal plan']), JSON.stringify(t));
check('claude: active item is the second', await page.locator('#shelf-list a.active').innerText() === 'Weekly meal plan');
await page.waitForFunction(() => (document.querySelector('#conversation-shelf').shadowRoot.querySelector('#shelf-meta span') || {}).textContent === 'Messages searchable for 1 of 2', null, { timeout: 4000 }).catch(() => {});
await page.locator('#conversation-shelf .filter').fill('quinoa');
t = await titles();
check('claude: message text searchable after opening', t.length === 1 && t[0].startsWith('Weekly meal plan') && (await page.locator('#shelf-list .snip mark').innerText()) === 'quinoa', JSON.stringify(t));
const cm = await page.evaluate(() => window.ConversationShelf.pageMessages());
check('claude: a page without role markers exports as one unlabelled message', cm.length === 1 && cm[0].role === '' && cm[0].text.includes('quinoa'), JSON.stringify(cm).slice(0, 200));
[dl] = await Promise.all([page.waitForEvent('download'), page.locator('#shelf-export').click()]);
md = await readFile(await dl.path(), 'utf8');
check('claude: Markdown export uses the Message label', dl.suggestedFilename() === 'weekly-meal-plan.md' && md.includes('**Message:** ') && md.includes('quinoa'), md.slice(0, 200));
await page.locator('#conversation-shelf .filter').fill('');

// Gemini fixture: no nav element, so every matching link counts; "/app" without an id does not
await load('/app/0a1b2c3d4e5f');
check('gemini adapter detected', await page.evaluate(() => window.ConversationShelf.detect().id) === 'gemini');
t = await titles();
check('gemini: three conversations, new-chat link excluded', JSON.stringify(t) === JSON.stringify(['Email to landlord', 'Marathon training', 'Gift ideas']), JSON.stringify(t));
check('gemini: panel title names the site', (await page.locator('#conversation-shelf .name').innerText()) === 'Gemini conversations');

// Hostname detection without links
check('hostname detection', await page.evaluate(() => window.ConversationShelf.detect(document, 'chat.openai.com').id) === 'chatgpt');

await browser.close(); server.close();
if (errors.length) { check('no page errors', false, errors.join(' | ')); } else check('no page errors', true);
console.log(failed ? `${failed} failure(s)` : 'All checks passed');
process.exit(failed ? 1 : 0);
