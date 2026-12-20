/* BrosWars Games – stránka hry */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  let G = null, started = false, frame = null;

  function findGame(B) {
    let id = document.body.dataset.game;
    if (!id || id.indexOf('{{') === 0) { const m = location.pathname.match(/\/hra\/([a-z0-9-]+)/); id = m ? m[1] : new URLSearchParams(location.search).get('g'); }
    return B.GAMES.find(g => g.id === id) || null;
  }

  function render() {
    const B = window.BW, { t, gt, esc, I, badges, card, ROOT } = B;
    const main = $('#play');
    if (!G) {
      main.innerHTML = `<div class="page" style="text-align:center"><h1>${esc(t('notFound'))}</h1><p>${esc(t('notFoundP'))}</p><p><a class="btn btn-solid" href="${ROOT}index.html#hry">${I.left}<span>${esc(t('back'))}</span></a></p></div>`;
      return;
    }
    document.title = G.title + ' – ' + (B.lang === 'cs' ? 'hraj zdarma' : 'play free') + ' | BrosWars Games';
    const others = B.GAMES.filter(g => g.id !== G.id).sort((a, b) => (b.cat.some(c => G.cat.includes(c)) - a.cat.some(c => G.cat.includes(c)))).slice(0, 4);
    const keepStage = started && $('#stage');
    const stageHTML = keepStage ? '' : `<div class="stage ${G.orient}" id="stage">
          <div class="loader" id="loader" style="background:radial-gradient(circle,rgba(4,6,12,.55),rgba(4,6,12,.92) 75%),url('${new URL(B.cover(G, '-hd'), location.href).href}') center/cover"><div class="orb"></div><img src="${ROOT}assets/emblem-sm.png" alt=""><p class="mono" data-i18n="loading"></p></div>
          <button class="fs-exit" id="fsExit" type="button" data-i18n-aria="exitFs">${I.fsx}</button>
          <div class="rotate-in" id="rotate"><div><div class="phone"></div><h2 data-i18n="rotateT"></h2><p data-i18n="rotateP"></p><button class="btn btn-volt" id="rotFs" type="button">${I.fs}<span data-i18n="fullscreen"></span></button></div></div>
        </div>`;
    const idx = B.GAMES.indexOf(G);
    const html = `<div class="wrap cockpit">
      <div class="crumbs"><a class="btn btn-line btn-ico" href="${ROOT}index.html#hry" data-i18n-aria="back">${I.left}</a>
        <div class="t"><span class="mono"><a href="${ROOT}index.html#hry" data-i18n="games"></a> / ${B.num(idx)} · ${G.cat.map(c => esc(t(c))).join(' · ')}</span><h1>${esc(G.title)}</h1></div></div>
      <div class="play-grid"><div>
        <div class="hudbar mono"><div class="l"><span class="live" data-i18n="live"></span><span>${esc(t(G.orient))}</span><span>${esc(t('free'))} · ${esc(t('inBrowser'))}</span></div><span>BrosWars Games</span></div>
        <div class="frame"><div class="stage-wrap" id="stageWrap">${stageHTML}</div></div>
        <div class="controls"><a class="btn btn-line" href="${ROOT}index.html#hry">${I.left}<span data-i18n="back"></span></a><span class="grow"></span>
          <button class="btn btn-line btn-ico" id="reload" type="button" data-i18n-aria="reload" title="${esc(t('reload'))}">${I.reload}</button>
          <button class="btn btn-line" id="share" type="button">${I.share}<span data-i18n="share"></span></button>
          <button class="btn btn-volt" id="fs" type="button">${I.fs}<span data-i18n="fullscreen"></span></button></div>
        <div class="ad ad-under" data-slot="underGame"></div>
        <div class="info-grid">
          <div class="panel"><span class="mono" data-i18n="aboutGame"></span><h2>${esc(G.title)}</h2><div class="pills">${badges(G)}${G.cat.map(c => `<span class="pill cat">${esc(t(c))}</span>`).join('')}<span class="pill cat">${esc(t(G.orient))}</span></div><p>${esc(gt(G, 'long'))}</p>${G.play?`<p><a class="btn btn-solid" href="${G.play}" target="_blank" rel="noopener">▶ Google Play</a></p>`:''}</div>
          <div class="panel"><span class="mono" data-i18n="controls"></span><h2 data-i18n="controls"></h2><p>${esc(gt(G, 'ctrl'))}</p></div>
        </div>
      </div><aside><div class="ad ad-side" data-slot="sidebar"></div></aside></div>
      <section class="sec" style="padding-top:clamp(60px,8vw,100px)"><div class="sh"><div><span class="mono tag idx" data-i18n="likeTag"></span><h2 data-i18n-html="like"></h2></div></div><div class="grid">${others.map(g => card(g)).join('')}</div></section></div>`;
    if (keepStage) { const st = $('#stage'); main.innerHTML = html; $('#stageWrap').appendChild(st); } else main.innerHTML = html;
    B.applyI18n(main); B.tilt(main); B.fillSlots(main); bind();
    document.body.classList.toggle('need-landscape', G.orient === 'landscape');
  }

  function start() {
    if (started) return; started = true;
    const B = window.BW;
    B.countPlay(G.id);
    const go = () => {
      frame = document.createElement('iframe');
      frame.src = B.ROOT + 'games/' + G.id + '/index.html';
      frame.title = G.title;
      frame.allow = 'autoplay; fullscreen; gamepad; clipboard-write; screen-wake-lock';
      frame.setAttribute('allowfullscreen', '');
      frame.addEventListener('load', () => { const l = $('#loader'); if (l) l.remove(); try { frame.focus(); } catch (e) {} });
      $('#stage').prepend(frame);
    };
    B.adBreak('start', go);
  }

  /* ---------- celá obrazovka ---------- */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function enterFs() {
    const st = $('#stage'); if (!st) return;
    const req = st.requestFullscreen || st.webkitRequestFullscreen;
    const pseudo = () => { st.classList.add('pseudo'); document.documentElement.classList.add('lock'); };
    if (req) {
      Promise.resolve(req.call(st, { navigationUI: 'hide' })).then(() => {
        if (G.orient !== 'any' && screen.orientation && screen.orientation.lock) screen.orientation.lock(G.orient).catch(() => {});
      }).catch(pseudo);
    } else pseudo();
    setTimeout(() => { try { frame && frame.focus(); } catch (e) {} }, 300);
  }
  function exitFs() {
    const st = $('#stage');
    if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (st) st.classList.remove('pseudo'); document.documentElement.classList.remove('lock');
    try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {}
  }

  function bind() {
    const B = window.BW;
    $('#fs').onclick = enterFs; $('#rotFs').onclick = enterFs; $('#fsExit').onclick = exitFs;
    $('#reload').onclick = () => { if (frame) { frame.src = frame.src; } };
    $('#share').onclick = async () => {
      const data = { title: G.title + ' – BrosWars Games', text: B.gt(G, 'short'), url: location.href.split('#')[0] };
      if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(data.url); B.toast(B.t('copied')); } catch (e) { prompt('URL', data.url); }
    };
  }

  /* ---------- reklamy na žádost hry (postMessage) ----------
     Hra může poslat:  parent.postMessage({bw:'ad', type:'next'|'reward', id:123}, '*')
     a dostane zpět:   {bw:'ad-done', id:123, ok:true|false, rewarded:true|false}      */
  addEventListener('message', e => {
    const d = e.data; if (!d || d.bw !== 'ad' || !frame || e.source !== frame.contentWindow) return;
    let rewarded = false;
    window.BW.adBreak(d.type === 'reward' ? 'reward' : 'next', ok => { try { frame.contentWindow.postMessage({ bw: 'ad-done', id: d.id, ok: !!ok, rewarded }, '*'); } catch (x) {} }, () => { rewarded = true; });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#stage.pseudo')) exitFs(); });
  /* telefon otočený na šířku → posuň hru přesně na obrazovku */
  const landPhone = matchMedia('(pointer:coarse) and (orientation:landscape) and (max-height:520px)');
  const snap = () => { if (landPhone.matches && $('#stage') && !fsEl()) setTimeout(() => $('#stage').scrollIntoView({ block: 'start' }), 250); };
  if (landPhone.addEventListener) landPhone.addEventListener('change', snap); else if (landPhone.addListener) landPhone.addListener(snap);

  document.addEventListener('DOMContentLoaded', () => {
    const B = window.BW; if (!B) return;
    G = findGame(B);
    render();
    if (G) { start(); snap(); }
    document.addEventListener('bw:lang', render);
  });
})();
