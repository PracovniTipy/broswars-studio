/* BrosWars Games – společné jádro (jazyk, hry, statistiky, reklamy, cookies, hlavička, patička) */
(function () {
  'use strict';
  const ROOT = document.documentElement.dataset.root || '';
  const CFG = window.BW_CONFIG || {};
  const GAMES = (window.BW_GAMES || []).filter(g => g && g.id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------------- jazyk ---------------- */
  const DICT = {
    cs: {
      games: 'Hry', arena: 'Aréna', boards: 'Žebříčky', about: 'O nás', studio: 'Studio',
      play: 'Hrát', playNow: 'Hrát hned', playFree: 'Hrát zdarma', allGames: 'Všechny hry',
      hudA: 'Herní aréna BrosWars', hudB: 'Zdarma · bez stahování · bez registrace',
      h1b: 'Games', lead: 'Všechny hry studia BrosWars na jednom místě. Jedno klepnutí a hraješ – na mobilu i na počítači.',
      arenaTag: '02 · Arzenál her', arenaH: 'Vyber si <em>hru.</em>', arenaP: 'Otoč kruhem – tahem, kolečkem nebo šipkami. Hra vepředu se spustí jedním klepnutím.',
      featTag: '02 · Doporučená hra', featH: 'Dnes <em>v aréně.</em>',
      allTag: '01 · Katalog', allH: 'Všechny <em>hry.</em>', allP: 'Strategie, hádanky i akce. Každá běží přímo v prohlížeči.', allCat: 'Vše',
      recentTag: 'Pokračuj', recentH: 'Naposledy <em>hrané.</em>',
      boardsTag: '03 · Žebříčky', fresh: 'Nové', freshP: 'Čerstvě z dílny studia.', top: 'Nejhranější', topP: 'Co na tomhle zařízení hraješ nejčastěji.',
      strategy: 'Strategie', puzzle: 'Puzzle', action: 'Akce',
      new: 'Novinka', hot: 'Populární', plays: 'spuštění', none: 'Zatím nic – spusť svou první hru a objeví se tady.',
      landscape: 'Na šířku', portrait: 'Na výšku', any: 'Libovolně', free: 'Zdarma', inBrowser: 'v prohlížeči', category: 'Kategorie', orientation: 'Orientace', price: 'Cena',
      studioH: 'Postaveno v <em>BrosWars Studio.</em>', studioP: 'Malé české studio her a AI nástrojů. Každou hru tady jsme navrhli, nakreslili a naprogramovali sami.', studioBtn: 'Navštívit studio',
      footP: 'Herní aréna BrosWars Studio. Všechny hry běží přímo v prohlížeči, zdarma.',
      fLinks: 'Odkazy', fInfo: 'Informace', contact: 'Kontakt', privacy: 'Ochrana soukromí', terms: 'Podmínky', cookieSet: 'Nastavení cookies', rights: 'Všechna práva vyhrazena.',
      cookieTxt: 'Používáme nezbytné úložiště prohlížeče (uložení postupu a nastavení). Reklamy od Googlu mohou používat cookies – s tvým souhlasem i pro personalizaci.',
      cookieAll: 'Přijmout vše', cookieNec: 'Jen nezbytné', more: 'Více',
      ad: 'Reklama', back: 'Zpět na hry', fullscreen: 'Celá obrazovka', share: 'Sdílet', exitFs: 'Ukončit celou obrazovku', live: 'Živě',
      loading: 'Načítám hru…', aboutGame: 'O hře', controls: 'Ovládání', like: 'Mohlo by se ti <em>líbit.</em>', likeTag: 'Další z arény',
      rotateT: 'Otoč telefon', rotateP: 'Tahle hra se hraje na šířku.', copied: 'Odkaz zkopírován', reload: 'Restartovat',
      notFound: 'Tahle hra tu není', notFoundP: 'Možná se přestěhovala. Vyber si jinou v aréně.',
      offline: 'Jsi offline', offlineP: 'Hry potřebují internet. Až se připojíš, pokračuj.', prev: 'Předchozí', next: 'Další'
    },
    en: {
      games: 'Games', arena: 'Arena', boards: 'Charts', about: 'About', studio: 'Studio',
      play: 'Play', playNow: 'Play now', playFree: 'Play free', allGames: 'All games',
      hudA: 'BrosWars game arena', hudB: 'Free · no download · no sign-up',
      h1b: 'Games', lead: 'Every BrosWars Studio game in one place. One tap and you play – on mobile and desktop.',
      arenaTag: '02 · Game arsenal', arenaH: 'Pick your <em>game.</em>', arenaP: 'Spin the ring – drag, scroll or use the arrows. The game in front starts with one tap.',
      featTag: '02 · Featured game', featH: 'Today <em>in the arena.</em>',
      allTag: '01 · Catalogue', allH: 'All <em>games.</em>', allP: 'Strategy, puzzles and action. Every one runs right in your browser.', allCat: 'All',
      recentTag: 'Continue', recentH: 'Recently <em>played.</em>',
      boardsTag: '03 · Charts', fresh: 'New', freshP: 'Fresh from the studio workshop.', top: 'Most played', topP: 'What you play most on this device.',
      strategy: 'Strategy', puzzle: 'Puzzle', action: 'Action',
      new: 'New', hot: 'Popular', plays: 'plays', none: 'Nothing yet – launch your first game and it shows up here.',
      landscape: 'Landscape', portrait: 'Portrait', any: 'Any', free: 'Free', inBrowser: 'in browser', category: 'Category', orientation: 'Orientation', price: 'Price',
      studioH: 'Built by <em>BrosWars Studio.</em>', studioP: 'A small Czech studio for games and AI tools. We designed, drew and coded every game here ourselves.', studioBtn: 'Visit the studio',
      footP: 'The game arena of BrosWars Studio. Every game runs right in your browser, for free.',
      fLinks: 'Links', fInfo: 'Info', contact: 'Contact', privacy: 'Privacy policy', terms: 'Terms', cookieSet: 'Cookie settings', rights: 'All rights reserved.',
      cookieTxt: 'We use essential browser storage (saving progress and settings). Ads by Google may use cookies – with your consent also for personalisation.',
      cookieAll: 'Accept all', cookieNec: 'Essential only', more: 'More',
      ad: 'Advertisement', back: 'Back to games', fullscreen: 'Fullscreen', share: 'Share', exitFs: 'Exit fullscreen', live: 'Live',
      loading: 'Loading game…', aboutGame: 'About the game', controls: 'Controls', like: 'You might also <em>like.</em>', likeTag: 'More from the arena',
      rotateT: 'Rotate your phone', rotateP: 'This game is played in landscape.', copied: 'Link copied', reload: 'Restart',
      notFound: 'This game is not here', notFoundP: 'Maybe it moved. Pick another one in the arena.',
      offline: 'You are offline', offlineP: 'Games need the internet. Continue once you are connected.', prev: 'Previous', next: 'Next'
    }
  };
  let lang = store.get('bw_lang', null);
  if (!lang) { const nl = (navigator.language || 'en').slice(0, 2).toLowerCase(); lang = nl === 'cs' || nl === 'sk' ? 'cs' : 'en'; }
  const t = k => (DICT[lang] && DICT[lang][k]) || DICT.en[k] || k;
  const gt = (g, k) => (g[lang] && g[lang][k]) || (g.en && g.en[k]) || (g.cs && g.cs[k]) || '';
  function applyI18n(root) {
    document.documentElement.lang = lang;
    (root || document).querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    (root || document).querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    (root || document).querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-lang-only]').forEach(el => { el.hidden = el.dataset.langOnly !== lang; });
    document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
  }
  function setLang(l) { lang = l; store.set('bw_lang', l); applyI18n(); document.dispatchEvent(new CustomEvent('bw:lang')); }

  /* ---------------- ikony ---------------- */
  const I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
    arr: '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    fsx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>'
  };

  /* ---------------- statistiky (jen v prohlížeči) ---------------- */
  const stats = () => store.get('bw_stats', {});
  function countPlay(id) {
    const s = stats(); const e = s[id] || { plays: 0, last: 0 }; e.plays++; e.last = Date.now(); s[id] = e; store.set('bw_stats', s);
    if (CFG.statsEndpoint) { try { navigator.sendBeacon(CFG.statsEndpoint, JSON.stringify({ game: id, t: Date.now(), lang })); } catch (e) {} }
  }
  const plays = id => (stats()[id] || {}).plays || 0;

  /* ---------------- karty ---------------- */
  const url = g => ROOT + 'hra/' + g.id + '/';
  const cover = (g, s, ext) => ROOT + 'covers/' + g.id + (s || '') + (ext || '.webp');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = i => String(i + 1).padStart(2, '0');
  function badges(g) {
    if (g.badge === 'new') return `<span class="pill new">${esc(t('new'))}</span>`;
    if (g.badge === 'hot') return `<span class="pill hot">${esc(t('hot'))}</span>`;
    return '';
  }
  function card(g) {
    const i = GAMES.indexOf(g);
    return `<a class="card" href="${url(g)}" data-id="${g.id}">
      <div class="pic"><img src="${cover(g)}" alt="${esc(g.title)}" loading="lazy" decoding="async" width="960" height="540">
        <span class="no">${num(i)} / ${num(GAMES.length - 1)}</span><div class="badges">${badges(g)}</div>
        <div class="play"><span>${I.play}</span></div></div>
      <div class="body"><h3>${esc(g.title)}</h3><p>${esc(gt(g, 'short'))}</p>
        <div class="foot"><span class="mono">${g.cat.map(c => esc(t(c))).join(' · ')}</span><span class="go">${esc(t('play'))}${I.arr}</span></div></div></a>`;
  }

  /* ---------- video ukázka hry na kartě: myš = po najetí, dotyk = karta uprostřed obrazovky ---------- */
  function previews() {
    const vids = new Map();
    const get = c => {
      if (vids.has(c)) return vids.get(c);
      const pic = c.querySelector('.pic'); if (!pic || !c.dataset.id) return null;
      const v = document.createElement('video');
      v.className = 'pv'; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.src = ROOT + 'previews/' + c.dataset.id + '.mp4';
      v.addEventListener('playing', () => c.classList.add('pv-on'));
      v.addEventListener('error', () => { v.remove(); vids.set(c, null); });
      pic.insertBefore(v, pic.querySelector('.no')); vids.set(c, v); return v;
    };
    const play = c => { const v = get(c); if (v) { try { v.currentTime = 0; } catch (e) {} const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } };
    const stop = c => { const v = vids.get(c); c.classList.remove('pv-on'); if (v) v.pause(); };
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      document.addEventListener('pointerover', e => { const c = e.target.closest && e.target.closest('.card'); if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) play(c); });
      document.addEventListener('pointerout', e => { const c = e.target.closest && e.target.closest('.card'); if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) stop(c); });
    } else if ('IntersectionObserver' in window) {
      let cur = null; const vis = new Set();
      const pick = () => { let best = null, bd = 1e9; vis.forEach(c => { const r = c.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (d < bd) { bd = d; best = c; } }); if (best !== cur) { if (cur) stop(cur); cur = best; if (cur) play(cur); } };
      const io = new IntersectionObserver(es => { es.forEach(en => { if (en.intersectionRatio >= .7) vis.add(en.target); else vis.delete(en.target); }); pick(); }, { threshold: [0, .7, 1] });
      const scan = () => document.querySelectorAll('.card:not([data-pv])').forEach(c => { c.dataset.pv = 1; io.observe(c); });
      scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
      addEventListener('scroll', () => { clearTimeout(pick.t); pick.t = setTimeout(pick, 120); }, { passive: true });
    }
  }
  function tilt(scope) {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    (scope || document).querySelectorAll('.card').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg'); });
      c.addEventListener('pointerleave', () => { c.style.removeProperty('--ry'); c.style.removeProperty('--rx'); });
    });
  }

  /* ---------------- hlavička + patička ---------------- */
  const STUDIO = 'https://broswarsstudio.chatnelo.com/';
  function header(active) {
    const el = document.createElement('header'); el.className = 'bar'; el.id = 'bar';
    el.innerHTML = `<div class="in"><a class="brand" href="${ROOT}index.html" aria-label="BrosWars Games"><img src="${ROOT}assets/emblem-sm.png" alt="" width="30" height="31"><b>BrosWars<span>GAMES</span></b></a>
      <nav class="nav-r" aria-label="Menu"><a href="${ROOT}index.html#hry" data-i18n="games"${active === 'games' ? ' aria-current="page"' : ''}></a><a class="hide-s" href="${ROOT}index.html#arena" data-i18n="arena"></a><a class="hide-s" href="${STUDIO}" data-i18n="studio"></a>
      <div class="lang" role="group" aria-label="Language"><button data-l="cs" type="button">CZ</button><button data-l="en" type="button">EN</button></div></nav></div>`;
    document.body.prepend(el);
    el.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
    const hero = document.querySelector('.hero');
    const solid = () => el.classList.toggle('solid', !hero || scrollY > innerHeight * .55);
    addEventListener('scroll', solid, { passive: true }); solid();
  }
  function footer() {
    const el = document.createElement('footer');
    el.innerHTML = `<div class="wrap"><div class="fgrid">
      <div><a class="brand" href="${ROOT}index.html"><img src="${ROOT}assets/emblem-sm.png" alt="" width="30" height="31"><b>BrosWars<span>GAMES</span></b></a><p data-i18n="footP"></p></div>
      <div><h4 class="mono" data-i18n="fLinks"></h4><ul><li><a href="${ROOT}index.html#hry" data-i18n="games"></a></li><li><a href="${ROOT}about.html" data-i18n="about"></a></li><li><a href="${STUDIO}">BrosWars Studio</a></li></ul></div>
      <div><h4 class="mono" data-i18n="fInfo"></h4><ul><li><a href="${ROOT}about.html#kontakt" data-i18n="contact"></a></li><li><a href="${ROOT}privacy.html" data-i18n="privacy"></a></li><li><a href="${ROOT}terms.html" data-i18n="terms"></a></li><li><button type="button" id="cookieOpen" data-i18n="cookieSet"></button></li></ul></div>
      </div><div class="copy mono"><span>© ${new Date().getFullYear()} BrosWars Studio</span><span data-i18n="rights"></span></div></div>`;
    document.body.appendChild(el);
    el.querySelector('#cookieOpen').addEventListener('click', () => cookieBar(true));
  }

  /* ---------------- cookies + reklamy ---------------- */
  const consent = () => store.get('bw_consent', null);
  function cookieBar(force) {
    if (!force && consent()) return;
    let el = document.querySelector('.cookie'); if (el) el.remove();
    el = document.createElement('div'); el.className = 'cookie'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<p><span data-i18n="cookieTxt"></span> <a href="${ROOT}privacy.html" data-i18n="more"></a></p><div class="row2"><button class="btn btn-line" data-c="necessary" data-i18n="cookieNec"></button><button class="btn btn-solid" data-c="all" data-i18n="cookieAll"></button></div>`;
    document.body.appendChild(el); applyI18n(el);
    el.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
      const had = consent(); store.set('bw_consent', b.dataset.c); el.remove();
      if (had && had !== b.dataset.c && adsLoaded) location.reload(); else loadAds();
    }));
  }
  let adsLoaded = false, adsFailed = false;
  const hasAds = () => /^ca-pub-\d{6,}$/.test(CFG.adsenseClient || '');
  function loadAds() {
    if (adsLoaded || !hasAds() || !consent()) return;
    adsLoaded = true;
    window.adsbygoogle = window.adsbygoogle || [];
    if (consent() !== 'all') window.adsbygoogle.requestNonPersonalizedAds = 1;
    const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(CFG.adsenseClient);
    if (CFG.h5Ads && CFG.h5AdsTest) s.setAttribute('data-adbreak-test', 'on');
    s.onerror = () => { adsFailed = true; };
    document.head.appendChild(s);
    if (CFG.h5Ads) { window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); }; try { window.adConfig({ preloadAdBreaks: 'on', sound: 'on' }); } catch (e) {} }
    fillSlots();
  }
  function fillSlots(scope) {
    (scope || document).querySelectorAll('.ad[data-slot]').forEach(el => {
      if (el.dataset.done) return;
      if (!hasAds() || !Object.values(CFG.adSlots || {}).some(Boolean)) { document.documentElement.classList.add('no-ads'); return; }
      if (!consent()) { el.classList.add('placeholder'); el.dataset.label = t('ad'); return; }
      el.dataset.done = 1; el.classList.remove('placeholder');
      const ins = document.createElement('ins'); ins.className = 'adsbygoogle';
      ins.setAttribute('data-ad-client', CFG.adsenseClient);
      const slot = (CFG.adSlots || {})[el.dataset.slot]; if (slot) ins.setAttribute('data-ad-slot', slot);
      ins.setAttribute('data-ad-format', el.dataset.slot === 'sidebar' ? 'vertical' : 'auto');
      ins.setAttribute('data-full-width-responsive', 'true');
      el.appendChild(ins); try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
  }
  /* reklamní přestávka: type = 'start' (před hrou) | 'next' (mezi koly) | 'reward' (odměna) */
  function adBreak(type, done, rewarded) {
    let fin = false; const end = ok => { if (fin) return; fin = true; done && done(ok); };
    if (!hasAds() || !CFG.h5Ads || !consent() || adsFailed || typeof window.adBreak !== 'function') return end(false);
    setTimeout(() => end(false), type === 'reward' ? 120000 : 6000);
    try {
      if (type === 'start') window.adBreak({ type: 'preroll', adBreakDone: () => end(true) });
      else if (type === 'reward') window.adBreak({ type: 'reward', name: 'reward', beforeReward: show => show(), adDismissed: () => end(false), adViewed: () => { rewarded && rewarded(); end(true); }, adBreakDone: i => { if (!i || i.breakStatus !== 'viewed') end(false); } });
      else window.adBreak({ type: 'next', name: 'between', adBreakDone: () => end(true) });
    } catch (e) { end(false); }
  }

  /* ---------------- drobnosti ---------------- */
  function toast(msg) { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200); }
  function reveal() {
    const els = document.querySelectorAll('.rv:not(.in)');
    if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => io.observe(e));
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {}));

  window.BW = { ROOT, CFG, GAMES, I, t, gt, get lang() { return lang; }, setLang, applyI18n, store, stats, plays, countPlay, card, cover, url, esc, num, badges, tilt, header, footer, cookieBar, loadAds, fillSlots, adBreak, hasAds, toast, reveal };
  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page || '';
    header(page); footer(); applyI18n(); cookieBar(); loadAds(); fillSlots(); reveal(); previews();
  });
})();
