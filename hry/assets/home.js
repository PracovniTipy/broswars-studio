/* BrosWars Games – hlavní stránka: chromový znak (WebGL), 3D kruh her, katalog, žebříčky */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const B = () => window.BW;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let filter = 'all';

  /* ================= WebGL chromový znak BrosWars ================= */
  function emblem() {
    const cv = $('#gl'), fb = $('#glFallback');
    const fail = () => { if (fb) fb.hidden = false; };
    if (!window.THREE) return fail();
    const T = window.THREE;
    const SMALL = Math.min(innerWidth, innerHeight) < 760 || matchMedia('(pointer:coarse)').matches;
    let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: !SMALL, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return fail(); }
    R.setClearColor(0x04060c, 1); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    const S = new T.Scene(), C = new T.PerspectiveCamera(35, 1, .1, 200); C.position.set(0, 0, 7.2);
    // studiové prostředí namalované na plátno
    const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512; const x = ec.getContext('2d'); x.scale(.5, .5);
    const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#0b1020'); g.addColorStop(.5, '#020308'); g.addColorStop(1, '#232a38'); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
    function strip(cx, cy, w, h, c, a) { const m = Math.max(w, h), gr = x.createRadialGradient(cx, cy, 0, cx, cy, m); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = gr; x.save(); x.translate(cx, cy); x.scale(w / m, h / m); x.translate(-cx, -cy); x.beginPath(); x.arc(cx, cy, m, 0, 7); x.fill(); x.restore(); x.globalAlpha = 1; }
    strip(1024, 250, 700, 60, '#ffffff', 1); strip(1024, 90, 1100, 70, '#ffffff', 1); strip(120, 520, 160, 420, '#ffffff', 1); strip(1930, 520, 160, 420, '#ffffff', 1); strip(300, 420, 180, 260, '#ffffff', .9); strip(1750, 400, 200, 300, '#dfe9ff', .85);
    strip(1024, 505, 1500, 26, '#f4f8ff', 1); strip(1024, 548, 1500, 14, '#3ea2ff', .22); strip(600, 700, 500, 80, '#1d4fff', .1); strip(1024, 820, 1800, 120, '#8f9bb3', .55);
    const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding;
    const pm = new T.PMREMGenerator(R); S.environment = pm.fromEquirectangular(et).texture; et.dispose(); pm.dispose();
    // znak BrosWars – střepy vytažené do 3D (vlevo kámen, vpravo modrý chrom)
    const SH = {
      stone: [[[100,240],[215,165],[215,238],[255,214],[255,122],[355,52],[350,300],[255,350],[255,386],[100,276]],[[145,328],[253,405],[253,462],[145,527]],[[8,655],[255,466],[255,580],[320,630],[320,722],[210,655]],[[300,366],[330,345],[345,356],[345,640],[300,582]]],
      chrome: [[[385,170],[560,272],[560,375],[475,432],[420,397],[480,350],[480,328],[385,272]],[[375,372],[570,505],[570,578],[345,722],[345,648],[360,640],[360,615],[410,585],[470,548],[470,532],[375,470]]]
    };
    const K = 2.5 / 672;
    const shp = pts => { const sh = new T.Shape(); pts.forEach((q, i) => { const X = (q[0] - 290) * K, Y = -(q[1] - 386) * K; i ? sh.lineTo(X, Y) : sh.moveTo(X, Y); }); sh.closePath(); return sh; };
    function stoneTex() {
      const c = document.createElement('canvas'); c.width = c.height = 512; const gg = c.getContext('2d');
      gg.fillStyle = '#9aa1ac'; gg.fillRect(0, 0, 512, 512);
      const id = gg.getImageData(0, 0, 512, 512), d = id.data; for (let i = 0; i < d.length; i += 4) { const v = (Math.random() - .5) * 46; d[i] += v; d[i + 1] += v; d[i + 2] += v * 1.05; } gg.putImageData(id, 0, 0);
      gg.strokeStyle = 'rgba(30,34,44,.55)'; gg.lineWidth = 1; for (let i = 0; i < 24; i++) { let a = Math.random() * 512, b = Math.random() * 512; gg.beginPath(); gg.moveTo(a, b); for (let k = 0; k < 8; k++) { a += (Math.random() - .5) * 40; b += (Math.random() - .5) * 40; gg.lineTo(a, b); } gg.stroke(); }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.6, 1.6); t.encoding = T.sRGBEncoding; return t;
    }
    const st = stoneTex();
    const mStone = new T.MeshStandardMaterial({ color: 0xdfe4ec, map: st, bumpMap: st, bumpScale: .035, roughness: .82, metalness: .18, envMapIntensity: 1.1 });
    const mEdge = new T.MeshStandardMaterial({ color: 0xf4f7fc, metalness: 1, roughness: .12, envMapIntensity: 2.4 });
    const mChrome = SMALL ? new T.MeshStandardMaterial({ color: 0xf3f6fa, metalness: .92, roughness: .16, envMapIntensity: 3.6 }) : new T.MeshPhysicalMaterial({ color: 0xf3f6fa, metalness: .92, roughness: .2, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 3.4 });
    const grp = new T.Group(), pivot = new T.Group(); pivot.add(grp); S.add(pivot);
    const ext = { depth: .26, bevelEnabled: true, bevelThickness: .05, bevelSize: .028, bevelSegments: SMALL ? 3 : 5, curveSegments: 2 };
    const shards = [];
    SH.stone.forEach((p, i) => { const m = new T.Mesh(new T.ExtrudeGeometry(shp(p), ext), [mStone, mEdge]); m.position.z = -.13 + (i % 2) * .05; grp.add(m); shards.push(m); });
    SH.chrome.forEach((p, i) => { const m = new T.Mesh(new T.ExtrudeGeometry(shp(p), ext), mChrome); m.position.z = -.08 + i * .04; grp.add(m); shards.push(m); });
    // rozlet střepů na začátku → složení znaku
    shards.forEach((m, i) => { m.userData.o = m.position.clone(); m.userData.d = new T.Vector3((Math.random() - .5) * 6, (Math.random() - .5) * 5, 2 + Math.random() * 3); m.userData.r = (Math.random() - .5) * 3; });
    // elektrická záře
    const hc = document.createElement('canvas'); hc.width = hc.height = 256; const hx = hc.getContext('2d'); const hg = hx.createRadialGradient(128, 128, 0, 128, 128, 128);
    hg.addColorStop(0, 'rgba(90,180,255,.85)'); hg.addColorStop(.35, 'rgba(40,120,255,.35)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); hx.fillStyle = hg; hx.fillRect(0, 0, 256, 256);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(hc), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); halo.scale.set(6.5, 6.5, 1); halo.position.z = -1.2; pivot.add(halo);
    const rim = new T.PointLight(0x3ea2ff, 6, 12); rim.position.set(-2.5, 1.5, -1.5); S.add(rim);
    const key = new T.PointLight(0xffffff, 2.2, 14); key.position.set(2.5, 2, 4); S.add(key);
    // hvězdy + stoupající jiskry
    function pts(n, spread, size, col, op) {
      const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() - .5) * spread; a[i * 3 + 1] = (Math.random() - .5) * spread * .6; a[i * 3 + 2] = -Math.random() * 60 - 2; }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(a, 3));
      const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sx = sc.getContext('2d'); const sg = sx.createRadialGradient(32, 32, 0, 32, 32, 32); sg.addColorStop(0, '#fff'); sg.addColorStop(.3, 'rgba(255,255,255,.6)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 64, 64);
      const p = new T.Points(bg, new T.PointsMaterial({ size, map: new T.CanvasTexture(sc), color: col, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending })); S.add(p); return p;
    }
    const stars = pts(SMALL ? 1600 : 3200, 90, SMALL ? .2 : .16, 0xdfe9ff, .9), sparks = pts(SMALL ? 120 : 220, 14, .09, 0x3ea2ff, 1);
    const sp = sparks.geometry.attributes.position.array; for (let i = 2; i < sp.length; i += 3) sp[i] = -Math.random() * 6;
    let W = 0, H = 0, mx = 0, my = 0, tx = 0, ty = 0, vis = true;
    function size() { W = cv.clientWidth; H = cv.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, SMALL ? 1.25 : 1.5)); R.setSize(W, H, false); C.aspect = W / H; C.updateProjectionMatrix(); const port = W / H < .8; const s = port ? Math.min(.9, (W / H) * .95) : .74; pivot.scale.setScalar(Math.max(.6, s)); pivot.position.y = port ? 1.1 : 1.32; }
    size(); addEventListener('resize', size);
    addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
    new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) loop(); }).observe(cv);
    const t0 = performance.now(); let raf = 0;
    function loop() {
      cancelAnimationFrame(raf); if (!vis) return;
      const t = (performance.now() - t0) / 1000;
      const k = RM ? 1 : Math.min(1, t / 1.8), e = 1 - Math.pow(1 - k, 4);
      shards.forEach(m => { const o = m.userData.o, d = m.userData.d; m.position.set(o.x + d.x * (1 - e), o.y + d.y * (1 - e), o.z + d.z * (1 - e)); m.rotation.z = m.userData.r * (1 - e); });
      mx += (tx - mx) * .05; my += (ty - my) * .05;
      grp.rotation.y = Math.sin(t * .45) * .32 + mx * .7; grp.rotation.x = my * .35 + Math.sin(t * .6) * .05; grp.position.y = Math.sin(t * 1.1) * .06;
      halo.material.opacity = .75 + Math.sin(t * 2) * .2;
      rim.position.x = Math.sin(t * .7) * 3; key.position.x = 2.5 + mx * 3;
      const sy = Math.min(1, scrollY / innerHeight); pivot.position.z = -sy * 3; C.position.y = sy * 1.2;
      stars.rotation.y = t * .01;
      for (let i = 1; i < sp.length; i += 3) { sp[i] += .006; if (sp[i] > 4) sp[i] = -4; } sparks.geometry.attributes.position.needsUpdate = true;
      R.render(S, C);
      if (!RM) raf = requestAnimationFrame(loop);
    }
    loop();
  }

  /* ================= ticker ================= */
  function ticker() {
    const { GAMES, url, esc } = B();
    const one = GAMES.map(g => `<a href="${url(g)}"><i></i>${esc(g.title)}</a>`).join('');
    $('#ticker').innerHTML = one + one + one + one;
  }

  /* ================= 3D kruh her ================= */
  let rot = 0, target = 0, drag = null, idle = 0, front = -1;
  function ring() {
    if (!document.querySelector('#ring')) { const g = B().GAMES.find(x => x.featured) || B().GAMES[0]; if (g) $('#heroPlay').href = B().url(g); return; }
    const { GAMES, url, cover, esc, t } = B();
    const n = GAMES.length, el = $('#ring');
    el.style.setProperty('--n', n);
    el.innerHTML = GAMES.map((g, i) => `<a class="unit" href="${url(g)}" data-i="${i}" style="--i:${i}" draggable="false"><img src="${cover(g, '-tall')}" alt="${esc(g.title)}" loading="lazy" draggable="false"><div class="cap"><span class="mono">${g.cat.map(c => esc(t(c))).join(' · ')}</span><b>${esc(g.title)}</b></div></a>`).join('');
    const step = 360 / n, stage = $('#ringStage');
    const idxOf = r => ((Math.round(-r / step) % n) + n) % n;
    function setNow(i) {
      if (i === front) return; front = i; const g = GAMES[i];
      el.querySelectorAll('.unit').forEach((u, k) => u.classList.toggle('front', k === i));
      $('#ringNow').innerHTML = `<span class="mono">${B().num(i)} / ${B().num(n - 1)} · ${g.cat.map(c => esc(t(c))).join(' · ')}</span><b>${esc(g.title)}</b><p>${esc(B().gt(g, 'short'))}</p><a class="btn btn-volt" href="${url(g)}">${B().I.play}<span>${esc(t('play'))}</span></a>`;
      $('#heroPlay').href = url(g);
    }
    function frame() {
      if (!drag && !RM && performance.now() - idle > 3500) target -= .06;
      rot += (target - rot) * (drag ? 1 : .08);
      el.style.setProperty('--rot', rot + 'deg'); setNow(idxOf(rot));
      requestAnimationFrame(frame);
    }
    const snap = () => { target = Math.round(target / step) * step; idle = performance.now(); };
    $('#ringPrev').onclick = () => { target = Math.round(target / step) * step + step; idle = performance.now(); };
    $('#ringNext').onclick = () => { target = Math.round(target / step) * step - step; idle = performance.now(); };
    stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: target, moved: false }; stage.classList.add('drag'); idle = performance.now(); });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true; target = drag.r + dx * .28; });
    addEventListener('pointerup', () => { if (!drag) return; const m = drag.moved; drag = null; stage.classList.remove('drag'); snap(); if (m) stage.dataset.moved = '1'; setTimeout(() => delete stage.dataset.moved, 50); });
    el.addEventListener('click', e => {
      const u = e.target.closest('.unit'); if (!u) return;
      if (stage.dataset.moved) { e.preventDefault(); return; }
      const i = +u.dataset.i; if (i !== front) { e.preventDefault(); const d = ((i - front) % n + n) % n; target = Math.round(target / step) * step - (d <= n / 2 ? d : d - n) * step; idle = performance.now(); }
    });
    stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') $('#ringPrev').click(); if (e.key === 'ArrowRight') $('#ringNext').click(); });
    stage.tabIndex = 0;
    const fi = Math.max(0, GAMES.findIndex(g => g.featured)); target = rot = -fi * step;
    frame();
  }

  /* ================= obsah ================= */
  function featured() {
    if (!document.querySelector('#feat')) return;
    const { GAMES, gt, esc, url, cover, t, badges, I } = B();
    const g = GAMES.find(x => x.featured) || GAMES[0]; if (!g) return;
    $('#feat').innerHTML = `<a class="feat" href="${url(g)}"><div class="art"><img src="${cover(g, '-hd')}" alt="${esc(g.title)}" loading="lazy"></div>
      <div class="info"><div style="display:flex;gap:6px;flex-wrap:wrap">${badges(g)}${g.cat.map(c => `<span class="pill cat">${esc(t(c))}</span>`).join('')}</div>
      <h3>${esc(g.title)}</h3><p>${esc(gt(g, 'long'))}</p>
      <div class="specs"><div><span class="mono">${esc(t('category'))}</span><b>${esc(t(g.cat[0]))}</b></div><div><span class="mono">${esc(t('orientation'))}</span><b>${esc(t(g.orient))}</b></div><div><span class="mono">${esc(t('price'))}</span><b>${esc(t('free'))}</b></div></div>
      <span class="btn btn-volt btn-big" style="justify-self:start">${I.play}<span>${esc(t('playFree'))}</span></span></div></a>`;
  }
  function filters() {
    const { t, GAMES } = B();
    const cats = ['all', 'strategy', 'puzzle', 'action'];
    const cnt = c => c === 'all' ? GAMES.length : GAMES.filter(g => g.cat.includes(c)).length;
    $('#filters').innerHTML = cats.map(c => `<button type="button" data-f="${c}" class="${c === filter ? 'on' : ''}">${t(c === 'all' ? 'allCat' : c)} <sup>${cnt(c)}</sup></button>`).join('');
    $('#filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; filters(); grid(); };
  }
  function grid() {
    const { GAMES, card, tilt, fillSlots } = B();
    const list = GAMES.filter(g => filter === 'all' || g.cat.includes(filter));
    let h = ''; list.forEach((g, i) => { h += card(g); if (i === 3 && list.length > 4) h += '<div class="ad ad-grid" data-slot="grid"></div>'; });
    $('#grid').innerHTML = h; tilt($('#grid')); fillSlots($('#grid'));
  }
  function rows(list, numbered, extra) {
    const { url, cover, esc, gt, I } = B();
    return list.map((g, i) => `<a class="row" href="${url(g)}"><span class="n">${String(i + 1).padStart(2, '0')}</span><img src="${cover(g)}" alt="" loading="lazy"><div style="min-width:0"><b>${esc(g.title)}</b><span>${esc(extra(g))}</span></div><span class="r">${I.right}</span></a>`).join('');
  }
  function lists() {
    const { GAMES, stats, card, tilt, t, esc } = B(); const st = stats();
    const recent = GAMES.filter(g => (st[g.id] || {}).last).sort((a, b) => st[b.id].last - st[a.id].last).slice(0, 8);
    $('#naposledy').hidden = !recent.length; $('#recentRow').innerHTML = recent.map(g => card(g)).join(''); tilt($('#recentRow'));
    const fresh = [...GAMES].sort((a, b) => (b.added || '').localeCompare(a.added || '')).slice(0, 5);
    const d = s => { const x = new Date(s); return isNaN(x) ? '' : x.toLocaleDateString(B().lang === 'cs' ? 'cs-CZ' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
    $('#newRow').innerHTML = rows(fresh, true, g => d(g.added) + ' · ' + g.cat.map(c => t(c)).join(' · '));
    const played = GAMES.filter(g => (st[g.id] || {}).plays).sort((a, b) => st[b.id].plays - st[a.id].plays).slice(0, 5);
    $('#topRow').innerHTML = played.length ? rows(played, true, g => st[g.id].plays + ' × ' + t('plays')) : `<div class="empty">${esc(t('none'))}</div>`;
  }

  function render() { for (const f of [featured, filters, grid, lists]) { try { f(); } catch (e) { console.error(e); } } B().applyI18n(); front = -1; }
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.BW) return;
    ticker(); ring(); render(); emblem();
    document.addEventListener('bw:lang', render);
    addEventListener('pageshow', e => { if (e.persisted) lists(); });
  });
})();
