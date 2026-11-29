/* BrosWars Games – hlavní stránka */
(function () {
  'use strict';
  const B = () => window.BW;
  const $ = s => document.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  let filter = 'all';

  /* ---------- živá scéna: hvězdy, cimbuří, jiskry ---------- */
  function scene() {
    const stars = $('#stars'); let s = '';
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 90; i++) { const x = rnd() * 1600, y = rnd() * 460, r = rnd() * 1.6 + .4; s += `<circle class="star" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" style="animation-delay:${(-rnd() * 3).toFixed(2)}s;animation-duration:${(2 + rnd() * 3).toFixed(2)}s"/>`; }
    stars.innerHTML = s;
    const row = (el, x0, x1, y) => { let h = ''; for (let x = x0; x <= x1 - 22; x += 38) h += `<use href="#crenel" x="${x}" y="${y}"/>`; el.innerHTML = h; };
    row($('#crenRow'), 430, 1170, 562); row($('#crenFront'), 532, 1068, 617);
    embers();
  }
  function embers() {
    const cv = $('#embers'); if (!cv || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const ctx = cv.getContext('2d'); let W, H, dpr, ps = [], run = true;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const N = W < 600 ? 34 : 70;
    const spawn = p => { p.x = W * (.3 + Math.random() * .4) + (Math.random() - .5) * W * .3; p.y = H * (.75 + Math.random() * .25); p.vx = (Math.random() - .5) * .3; p.vy = -(.35 + Math.random() * .9); p.life = 0; p.max = 200 + Math.random() * 260; p.r = .8 + Math.random() * 2.2; p.h = 30 + Math.random() * 25; return p; };
    for (let i = 0; i < N; i++) { const p = spawn({}); p.life = Math.random() * p.max; ps.push(p); }
    const io = new IntersectionObserver(e => { run = e[0].isIntersecting; if (run) loop(); }); io.observe(cv);
    function loop() {
      if (!run) return;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      for (const p of ps) {
        p.life++; p.x += p.vx + Math.sin((p.life + p.h) / 30) * .35; p.y += p.vy;
        const a = Math.sin(Math.PI * p.life / p.max);
        if (p.life > p.max || p.y < -10) spawn(p);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `hsla(${p.h},100%,75%,${a})`); g.addColorStop(1, `hsla(${p.h},100%,50%,0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------- obsah ---------- */
  function featured() {
    const { GAMES, gt, esc, url, cover, t, badges, I } = B();
    const g = GAMES.find(x => x.featured) || GAMES[0]; if (!g) return;
    $('#feat').innerHTML = `<a class="feat" href="${url(g)}" style="--img:url('${new URL(cover(g, '-hd'), location.href).href}')"><div class="feat-in">
      <div class="tags">${badges(g)}${g.cat.map(c => `<span class="tag cat">${esc(t(c))}</span>`).join('')}</div>
      <h3>${esc(g.title)}</h3><p>${esc(gt(g, 'long'))}</p><span class="btn btn-gold">${I.play}<span>${esc(t('playFree'))}</span></span></div></a>`;
    $('#heroPlay').href = url(g);
  }
  function filters() {
    const { t, I } = B();
    const cats = ['all', 'strategy', 'puzzle', 'action'];
    $('#filters').innerHTML = cats.map(c => `<button type="button" data-f="${c}" aria-pressed="${c === filter}">${I[c]}<span>${t(c === 'all' ? 'allCat' : c)}</span></button>`).join('');
    $('#filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; filters(); grid(); };
  }
  function grid() {
    const { GAMES, card, tilt } = B();
    const list = GAMES.filter(g => filter === 'all' || g.cat.includes(filter));
    let h = '';
    list.forEach((g, i) => { h += card(g); if (i === 3 && list.length > 4) h += '<div class="ad ad-grid" data-slot="grid"></div>'; });
    $('#grid').innerHTML = h; tilt($('#grid')); B().fillSlots($('#grid'));
  }
  function shelves() {
    const { GAMES, card, stats, tilt, t } = B();
    const st = stats();
    // naposledy hrané
    const recent = GAMES.filter(g => st[g.id] && st[g.id].last).sort((a, b) => st[b.id].last - st[a.id].last).slice(0, 8);
    $('#naposledy').hidden = !recent.length; $('#recentRow').innerHTML = recent.map(g => card(g)).join('');
    // nové
    const fresh = [...GAMES].sort((a, b) => (b.added || '').localeCompare(a.added || '')).slice(0, 8);
    $('#newRow').innerHTML = fresh.map(g => card(g)).join('');
    // nejhranější (počet spuštění v tomto prohlížeči)
    const played = GAMES.filter(g => (st[g.id] || {}).plays).sort((a, b) => st[b.id].plays - st[a.id].plays);
    $('#topRow').innerHTML = played.length ? played.slice(0, 8).map((g, i) => card(g, { rank: i + 1 })).join('') : `<div class="empty">${t('none')}</div>`;
    document.querySelectorAll('.shelf').forEach(s => tilt(s));
  }

  /* ---------- mapa království (pohled shora) ---------- */
  const POS = { 'castle-wars': [600, 150], 'castle-stack': [185, 320], 'kartlot': [300, 565], 'castle-blocks': [640, 575], 'crown-rush': [520, 370], 'castle-merge': [985, 215], 'castle-dimension': [955, 520] };
  const SPARE = [[800, 390], [380, 180], [1090, 400], [140, 560], [800, 620], [260, 120], [1100, 610]];
  function map() {
    const { GAMES, esc, url, ROOT } = B();
    let k = 0; const pts = GAMES.map(g => ({ g, p: POS[g.id] || SPARE[k++ % SPARE.length] }));
    const order = [...pts].sort((a, b) => a.p[0] - b.p[0]);
    const route = order.map((o, i) => (i ? 'L' : 'M') + o.p[0] + ' ' + o.p[1]).join(' ');
    const pins = pts.map(({ g, p }) => `<a class="map-pin" href="${url(g)}" aria-label="${esc(g.title)}" transform="translate(${p[0]} ${p[1]})">
        <circle r="54" fill="#4a2d12" opacity=".18" cy="8"/>
        <g class="ring"><circle r="46" fill="#4a2d12"/><circle r="42" fill="url(#mGold)"/><clipPath id="c-${g.id}"><circle r="35"/></clipPath>
        <image href="${ROOT}covers/${g.id}-icon.webp" x="-35" y="-35" width="70" height="70" clip-path="url(#c-${g.id})" preserveAspectRatio="xMidYMid slice"/>
        <circle r="35" fill="none" stroke="#4a2d12" stroke-width="3"/></g>
        <text class="lbl" y="76" text-anchor="middle">${esc(g.title.split(':')[0])}</text></a>`).join('');
    $('#mapScroll').innerHTML = `<svg viewBox="0 0 1200 700" xmlns="${NS}" role="img" aria-label="Mapa">
      <defs>
        <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
        <radialGradient id="burn" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#5a3410" stop-opacity=".55"/></radialGradient>
        <linearGradient id="mGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffcf4a"/><stop offset="1" stop-color="#b8650a"/></linearGradient>
        <g id="mt"><path d="M-40 20 0-40 40 20z" fill="#b99766" stroke="#6b4420" stroke-width="3" stroke-linejoin="round"/><path d="M0-40 40 20H8z" fill="#9a774a"/><path d="M-13-20 0-40 13-20 6-24 0-16-6-24z" fill="#fff"/></g>
        <g id="tr"><path d="M0-22 14 8H-14z" fill="#5f8a4a" stroke="#3b5a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-2 8h4v7h-4z" fill="#6b4420"/></g>
      </defs>
      <rect width="1200" height="700" fill="#ecd7a6"/><rect width="1200" height="700" filter="url(#paper)"/>
      <!-- moře -->
      <path d="M0 0h300c-30 40-90 60-120 110S90 200 0 210z" fill="#8fb7c9" opacity=".75"/>
      <g stroke="#5a8aa0" stroke-width="3" fill="none" opacity=".7"><path d="M30 60q12-10 24 0t24 0"/><path d="M110 120q12-10 24 0t24 0"/><path d="M40 160q12-10 24 0t24 0"/></g>
      <g transform="translate(150 70)"><path d="M-26 8h52l-10 14h-32z" fill="#7a4a1a"/><path d="M0 6V-34" stroke="#6b4420" stroke-width="3"/><path d="M2-32 26 0H2z" fill="#f6e6c2" stroke="#6b4420" stroke-width="2"/></g>
      <!-- řeka -->
      <path d="M760 0c-20 80 40 120 10 190s-140 90-150 170 90 110 70 190-60 110-40 150" fill="none" stroke="#7fa8bd" stroke-width="22" stroke-linecap="round" opacity=".8"/>
      <path d="M760 0c-20 80 40 120 10 190s-140 90-150 170 90 110 70 190-60 110-40 150" fill="none" stroke="#a9cbd8" stroke-width="8" stroke-linecap="round" opacity=".8"/>
      <!-- hory na severu -->
      <use href="#mt" x="470" y="120"/><use href="#mt" x="530" y="80"/><use href="#mt" x="690" y="95"/><use href="#mt" x="740" y="140" transform="scale(1)"/><use href="#mt" x="410" y="160"/>
      <!-- sopka démonů -->
      <g transform="translate(1060 150)"><path d="M-70 50-20-30h40l50 80z" fill="#8a5a3a" stroke="#4a2d12" stroke-width="3"/><path d="M-20-30h40l-8 18-12-8-10 10z" fill="#d1452a"/><path d="M-6-34c-10-20 6-30 0-50 14 14 20 30 6 50z" fill="#d1452a" opacity=".7"/></g>
      <!-- portál -->
      <g transform="translate(1050 560)"><ellipse rx="44" ry="18" fill="none" stroke="#8a5cc0" stroke-width="6"/><ellipse rx="30" ry="11" fill="#b48ae0" opacity=".6"/></g>
      <!-- lesy -->
      <g>${[[300,420],[330,440],[270,450],[310,470],[860,300],[890,320],[840,330],[880,610],[910,640],[120,440],[150,470],[95,470],[1120,300],[1150,330],[420,640],[450,660],[700,250],[730,270]].map(p => `<use href="#tr" x="${p[0]}" y="${p[1]}"/>`).join('')}</g>
      <!-- aréna -->
      <g transform="translate(300 640)"><ellipse rx="70" ry="26" fill="none" stroke="#6b4420" stroke-width="3" stroke-dasharray="8 6"/></g>
      <!-- důl na drahokamy -->
      <g transform="translate(720 640)"><path d="M-30 20a30 30 0 0 1 60 0z" fill="#6b4420"/><path d="M-6 8 0-2 6 8 0 14z" fill="#3fb0e8"/><path d="M14 12l5-8 5 8-5 5z" fill="#e8455a"/><path d="M-22 12l4-7 4 7-4 4z" fill="#3fbf6a"/></g>
      <!-- město -->
      <g transform="translate(430 330)" fill="#c99a62" stroke="#6b4420" stroke-width="2"><path d="M0 0h18v-14l9-8 9 8v14h18v-10l8-7 8 7V0"/><path d="M-30 6h16v-12l8-6 8 6v12"/></g>
      <!-- cesta -->
      <path class="path-anim" d="${route}" fill="none" stroke="#7a3a12" stroke-width="5" stroke-linecap="round" opacity=".75"/>
      <!-- růžice -->
      <g transform="translate(1110 90)" opacity=".85"><circle r="34" fill="none" stroke="#6b4420" stroke-width="2"/><path d="M0-46 8-8 46 0 8 8 0 46-8 8-46 0-8-8z" fill="#c9a05a" stroke="#6b4420" stroke-width="2"/><path d="M0-46 8-8 0 0zM46 0 8 8 0 0zM0 46-8 8 0 0zM-46 0-8-8 0 0z" fill="#6b4420"/><text y="-52" text-anchor="middle" font-family="Lilita One" font-size="20" fill="#6b4420">N</text></g>
      <!-- titulek -->
      <g transform="translate(1060 668)"><path d="M-120-22h240l-14 22 14 22h-240l14-22z" fill="#b8323e" stroke="#6e0f22" stroke-width="3"/><text y="8" text-anchor="middle" font-family="Lilita One" font-size="24" fill="#ffe9b0">Regnum BrosWars</text></g>
      ${pins}
      <rect width="1200" height="700" fill="url(#burn)" pointer-events="none"/>
    </svg>`;
  }

  function render() { featured(); filters(); grid(); shelves(); map(); B().applyI18n(); }
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.BW) return;
    const n = document.getElementById('nGames'); if (n) n.textContent = B().GAMES.length;
    scene(); render();
    document.addEventListener('bw:lang', render);
    addEventListener('pageshow', e => { if (e.persisted) shelves(); });
  });
})();
