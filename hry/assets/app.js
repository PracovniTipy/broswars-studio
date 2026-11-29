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
      games: 'Hry', map: 'Mapa', about: 'O nás', play: 'HRÁT', playNow: 'Hrát', playFree: 'Hrát zdarma',
      kicker: 'Hry zdarma v prohlížeči', lead: 'Všechny hry BrosWars Studio na jednom hradě. Jedno klepnutí a hraješ – na mobilu i na počítači, bez stahování a bez registrace.',
      nGames: 'her', noDownload: 'bez stahování', noLogin: 'bez registrace',
      featured: 'Doporučená hra', featuredSub: 'Tahle hra si zaslouží tvou pozornost.',
      all: 'Všechny hry', allSub: 'Vyber si bitvu, hádanku nebo honičku.', allCat: 'Vše',
      strategy: 'Strategie', puzzle: 'Puzzle', action: 'Akce',
      fresh: 'Nové', freshSub: 'Čerstvě vykované v naší kovárně.',
      top: 'Nejhranější', topSub: 'Co na tomhle zařízení hraješ nejčastěji.',
      recent: 'Naposledy hrané', recentSub: 'Pokračuj tam, kde jsi skončil.',
      mapT: 'Mapa království', mapSub: 'Každé místo na mapě je jedna hra. Klepni a vyraz.', mapHint: '← posuň mapu →',
      new: 'Novinka', hot: 'Populární', plays: 'spuštění', none: 'Zatím nic – zahraj si první hru.',
      landscape: 'Na šířku', portrait: 'Na výšku', any: 'Libovolně',
      aboutT: 'BrosWars Studio', aboutP: 'Malé české herní studio. Děláme hry, které se dají hrát hned – na mobilu i na počítači.', aboutBtn: 'Více o nás',
      footP: 'Herní portál studia BrosWars. Všechny hry běží přímo v prohlížeči, zdarma.',
      fLinks: 'Odkazy', fInfo: 'Informace', contact: 'Kontakt', privacy: 'Ochrana soukromí', terms: 'Podmínky', cookieSet: 'Nastavení cookies',
      rights: 'Všechna práva vyhrazena.',
      cookieTxt: 'Používáme nezbytné úložiště prohlížeče (uložení postupu a nastavení). Reklamy od Googlu mohou používat cookies – s tvým souhlasem i pro personalizaci.',
      cookieAll: 'Přijmout vše', cookieNec: 'Jen nezbytné', more: 'Více',
      ad: 'Reklama',
      back: 'Zpět na hry', fullscreen: 'Celá obrazovka', share: 'Sdílet', exitFs: 'Ukončit celou obrazovku',
      loading: 'Načítám hru…', startGame: 'Spustit hru', aboutGame: 'O hře', controls: 'Ovládání', like: 'Mohlo by se ti líbit',
      rotateT: 'Otoč telefon', rotateP: 'Tahle hra se hraje na šířku.', copied: 'Odkaz zkopírován', reload: 'Restartovat',
      notFound: 'Tahle hra tu není', notFoundP: 'Možná se přestěhovala. Vyber si jinou na hlavní stránce.',
      offline: 'Jsi offline', offlineP: 'Hry potřebují internet. Až se připojíš, pokračuj.'
    },
    en: {
      games: 'Games', map: 'Map', about: 'About', play: 'PLAY', playNow: 'Play', playFree: 'Play free',
      kicker: 'Free games in your browser', lead: 'Every BrosWars Studio game in one castle. One tap and you play – on mobile and desktop, no download, no sign-up.',
      nGames: 'games', noDownload: 'no download', noLogin: 'no sign-up',
      featured: 'Featured game', featuredSub: 'This one deserves your attention.',
      all: 'All games', allSub: 'Pick a battle, a puzzle or a chase.', allCat: 'All',
      strategy: 'Strategy', puzzle: 'Puzzle', action: 'Action',
      fresh: 'New', freshSub: 'Freshly forged in our smithy.',
      top: 'Most played', topSub: 'What you play most on this device.',
      recent: 'Recently played', recentSub: 'Continue where you left off.',
      mapT: 'Map of the kingdom', mapSub: 'Every place on the map is a game. Tap and ride out.', mapHint: '← drag the map →',
      new: 'New', hot: 'Popular', plays: 'plays', none: 'Nothing yet – play your first game.',
      landscape: 'Landscape', portrait: 'Portrait', any: 'Any',
      aboutT: 'BrosWars Studio', aboutP: 'A small Czech game studio. We make games you can play right away – on mobile and desktop.', aboutBtn: 'About us',
      footP: 'The game portal of BrosWars Studio. Every game runs right in your browser, for free.',
      fLinks: 'Links', fInfo: 'Info', contact: 'Contact', privacy: 'Privacy policy', terms: 'Terms', cookieSet: 'Cookie settings',
      rights: 'All rights reserved.',
      cookieTxt: 'We use essential browser storage (saving progress and settings). Ads by Google may use cookies – with your consent also for personalisation.',
      cookieAll: 'Accept all', cookieNec: 'Essential only', more: 'More',
      ad: 'Advertisement',
      back: 'Back to games', fullscreen: 'Fullscreen', share: 'Share', exitFs: 'Exit fullscreen',
      loading: 'Loading game…', startGame: 'Start game', aboutGame: 'About the game', controls: 'Controls', like: 'You might also like',
      rotateT: 'Rotate your phone', rotateP: 'This game is played in landscape.', copied: 'Link copied', reload: 'Restart',
      notFound: 'This game is not here', notFoundP: 'Maybe it moved. Pick another one on the home page.',
      offline: 'You are offline', offlineP: 'Games need the internet. Continue once you are connected.'
    }
  };
  let lang = store.get('bw_lang', null);
  if (!lang) lang = (navigator.language || 'cs').toLowerCase().startsWith('cs') || (navigator.language || '').toLowerCase().startsWith('sk') ? 'cs' : 'en';
  const t = k => (DICT[lang] && DICT[lang][k]) || DICT.cs[k] || k;
  const gt = (g, k) => (g[lang] && g[lang][k]) || (g.cs && g.cs[k]) || '';
  function applyI18n(root) {
    document.documentElement.lang = lang;
    (root || document).querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    (root || document).querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-lang-only]').forEach(el => { el.hidden = el.dataset.langOnly !== lang; });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  }
  function setLang(l) { lang = l; store.set('bw_lang', l); applyI18n(); document.dispatchEvent(new CustomEvent('bw:lang')); }

  /* ---------------- ikony ---------------- */
  const I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
    fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    fsx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
    strategy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13l4 4-4 4-4-4z"/></svg>',
    action: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
    all: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18l2-11 5 5 2-7 2 7 5-5 2 11z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/></svg>',
    gem: c => `<svg class="gem" viewBox="0 0 24 24"><path fill="${c}" d="M6 3h12l4 6-10 12L2 9z"/><path fill="#fff" opacity=".45" d="M6 3l3 6h6l3-6zM2 9h7l3 12z"/><path fill="#000" opacity=".18" d="M22 9h-7l-3 12z"/></svg>`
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
  const cover = (g, s) => ROOT + 'covers/' + g.id + (s || '') + '.webp';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function badges(g) {
    let h = '';
    if (g.badge === 'new') h += `<span class="tag new">${I.spark}${esc(t('new'))}</span>`;
    if (g.badge === 'hot') h += `<span class="tag hot">${I.flame}${esc(t('hot'))}</span>`;
    return h;
  }
  function card(g, o) {
    o = o || {};
    const p = plays(g.id);
    return `<a class="card" href="${url(g)}" data-id="${g.id}" data-cat="${g.cat.join(' ')}">
      <div class="pic"><img src="${cover(g)}" alt="${esc(g.title)}" loading="lazy" decoding="async" width="960" height="540">
        <div class="badges">${badges(g)}</div>${o.rank ? `<span class="rank">${o.rank}</span>` : ''}
        <div class="seal"><span>${I.play}</span></div></div>
      <div class="meta"><h3>${esc(g.title)}</h3><p>${esc(gt(g, 'short'))}</p>
        <div class="foot">${g.cat.map(c => `<span class="tag cat">${esc(t(c))}</span>`).join('')}${p ? `<span class="plays">${I.eye}${p}</span>` : ''}</div></div></a>`;
  }
  function tilt(scope) {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    (scope || document).querySelectorAll('.card').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg'); });
      c.addEventListener('pointerleave', () => { c.style.removeProperty('--ry'); c.style.removeProperty('--rx'); });
    });
  }

  /* ---------------- hlavička + patička ---------------- */
  const LOGO = `<svg viewBox="0 0 40 44" aria-hidden="true"><defs><linearGradient id="lgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffcf4a"/><stop offset="1" stop-color="#c26a07"/></linearGradient><linearGradient id="lgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a62ff"/><stop offset="1" stop-color="#16226b"/></linearGradient></defs><path d="M6 6 8 1l4 4 4-5 4 5 4-5 4 5 4-4 2 5z" fill="url(#lgG)" stroke="#5a2c00" stroke-width="1.2" stroke-linejoin="round"/><path d="M4 9h32v13c0 10-8 17-16 21C12 39 4 32 4 22z" fill="url(#lgB)" stroke="url(#lgG)" stroke-width="3"/><path d="M13 15h7.5c3.2 0 5 1.6 5 4 0 1.6-1 2.7-2.4 3.1 1.9.4 3.1 1.7 3.1 3.6 0 2.7-2.1 4.3-5.6 4.3H13zm4.4 3.3v2.9h2.4c1 0 1.6-.6 1.6-1.5s-.6-1.4-1.6-1.4zm0 5.9v3.2h2.9c1.1 0 1.8-.6 1.8-1.6s-.7-1.6-1.8-1.6z" fill="url(#lgG)" stroke="#3a1a00" stroke-width=".8"/></svg>`;
  function header(active) {
    const el = document.createElement('header'); el.className = 'bar'; el.id = 'bar';
    el.innerHTML = `<div class="wrap"><a class="brand" href="${ROOT}index.html" aria-label="BrosWars Games">${LOGO}<span><b>BrosWars <i>Games</i></b><small>by BrosWars Studio</small></span></a>
      <nav class="nav" aria-label="Menu"><a href="${ROOT}index.html#hry" data-i18n="games"${active === 'games' ? ' aria-current="page"' : ''}></a><a class="hide-m" href="${ROOT}index.html#mapa" data-i18n="map"></a><a href="${ROOT}about.html" data-i18n="about"${active === 'about' ? ' aria-current="page"' : ''}></a>
      <div class="lang" role="group" aria-label="Language"><button data-l="cs">CZ</button><button data-l="en">EN</button></div></nav></div>`;
    document.body.prepend(el);
    el.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
    const solid = () => el.classList.toggle('solid', scrollY > 20 || !document.querySelector('.hero'));
    addEventListener('scroll', solid, { passive: true }); solid();
  }
  function footer() {
    const el = document.createElement('footer');
    const y = new Date().getFullYear();
    el.innerHTML = `<div class="wrap"><div class="foot-grid">
      <div><a class="brand" href="${ROOT}index.html">${LOGO}<span><b>BrosWars <i>Games</i></b></span></a><p data-i18n="footP"></p></div>
      <div><h4 data-i18n="fLinks"></h4><ul><li><a href="${ROOT}index.html#hry" data-i18n="games"></a></li><li><a href="${ROOT}index.html#mapa" data-i18n="map"></a></li><li><a href="${ROOT}about.html" data-i18n="about"></a></li><li><a href="${ROOT}about.html#kontakt" data-i18n="contact"></a></li></ul></div>
      <div><h4 data-i18n="fInfo"></h4><ul><li><a href="${ROOT}privacy.html" data-i18n="privacy"></a></li><li><a href="${ROOT}terms.html" data-i18n="terms"></a></li><li><button type="button" id="cookieOpen" data-i18n="cookieSet"></button></li></ul></div>
      </div><div class="copy"><span>© ${y} BrosWars Studio. <span data-i18n="rights"></span></span><span>BrosWars Games</span></div></div>`;
    document.body.appendChild(el);
    el.querySelector('#cookieOpen').addEventListener('click', () => cookieBar(true));
  }

  /* ---------------- cookies + reklamy ---------------- */
  const consent = () => store.get('bw_consent', null);
  function cookieBar(force) {
    if (!force && consent()) return;
    let el = document.querySelector('.cookie'); if (el) el.remove();
    el = document.createElement('div'); el.className = 'cookie'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<p><span data-i18n="cookieTxt"></span> <a href="${ROOT}privacy.html" data-i18n="more"></a></p><div class="row"><button class="btn btn-ghost" data-c="necessary" data-i18n="cookieNec"></button><button class="btn btn-gold" data-c="all" data-i18n="cookieAll"></button></div>`;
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
      if (!hasAds() || !consent()) { el.classList.add('placeholder'); el.dataset.label = t('ad'); return; }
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
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {}));

  window.BW = { ROOT, CFG, GAMES, I, t, gt, get lang() { return lang; }, setLang, applyI18n, store, stats, plays, countPlay, card, cover, url, esc, badges, tilt, header, footer, cookieBar, loadAds, fillSlots, adBreak, hasAds, toast, reveal };
  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page || '';
    header(page); footer(); applyI18n(); cookieBar(); loadAds(); fillSlots(); reveal();
  });
})();
