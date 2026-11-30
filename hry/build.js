#!/usr/bin/env node
/* ============================================================================
   BrosWars Games – build (bez knihoven, stačí Node 18+)
   Spuštění:  node build.js
   Co udělá:  • stránku každé hry  hra/<id>/index.html  (titulek, popis, Open Graph, JSON-LD)
              • sitemap.xml, robots.txt, ads.txt
              • doplní adresu webu do index.html a seznam her pro vyhledávače
              • zvýší verzi offline mezipaměti (sw.js)
   Na GitHub Pages / Netlify / Cloudflare Pages se spouští sám (viz NAVOD.md).
   ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const R = __dirname;
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.writeFileSync(path.join(R, f), s); };
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('config.js'), ctx); vm.runInContext(read('games.js'), ctx);
const CFG = ctx.window.BW_CONFIG || {}, GAMES = (ctx.window.BW_GAMES || []).filter(g => g && g.id);
const SITE = String(CFG.siteUrl || '').replace(/\/+$/, '');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let warn = 0; const W = m => { warn++; console.warn('⚠  ' + m); };

// kontrola her
const ids = new Set();
for (const g of GAMES) {
  if (!/^[a-z0-9-]+$/.test(g.id)) W(`id "${g.id}" smí mít jen malá písmena, čísla a pomlčky`);
  if (ids.has(g.id)) W(`id "${g.id}" je v seznamu dvakrát`); ids.add(g.id);
  if (!fs.existsSync(path.join(R, 'games', g.id, 'index.html'))) W(`chybí games/${g.id}/index.html`);
  for (const f of ['', '-hd', '-icon']) if (!fs.existsSync(path.join(R, 'covers', g.id + f + '.webp'))) W(`chybí covers/${g.id}${f}.webp`);
  if (!fs.existsSync(path.join(R, 'covers', g.id + '-og.jpg'))) W(`chybí covers/${g.id}-og.jpg`);
}

// stránky her
const tpl = read('hra/_template.html');
for (const d of fs.readdirSync(path.join(R, 'hra'))) {
  const p = path.join(R, 'hra', d);
  if (fs.statSync(p).isDirectory() && !ids.has(d)) fs.rmSync(p, { recursive: true, force: true });
}
const GENRE = { strategy: 'Strategy', puzzle: 'Puzzle', action: 'Action' };
for (const g of GAMES) {
  const url = `${SITE}/hra/${g.id}/`, desc = (g.cs && g.cs.long) || (g.cs && g.cs.short) || '';
  const ld = { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, url, image: `${SITE}/covers/${g.id}-og.jpg`,
    description: (g.en && g.en.long) || desc, genre: g.cat.map(c => GENRE[c] || c), gamePlatform: ['Web browser', 'Android', 'iOS', 'PC'],
    applicationCategory: 'Game', operatingSystem: 'Any', inLanguage: ['cs', 'en'], isAccessibleForFree: true,
    author: { '@type': 'Organization', name: 'BrosWars Studio' }, publisher: { '@type': 'Organization', name: 'BrosWars Studio' },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } };
  const html = tpl.replace(/{{TITLE}}/g, esc(g.title)).replace(/{{DESC}}/g, esc(desc)).replace(/{{URL}}/g, esc(url))
    .replace(/{{OG}}/g, esc(`${SITE}/covers/${g.id}-og.jpg`)).replace(/{{ID}}/g, g.id)
    .replace('{{JSONLD}}', JSON.stringify(ld).replace(/</g, '\\u003c'));
  write(`hra/${g.id}/index.html`, html);
}

// index.html – adresa webu + seznam her pro vyhledávače
let idx = read('index.html');
idx = idx.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/">`)
  .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${SITE}/assets/og.jpg">`)
  .replace(/<!--GAMES-->[\s\S]*?<!--\/GAMES-->/, '<!--GAMES--><noscript><ul>' + GAMES.map(g => `<li><a href="hra/${g.id}/">${esc(g.title)}</a></li>`).join('') + '</ul></noscript><!--/GAMES-->');
write('index.html', idx);

// sitemap, robots, ads.txt
const today = new Date().toISOString().slice(0, 10);
const urls = ['/', '/about.html', '/privacy.html', '/terms.html', ...GAMES.map(g => `/hra/${g.id}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><changefreq>${u.startsWith('/hra/') || u === '/' ? 'weekly' : 'monthly'}</changefreq><priority>${u === '/' ? '1.0' : u.startsWith('/hra/') ? '0.8' : '0.3'}</priority></url>`).join('\n') + '\n</urlset>\n');
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${SITE}/sitemap.xml\n`);
const pub = /^ca-pub-(\d{6,})$/.exec(CFG.adsenseClient || '');
write('ads.txt', pub ? `google.com, pub-${pub[1]}, DIRECT, f08c47fec0942fa0\n` : '# Až budeš mít AdSense, vlož ID do config.js (adsenseClient) a spusť build – tady se objeví řádek google.com, pub-…\n');

// verze offline mezipaměti
const h = crypto.createHash('sha1');
for (const f of ['config.js', 'games.js', 'index.html', 'assets/style.css', 'assets/app.js', 'assets/home.js', 'assets/play.js']) h.update(read(f));
/* BUSTV: verze k odkazům na skripty a styly, aby prohlížeč nikdy nemíchal starý a nový kód */
{
  const v = h.copy().digest('hex').slice(0, 8);
  const htmls = ['index.html', 'about.html', 'privacy.html', 'terms.html', 'offline.html', '404.html', 'hra/_template.html', ...GAMES.map(g => `hra/${g.id}/index.html`)];
  const re = /((?:config|games|app|home|play|style|three\.min)\.(?:js|css))(?:\?v=[0-9a-f]+)?(["'])/g;
  const meta = pub ? `<meta name="google-adsense-account" content="ca-pub-${pub[1]}">` : '';
  for (const f of htmls) { try { let t = read(f).replace(re, `$1?v=${v}$2`).replace(/\n?<meta name="google-adsense-account"[^>]*>/, ''); if (meta) t = t.replace(/(<meta charset="utf-8">)/i, `$1\n${meta}`); write(f, t); } catch (e) {} }
}
write('sw.js', read('sw.js').replace(/const VERSION = '[^']*';/, `const VERSION = 'bwg-${h.digest('hex').slice(0, 10)}';`));

if (!SITE || /example/.test(SITE)) W('v config.js nastav siteUrl na skutečnou adresu webu (teď: ' + (SITE || 'prázdné') + ')');
console.log(`✔ Hotovo: ${GAMES.length} her, ${urls.length} adres v sitemap.xml${warn ? `, upozornění: ${warn}` : ''}`);
