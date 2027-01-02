// Static build for the tool site. No dependencies. Run: node build.mjs
import { readdir, readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import site from './site.config.mjs';
import { loadStates, statePage, statesIndex, stateLinks } from './state-pages.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, 'public');
const tplDir = path.join(root, 'templates');

const EM_DASH = String.fromCharCode(8212);
function lint(name, html) {
  // Strip script blocks before linting prose; code may legitimately use "!".
  const prose = html.replace(/<script[\s\S]*?<\/script>/g, '');
  if (prose.includes(EM_DASH)) throw new Error(`Em dash found in ${name}`);
  return html;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function loadShots() {
  const dir = site.shotsDir ? path.join(root, site.shotsDir) : null;
  if (!dir || !existsSync(dir)) return [];
  const shots = [];
  for (const entry of (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const file = path.join(dir, entry.name, 'shot.mjs');
    if (existsSync(file)) shots.push((await import(file)).default);
  }
  return shots.reverse();
}

async function loadTools() {
  const files = (await readdir(path.join(root, 'tools'))).filter((f) => f.endsWith('.mjs')).sort();
  const tools = [];
  for (const f of files) {
    const mod = await import(path.join(root, 'tools', f));
    tools.push(mod.default);
  }
  return tools;
}

function layout(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : ''));
}

function jsonld(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
}

function toolCard(t) {
  return `<a class="card" href="/${t.slug}/"><span class="card-cat">${esc(site.categories[t.category])}</span><strong>${esc(t.title)}</strong><span>${esc(t.summary)}</span></a>`;
}

async function build() {
  const base = await readFile(path.join(tplDir, 'base.html'), 'utf8');
  const tools = await loadTools();
  const byCat = {};
  for (const t of tools) (byCat[t.category] ||= []).push(t);

  // Clean generated pages, keep assets.
  for (const entry of await readdir(out)) {
    if (entry === 'assets') continue;
    await rm(path.join(out, entry), { recursive: true, force: true });
  }

  const nav = `<nav class="nav"><a class="brand" href="/">${esc(site.name)}</a><div class="nav-links">${Object.entries(site.categories)
    .map(([k, v]) => `<a href="/#${k}">${esc(v)}</a>`)
    .join('')}<a href="/states/">States</a><a href="/shots/">Shots</a></div></nav>`;

  const footer = `<footer class="footer"><div><strong>${esc(site.name)}</strong> is a set of free calculators and documents for landlords and tenants in the United States. Everything runs in your browser. Nothing you type is sent to a server.</div><div class="footer-links"><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/sitemap.xml">Sitemap</a></div><div class="footer-note">Rules are for guidance and name the statute they rest on. Confirm anything you will rely on with a local attorney or your state's tenant agency. Updated ${site.updated}.</div></footer>`;

  // Tool pages
  for (const t of tools) {
    const related = (t.related || []).map((s) => tools.find((x) => x.slug === s)).filter(Boolean);
    const faqHtml = (t.faq || []).map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><div>${f.a}</div></details>`).join('');
    const ld = [
      jsonld({ '@context': 'https://schema.org', '@type': 'WebApplication', name: t.title, url: `${site.url}/${t.slug}/`, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: t.description }),
      jsonld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' }, { '@type': 'ListItem', position: 2, name: t.title, item: `${site.url}/${t.slug}/` }] }),
    ];
    if (t.faq?.length) ld.push(jsonld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })) }));

    const body = `
<main class="page tool-page${t.print ? ' has-sheet' : ''}">
  <p class="crumbs"><a href="/">Home</a> / <a href="/#${t.category}">${esc(site.categories[t.category])}</a></p>
  <h1>${esc(t.h1 || t.title)}</h1>
  <p class="lede">${t.intro}</p>
  <div class="ad-slot" data-slot="top"></div>
  <section class="tool" id="tool">${t.tool}</section>
  <div class="ad-slot" data-slot="mid"></div>
  <article class="explainer">${t.explainer}</article>
  ${faqHtml ? `<section class="faqs"><h2>Questions people ask</h2>${faqHtml}</section>` : ''}
  ${related.length ? `<section class="related"><h2>Related tools</h2><div class="cards">${related.map(toolCard).join('')}</div></section>` : ''}
  <div class="ad-slot" data-slot="bottom"></div>
</main>`;

    const html = layout(base, {
      lang: 'en-US',
      title: `${t.title} | ${site.name}`,
      description: t.description,
      canonical: `${site.url}/${t.slug}/`,
      site: esc(site.name),
      nav, footer, body,
      head: ld.join('\n'),
      scripts: `<script src="/assets/js/common.js"></script>${(t.lib || []).map((fn) => `<script>${fn.toString()}</script>`).join('')}<script>(${t.script.toString()})();</script>`,
    });
    await mkdir(path.join(out, t.slug), { recursive: true });
    await writeFile(path.join(out, t.slug, 'index.html'), lint(t.slug, html));
  }

  // State pages: one per state from the rule libraries, plus the index
  const states = loadStates();
  const shots = await loadShots();
  const shotCard = (sh) => `<a class="card" href="/shots/${sh.slug}/"><span class="card-cat">Shot, ${esc(sh.published)}</span><strong>${esc(sh.title)}</strong><span>${esc(sh.summary)}</span></a>`;
  const crumbLd = (name, url) => jsonld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' }, { '@type': 'ListItem', position: 2, name: 'States', item: site.url + '/states/' }, ...(name ? [{ '@type': 'ListItem', position: 3, name, item: url }] : [])] });
  for (const s of states) {
    const pg = statePage(esc, site, s, states);
    await mkdir(path.join(out, 'states', s.slug), { recursive: true });
    await writeFile(path.join(out, 'states', s.slug, 'index.html'), lint('state ' + s.slug, layout(base, { lang: 'en-US', title: pg.title, description: pg.description, canonical: pg.canonical, site: esc(site.name), nav, footer, body: pg.body, head: jsonld({ '@context': 'https://schema.org', '@type': 'WebPage', name: pg.title, url: pg.canonical, description: pg.description }) + crumbLd(s.name, pg.canonical), scripts: '' })));
  }
  {
    const pg = statesIndex(esc, site, states);
    await mkdir(path.join(out, 'states'), { recursive: true });
    await writeFile(path.join(out, 'states', 'index.html'), lint('states index', layout(base, { lang: 'en-US', title: pg.title, description: pg.description, canonical: pg.canonical, site: esc(site.name), nav, footer, body: pg.body, head: jsonld({ '@context': 'https://schema.org', '@type': 'WebPage', name: pg.title, url: pg.canonical, description: pg.description }) + crumbLd(), scripts: '' })));
  }

  // Home
  const homeBody = `
<main class="page home">
  <section class="hero"><h1>${esc(site.tagline)}</h1><p class="lede">${esc(site.heroText)}</p></section>
  <div class="ad-slot" data-slot="top"></div>
  ${Object.entries(site.categories)
    .filter(([k]) => byCat[k])
    .map(([k, v]) => `<section id="${k}" class="cat"><h2>${esc(v)}</h2><div class="cards">${byCat[k].map(toolCard).join('')}</div></section>`)
    .join('')}
  ${shots.length ? `<section id="shots" class="cat"><h2>Shots</h2><p class="lede">${esc(site.shotsLede)} <a href="/shots/">All shots</a>.</p><div class="cards">${shots.map(shotCard).join('')}</div></section>` : ''}
  <section id="states" class="cat"><h2>By state</h2><p class="lede">Every rule on this site for one state on one page, with the section and the date it was checked. <a href="/states/">All ${states.length} states in one table</a>.</p>${stateLinks(esc, states)}</section>
  <section class="why"><h2>Why these tools exist</h2>${site.whyHtml}</section>
</main>`;
  await writeFile(path.join(out, 'index.html'), lint('home', layout(base, {
    lang: 'en-US', title: `${site.name}: ${site.tagline}`, description: site.description, canonical: site.url + '/', site: esc(site.name), nav, footer, body: homeBody,
    head: jsonld({ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + '/' }), scripts: '',
  })));

  // Static pages
  for (const p of site.pages) {
    const body = `<main class="page prose"><h1>${esc(p.title)}</h1>${p.html}</main>`;
    await mkdir(path.join(out, p.slug), { recursive: true });
    await writeFile(path.join(out, p.slug, 'index.html'), lint(p.slug, layout(base, { lang: 'en-US', title: `${p.title} | ${site.name}`, description: p.description, canonical: `${site.url}/${p.slug}/`, site: esc(site.name), nav, footer, body, head: '', scripts: '' })));
  }

  // Weekly shots: authored in the site's shots folder, published under /shots/<slug>/ with the site chrome
  for (const sh of shots) {
    const body = `
<main class="page tool-page shot-page">
  <p class="crumbs"><a href="/">Home</a> / <a href="/shots/">Shots</a></p>
  <h1>${esc(sh.title)}</h1>
  <p class="lede">${sh.intro}</p>
  ${sh.body}
  <div class="ad-slot" data-slot="bottom"></div>
  <p class="tiny">Published ${esc(sh.published)}. <a href="/shots/">All shots</a>.</p>
</main>`;
    await mkdir(path.join(out, 'shots', sh.slug), { recursive: true });
    await writeFile(path.join(out, 'shots', sh.slug, 'index.html'), lint('shot ' + sh.slug, layout(base, {
      lang: 'en-US', title: `${sh.title} | ${site.name}`, description: sh.description, canonical: `${site.url}/shots/${sh.slug}/`, site: esc(site.name), nav, footer, body,
      head: jsonld({ '@context': 'https://schema.org', '@type': 'WebPage', name: sh.title, url: `${site.url}/shots/${sh.slug}/`, description: sh.description, datePublished: sh.published }),
      scripts: `<script src="/assets/js/common.js"></script>${(sh.lib || []).map((fn) => `<script>${fn.toString()}</script>`).join('')}<script>(${sh.script.toString()})();</script>`,
    })));
  }
  if (shots.length) {
    await mkdir(path.join(out, 'shots'), { recursive: true });
    await writeFile(path.join(out, 'shots', 'index.html'), lint('shots index', layout(base, {
      lang: 'en-US', title: `Shots | ${site.name}`, description: site.shotsDescription || 'One small shareable page a week.', canonical: `${site.url}/shots/`, site: esc(site.name), nav, footer,
      body: `<main class="page home"><section class="hero"><h1>Shots</h1><p class="lede">${esc(site.shotsLede || 'One small shareable page a week.')}</p></section><div class="cards">${shots.map(shotCard).join('')}</div></main>`, head: '', scripts: '',
    })));
  }

  // 404
  await writeFile(path.join(out, '404.html'), layout(base, { lang: 'en-US', title: `Not found | ${site.name}`, description: '', canonical: site.url + '/', site: esc(site.name), nav, footer, body: `<main class="page prose"><h1>That page is not here</h1><p><a href="/">Back to all tools</a></p></main>`, head: '<meta name="robots" content="noindex">', scripts: '' }));

  // Sitemap and robots
  const urls = ['/', ...tools.map((t) => `/${t.slug}/`), '/states/', ...states.map((s) => `/states/${s.slug}/`), ...site.pages.map((p) => `/${p.slug}/`), ...(shots.length ? ['/shots/', ...shots.map((sh) => `/shots/${sh.slug}/`)] : [])];
  await writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.url}${u}</loc><lastmod>${site.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);

  console.log(`Built ${tools.length} tools, ${site.pages.length} pages, ${states.length} state pages, ${shots.length} shot(s) -> ${path.relative(root, out)}`);
}

build().catch((e) => { console.error(e); process.exit(1); });
