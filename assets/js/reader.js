// Lector de PDF estilo Apple Books.
// Motor: PDF.js (render en canvas + capa de texto). Paso de página: StPageFlip.
// Todo lo pesado se carga solo cuando el tema tiene un PDF asignado.
import { icon } from './icons.js';
import { prefs, docStore, uid } from './store.js';
import { applyTheme } from './app.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// normaliza carácter a carácter (misma longitud que el original) para buscar sin tildes
const normChars = (s) => {
  let o = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], code = c.charCodeAt(0);
    if (code >= 0xd800 && code <= 0xdfff) { o += c; continue; } // mitad de un par sustituto: se deja igual
    o += (c.normalize('NFD')[0] || c).toLowerCase()[0] || c;
  }
  return o;
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ZOOMS = [1, 1.25, 1.5, 2, 2.5, 3];
const COLORS = ['yellow', 'green', 'blue', 'pink'];
const COLOR_NAMES = { yellow: 'Amarillo', green: 'Verde', blue: 'Azul', pink: 'Rosa' };

export function openReader(root, { materia, tema, index }) {
  const unidad = `${materia.unidad} ${index + 1}`;
  const hasPdf = !!tema.pdf;
  const docKey = `${materia.id}/${index + 1}:${tema.pdf || ''}`;
  const store = docStore(docKey);
  const canFullscreen = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);

  root.innerHTML = `
  <section class="reader" data-state="${hasPdf ? 'loading' : 'empty'}" style="--tint:${materia.color}">
    <header class="r-top glass">
      <a class="r-back" href="#/m/${materia.id}" aria-label="Volver a los temas">${icon('atras')}<span>Temas</span></a>
      <div class="r-titles">
        <span class="r-materia">${esc(materia.nombre)}</span>
        <span class="r-tema">${esc(unidad)} · ${esc(tema.documento || tema.titulo)}</span>
      </div>
      <div class="r-actions">
        <button class="r-btn" data-act="search" aria-label="Buscar en el documento" title="Buscar (Ctrl+F)">${icon('buscar')}</button>
        <button class="r-btn" data-act="highlight" aria-label="Resaltar texto" aria-pressed="false" title="Resaltar">${icon('rotulador')}</button>
        <button class="r-btn" data-act="bookmark" aria-label="Marcar esta página" aria-pressed="false" title="Marcador">${icon('marcador')}</button>
        <button class="r-btn" data-act="aa" aria-label="Aspecto y lectura" title="Aspecto">${icon('aa')}</button>
        <button class="r-btn" data-act="panel" aria-label="Marcadores, resaltados y notas" title="Marcadores y notas">${icon('lista')}</button>
      </div>
    </header>

    <div class="r-stage" id="r-stage" tabindex="-1">
      <div class="r-sizer"><div class="r-zoom"><div class="r-book"></div></div></div>
    </div>

    <div class="r-placeholder">
      <div class="r-ph-card">
        <svg class="r-ph-art" viewBox="0 0 120 96" aria-hidden="true">
          <path d="M60 22c-10-7-26-9-40-6v62c14-3 30-1 40 6 10-7 26-9 40-6V16c-14-3-30-1-40 6z" fill="var(--surface)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M60 22v62" stroke="currentColor" stroke-width="1.6"/>
          <path d="M30 34h20M30 44h20M30 54h14M70 34h20M70 44h20M70 54h14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".35"/>
        </svg>
        <h2>Este tema todavía no tiene un PDF</h2>
        <p>${esc(materia.nombre)} · ${esc(unidad)}: ${esc(tema.titulo)}</p>
        <span class="status pending">Pendiente de incorporar</span>
      </div>
    </div>

    <div class="r-loading" aria-live="polite"><span class="spinner"></span><span class="r-loading-text">Abriendo documento</span></div>

    <footer class="r-bottom glass">
      <button class="r-btn" data-act="prev" aria-label="Página anterior">${icon('atras')}</button>
      <div class="r-scrub">
        <div class="r-track"><div class="r-fill"></div></div>
        <input type="range" min="1" max="1" value="1" aria-label="Ir a la página">
        <output class="r-scrub-tip"></output>
      </div>
      <span class="r-count" aria-live="polite">–</span>
      <button class="r-btn" data-act="next" aria-label="Página siguiente">${icon('adelante')}</button>
    </footer>

    <button class="r-exitfocus glass" data-act="focus" aria-label="Salir del modo lectura">${icon('enfoque')}</button>

    <div class="r-pop" id="r-aa" role="dialog" aria-label="Aspecto">
      <p class="r-pop-label">Aspecto</p>
      <div class="seg" data-group="theme">
        <button data-v="light">${icon('sol')}<span>Claro</span></button>
        <button data-v="dark">${icon('luna')}<span>Oscuro</span></button>
        <button data-v="auto">${icon('auto')}<span>Auto</span></button>
      </div>
      <p class="r-pop-label">Páginas</p>
      <div class="seg" data-group="layout">
        <button data-v="single">${icon('unapagina')}<span>Una</span></button>
        <button data-v="double">${icon('dospaginas')}<span>Dos</span></button>
      </div>
      <p class="r-pop-label">Zoom</p>
      <div class="zoomrow">
        <button class="r-btn" data-act="zoomout" aria-label="Reducir">${icon('menos')}</button>
        <span class="zoomval">100 %</span>
        <button class="r-btn" data-act="zoomin" aria-label="Ampliar">${icon('mas')}</button>
      </div>
      <div class="r-pop-rows">
        <button data-act="focus">${icon('enfoque')}<span>Modo lectura</span></button>
        ${canFullscreen ? `<button data-act="fullscreen">${icon('completa')}<span>Pantalla completa</span></button>` : ''}
      </div>
    </div>

    <aside class="r-sheet" id="r-panel" aria-label="Marcadores, resaltados y notas">
      <div class="r-sheet-head">
        <div class="seg small" data-group="tab">
          <button data-v="bookmarks">Marcadores</button>
          <button data-v="highlights">Resaltados</button>
          <button data-v="notes">Notas</button>
        </div>
        <button class="r-btn" data-act="closepanel" aria-label="Cerrar">${icon('cerrar')}</button>
      </div>
      <div class="r-sheet-body" id="r-panel-body"></div>
    </aside>

    <aside class="r-sheet" id="r-search" aria-label="Buscar en el documento">
      <div class="r-sheet-head">
        <label class="search small">${icon('buscar')}<input type="search" placeholder="Buscar en el documento" autocomplete="off" spellcheck="false"></label>
        <button class="r-btn" data-act="closesearch" aria-label="Cerrar">${icon('cerrar')}</button>
      </div>
      <p class="r-search-status"></p>
      <div class="r-sheet-body" id="r-search-body"></div>
    </aside>

    <div class="r-selmenu glass" role="toolbar" aria-label="Resaltado">
      ${COLORS.map((c) => `<button class="dot ${c}" data-color="${c}" aria-label="${COLOR_NAMES[c]}"></button>`).join('')}
      <span class="sep"></span>
      <button class="r-btn" data-act="hlnote" aria-label="Añadir nota">${icon('nota')}</button>
      <button class="r-btn" data-act="hldelete" aria-label="Borrar resaltado">${icon('papelera')}</button>
    </div>

    <div class="r-modal" id="r-note" role="dialog" aria-label="Nota">
      <div class="r-modal-card">
        <p class="r-modal-title">Nota · <span class="r-note-page"></span></p>
        <blockquote class="r-note-quote" hidden></blockquote>
        <textarea rows="5" placeholder="Escribe tu nota"></textarea>
        <div class="r-modal-actions">
          <button class="btn ghost" data-act="notecancel">Cancelar</button>
          <button class="btn" data-act="notesave">Guardar</button>
        </div>
      </div>
    </div>

    <div class="r-toast" aria-live="polite"></div>
  </section>`;

  const el = root.querySelector('.reader');
  const q = (s) => el.querySelector(s);
  const stage = q('#r-stage'), sizer = q('.r-sizer'), zoomBox = q('.r-zoom'), bookBox = q('.r-book');
  const range = q('.r-scrub input'), fill = q('.r-fill'), count = q('.r-count'), tip = q('.r-scrub-tip');
  const aaPop = q('#r-aa'), panel = q('#r-panel'), searchSheet = q('#r-search'), selMenu = q('.r-selmenu');
  const noteModal = q('#r-note');

  /* ---------------- estado ---------------- */
  const S = {
    pdf: null, n: 0, aspect: 0.707, baseW: 1,
    pages: [], // {el, canvas, text, hl, quality, task, textDone}
    pf: null, cur: 0, double: false, pw: 0, ph: 0,
    zoom: 1, layout: prefs.get('layout', 'auto'),
    highlightMode: false, color: prefs.get('hlcolor', 'yellow'), activeHl: null,
    query: '', textCache: new Map(), focus: false, destroyed: false,
  };
  const off = []; // limpiadores
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };

  /* ---------------- utilidades de interfaz ---------------- */
  let toastT;
  function toast(msg) {
    const t = q('.r-toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1600);
  }
  function closeFloating(except) {
    for (const p of [aaPop, panel, searchSheet]) if (p !== except) p.classList.remove('open');
    if (except !== selMenu) hideSelMenu();
    syncPressed();
  }
  function syncPressed() {
    q('[data-act="aa"]').setAttribute('aria-pressed', aaPop.classList.contains('open'));
    q('[data-act="panel"]').setAttribute('aria-pressed', panel.classList.contains('open'));
    q('[data-act="search"]').setAttribute('aria-pressed', searchSheet.classList.contains('open'));
    q('[data-act="highlight"]').setAttribute('aria-pressed', S.highlightMode);
  }
  function syncSegs() {
    const theme = prefs.get('theme', 'auto');
    aaPop.querySelectorAll('[data-group="theme"] button').forEach((b) => b.classList.toggle('on', b.dataset.v === theme));
    const lay = S.layout === 'auto' ? (S.double ? 'double' : 'single') : S.layout;
    aaPop.querySelectorAll('[data-group="layout"] button').forEach((b) => b.classList.toggle('on', b.dataset.v === lay));
    q('.zoomval').textContent = `${Math.round(S.zoom * 100)} %`;
    const fsBtn = aaPop.querySelector('[data-act="fullscreen"]');
    if (fsBtn) {
      const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      fsBtn.innerHTML = `${icon(isFs ? 'salircompleta' : 'completa')}<span>${isFs ? 'Salir de pantalla completa' : 'Pantalla completa'}</span>`;
    }
  }

  /* ---------------- acciones de la barra ---------------- */
  on(el, 'click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || !el.contains(b)) return;
    const act = b.dataset.act;
    if (el.dataset.state !== 'ready' && !['focus', 'aa'].includes(act)) {
      if (act !== 'aa') return;
    }
    switch (act) {
      case 'prev': return prev();
      case 'next': return next();
      case 'search': return toggleSheet(searchSheet);
      case 'closesearch': return toggleSheet(searchSheet, false);
      case 'panel': return toggleSheet(panel);
      case 'closepanel': return toggleSheet(panel, false);
      case 'aa': { const open = !aaPop.classList.contains('open'); closeFloating(); aaPop.classList.toggle('open', open); syncSegs(); syncPressed(); return; }
      case 'bookmark': return toggleBookmark();
      case 'highlight': return setHighlightMode(!S.highlightMode);
      case 'zoomin': return setZoom(ZOOMS.find((z) => z > S.zoom + 0.01) ?? S.zoom);
      case 'zoomout': return setZoom([...ZOOMS].reverse().find((z) => z < S.zoom - 0.01) ?? S.zoom);
      case 'focus': closeFloating(); return setFocus(!S.focus);
      case 'fullscreen': return toggleFullscreen();
      case 'hlnote': return openNoteEditor({ hlId: S.activeHl });
      case 'hldelete': return deleteHighlight(S.activeHl);
      case 'notecancel': return closeNote();
      case 'notesave': return saveNote();
    }
  });
  aaPop.querySelectorAll('.seg button').forEach((b) => on(b, 'click', () => {
    const g = b.parentElement.dataset.group;
    if (g === 'theme') { prefs.set('theme', b.dataset.v); applyTheme(b.dataset.v); }
    if (g === 'layout') { S.layout = b.dataset.v; prefs.set('layout', S.layout); relayout(); }
    syncSegs();
  }));
  panel.querySelectorAll('[data-group="tab"] button').forEach((b) => on(b, 'click', () => { prefs.set('paneltab', b.dataset.v); drawPanel(); }));

  function toggleSheet(sheet, force) {
    const open = force ?? !sheet.classList.contains('open');
    closeFloating(sheet);
    sheet.classList.toggle('open', open);
    if (open && sheet === panel) drawPanel();
    if (open && sheet === searchSheet) setTimeout(() => searchSheet.querySelector('input').focus(), 60);
    syncPressed();
  }

  // cerrar flotantes al tocar fuera
  on(document, 'pointerdown', (e) => {
    if (e.target.closest('.r-pop, .r-sheet, .r-selmenu, .r-modal, [data-act="aa"], [data-act="panel"], [data-act="search"]')) return;
    if (aaPop.classList.contains('open')) { aaPop.classList.remove('open'); syncPressed(); }
    if (!e.target.closest('.hl-rect')) hideSelMenu();
  });

  /* ---------------- teclado ---------------- */
  on(document, 'keydown', (e) => {
    if (S.destroyed) return;
    const typing = e.target.closest?.('input, textarea');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && el.dataset.state === 'ready') { e.preventDefault(); toggleSheet(searchSheet, true); return; }
    if (e.key === 'Escape') {
      if (noteModal.classList.contains('open')) return closeNote();
      if (aaPop.classList.contains('open') || panel.classList.contains('open') || searchSheet.classList.contains('open') || selMenu.classList.contains('open')) return closeFloating();
      if (S.highlightMode) return setHighlightMode(false);
      if (S.focus) return setFocus(false);
      return;
    }
    if (typing || el.dataset.state !== 'ready') return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(S.n - 1); }
    else if (e.key === '+' || e.key === '=') setZoom(ZOOMS.find((z) => z > S.zoom + 0.01) ?? S.zoom);
    else if (e.key === '-') setZoom([...ZOOMS].reverse().find((z) => z < S.zoom - 0.01) ?? S.zoom);
  });

  /* ---------------- sin PDF ---------------- */
  if (!hasPdf) {
    el.querySelectorAll('.r-actions .r-btn:not([data-act="aa"]), .r-bottom .r-btn, .r-bottom input').forEach((b) => { b.disabled = true; });
    count.textContent = '—';
    syncSegs();
    return { destroy };
  }

  /* ---------------- carga ---------------- */
  (async () => {
    try {
      const [pdfjs, { PageFlip }] = await Promise.all([
        import('../../vendor/pdfjs/pdf.min.mjs'),
        import('../../vendor/page-flip/page-flip.module.js'),
      ]);
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('../../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
      S.pdfjs = pdfjs; S.PageFlip = PageFlip;
      const url = new URL(tema.pdf, document.baseURI).href;
      const task = pdfjs.getDocument({ url, isEvalSupported: false });
      task.onProgress = ({ loaded, total }) => {
        if (total) q('.r-loading-text').textContent = `Abriendo documento · ${Math.round((loaded / total) * 100)} %`;
      };
      S.pdf = await task.promise;
      if (S.destroyed) return;
      S.n = S.pdf.numPages;
      const p1 = await S.pdf.getPage(1);
      const vp = p1.getViewport({ scale: 1 });
      S.baseW = vp.width; S.aspect = vp.width / vp.height;
      buildPages();
      S.cur = clamp(store.lastPage(), 0, S.n - 1);
      range.max = S.n;
      el.dataset.state = 'ready';
      relayout();
      drawPanel();
    } catch (err) {
      console.error(err);
      if (S.destroyed) return;
      el.dataset.state = 'error';
      q('.r-ph-card h2').textContent = 'No se ha podido abrir el PDF';
      q('.r-ph-card p').textContent = `Comprueba que el archivo existe en «${tema.pdf}».`;
      q('.r-ph-card .status').textContent = 'Error de carga';
    }
  })();

  function buildPages() {
    S.pages = Array.from({ length: S.n }, (_, i) => {
      const page = document.createElement('div');
      page.className = 'pg';
      page.dataset.density = 'soft';
      page.dataset.page = i;
      page.innerHTML = `<div class="pg-paper"><canvas class="pg-canvas"></canvas><div class="pg-hl"></div><div class="textLayer"></div><span class="pg-ribbon"></span><span class="pg-num">${i + 1}</span></div>`;
      // en modo resaltar o con zoom, la página no debe pasar al arrastrar
      const guard = (e) => { if (S.highlightMode || S.zoom > 1) e.stopPropagation(); };
      page.addEventListener('mousedown', guard);
      page.addEventListener('touchstart', guard, { passive: true });
      return { el: page, canvas: page.querySelector('canvas'), text: page.querySelector('.textLayer'), hl: page.querySelector('.pg-hl'), quality: 0, task: null, textDone: false };
    });
  }

  /* ---------------- maquetación ---------------- */
  function computeLayout() {
    const r = stage.getBoundingClientRect();
    const narrow = r.width < 640;
    const padX = narrow ? 10 : 36;
    const topH = S.focus ? 14 : q('.r-top').offsetHeight + 14;
    const botH = S.focus ? 14 : q('.r-bottom').offsetHeight + 14;
    const availW = Math.max(200, r.width - padX * 2);
    const availH = Math.max(200, r.height - topH - botH);
    let dbl;
    if (S.layout === 'single' || narrow || S.n < 2) dbl = false;
    else if (S.layout === 'double') dbl = true;
    else dbl = r.width > r.height * 1.15 && r.width >= 900;
    let ph = availH, pw = ph * S.aspect;
    const cols = dbl ? 2 : 1;
    if (pw * cols > availW) { pw = availW / cols; ph = pw / S.aspect; }
    return { dbl, pw: Math.floor(pw), ph: Math.floor(ph), topH, botH };
  }

  let relayoutT;
  function relayout() {
    if (!S.pdf || S.destroyed) return;
    const L = computeLayout();
    stage.style.setProperty('--pad-top', `${L.topH}px`);
    stage.style.setProperty('--pad-bottom', `${L.botH}px`);
    const changed = L.dbl !== S.double || L.pw !== S.pw || L.ph !== S.ph || !S.pf;
    S.double = L.dbl; S.pw = L.pw; S.ph = L.ph;
    el.classList.toggle('is-double', S.double);
    syncSegs();
    if (!changed) { applyZoom(); return; }

    const start = S.cur;
    if (S.pf) { try { S.pf.destroy(); } catch { /* ya destruido */ } }
    for (const p of S.pages) p.el.remove();
    bookBox.innerHTML = '';
    const host = document.createElement('div');
    host.className = 'flip-host';
    const bw = S.double ? S.pw * 2 : S.pw;
    host.style.width = `${bw}px`; host.style.height = `${S.ph}px`;
    bookBox.style.width = `${bw}px`; bookBox.style.height = `${S.ph}px`;
    bookBox.appendChild(host);
    for (const p of S.pages) {
      p.el.style.setProperty('--scale-factor', S.pw / S.baseW);
      p.textDone = false; p.text.innerHTML = ''; p.quality = 0;
    }
    const pf = new S.PageFlip(host, {
      width: S.pw, height: S.ph, size: 'fixed', usePortrait: true, autoSize: false,
      showCover: S.double, startPage: start, drawShadow: true, maxShadowOpacity: 0.28,
      flippingTime: 720, mobileScrollSupport: false, showPageCorners: false,
      swipeDistance: 24, clickEventForward: true, disableFlipByClick: false,
    });
    pf.loadFromHTML(S.pages.map((p) => p.el));
    pf.on('flip', (e) => setCurrent(e.data));
    pf.on('changeState', (e) => el.classList.toggle('is-flipping', e.data === 'flipping' || e.data === 'user_fold'));
    S.pf = pf;
    setCurrent(pf.getCurrentPageIndex());
    applyZoom();
  }
  const ro = new ResizeObserver(() => { clearTimeout(relayoutT); relayoutT = setTimeout(relayout, 140); });
  ro.observe(stage);
  off.push(() => ro.disconnect());

  /* ---------------- navegación ---------------- */
  function setCurrent(i) {
    S.cur = clamp(i, 0, S.n - 1);
    store.setLastPage(S.cur);
    const visible = visiblePages();
    const last = visible[visible.length - 1] + 1;
    count.textContent = visible.length > 1 ? `${visible[0] + 1}–${last} de ${S.n}` : `${S.cur + 1} de ${S.n}`;
    range.value = S.cur + 1;
    fill.style.transform = `scaleX(${S.n > 1 ? last / S.n : 1})`;
    q('[data-act="bookmark"]').setAttribute('aria-pressed', store.bookmarks().includes(S.cur));
    q('[data-act="prev"]').disabled = S.cur <= 0;
    q('[data-act="next"]').disabled = last >= S.n;
    hideSelMenu();
    renderAround();
  }
  function visiblePages() {
    if (!S.double) return [S.cur];
    // con portada: 0 | 1-2 | 3-4 ...
    if (S.cur === 0) return [0];
    const left = S.cur % 2 === 1 ? S.cur : S.cur - 1;
    return left + 1 < S.n ? [left, left + 1] : [left];
  }
  const next = () => { if (S.pf && S.zoom === 1) S.pf.flipNext(); else if (S.pf) goTo(visiblePages().at(-1) + 1); };
  const prev = () => { if (S.pf && S.zoom === 1) S.pf.flipPrev(); else if (S.pf) goTo(visiblePages()[0] - 1); };
  function goTo(i, animate = false) {
    if (!S.pf) return;
    i = clamp(i, 0, S.n - 1);
    if (animate && Math.abs(i - S.cur) <= 2 && S.zoom === 1) S.pf.flip(i);
    else { S.pf.turnToPage(i); setCurrent(i); }
  }

  // barra de progreso / deslizador
  on(range, 'input', () => {
    const v = +range.value;
    tip.textContent = `Página ${v}`;
    tip.style.left = `${((v - 1) / Math.max(1, S.n - 1)) * 100}%`;
    tip.classList.add('show');
    fill.style.transform = `scaleX(${v / S.n})`;
  });
  on(range, 'change', () => { tip.classList.remove('show'); goTo(+range.value - 1); });

  /* ---------------- render de páginas ---------------- */
  let renderQueue = Promise.resolve();
  function renderAround() {
    const keep = new Set();
    const vis = visiblePages();
    const order = [...vis];
    for (let d = 1; d <= 3; d++) { order.push(vis.at(-1) + d, vis[0] - d); }
    for (const i of order) if (i >= 0 && i < S.n) keep.add(i);
    // libera memoria de páginas lejanas
    S.pages.forEach((p, i) => {
      if (Math.abs(i - S.cur) > 8 && p.quality) { p.canvas.width = p.canvas.height = 0; p.quality = 0; }
    });
    renderQueue = renderQueue.then(async () => {
      for (const i of order) {
        if (S.destroyed) return;
        if (i < 0 || i >= S.n) continue;
        await renderPage(i, vis.includes(i));
      }
    }).catch((e) => console.warn(e));
  }

  async function renderPage(i, priority) {
    const p = S.pages[i];
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const want = S.pw * dpr * (priority ? S.zoom : 1);
    if (p.quality >= want - 1 && p.textDone) return;
    const page = await S.pdf.getPage(i + 1);
    if (p.quality < want - 1) {
      let scale = want / S.baseW;
      const vp0 = page.getViewport({ scale });
      const maxSide = 4096;
      if (Math.max(vp0.width, vp0.height) > maxSide) scale *= maxSide / Math.max(vp0.width, vp0.height);
      const vp = page.getViewport({ scale });
      const off = document.createElement('canvas');
      off.width = Math.floor(vp.width); off.height = Math.floor(vp.height);
      p.task?.cancel?.();
      p.task = page.render({ canvasContext: off.getContext('2d', { alpha: false }), viewport: vp });
      try { await p.task.promise; } catch { return; }
      p.canvas.width = off.width; p.canvas.height = off.height;
      p.canvas.getContext('2d').drawImage(off, 0, 0);
      p.quality = want;
      p.el.classList.add('rendered');
    }
    if (!p.textDone) {
      const tc = await getText(i, page);
      const vpText = page.getViewport({ scale: S.pw / S.baseW });
      p.text.innerHTML = '';
      const tl = new S.pdfjs.TextLayer({ textContentSource: tc, container: p.text, viewport: vpText });
      await tl.render();
      p.textDone = true;
      markHits(i);
    }
    drawHighlights(i);
    p.el.classList.toggle('bookmarked', store.bookmarks().includes(i));
  }

  async function getText(i, page) {
    if (S.textCache.has(i)) return S.textCache.get(i);
    page = page || await S.pdf.getPage(i + 1);
    const tc = await page.getTextContent();
    S.textCache.set(i, tc);
    return tc;
  }

  /* ---------------- zoom ---------------- */
  function applyZoom() {
    const bw = (S.double ? S.pw * 2 : S.pw), bh = S.ph;
    zoomBox.style.transform = `scale(${S.zoom})`;
    sizer.style.width = `${bw * S.zoom}px`;
    sizer.style.height = `${bh * S.zoom}px`;
    el.classList.toggle('is-zoomed', S.zoom > 1);
    syncSegs();
  }
  let zoomT;
  function setZoom(z, anchor) {
    z = clamp(z, 1, 3);
    if (Math.abs(z - S.zoom) < 0.001) return;
    const r = stage.getBoundingClientRect();
    const ax = anchor ? anchor.x - r.left : r.width / 2, ay = anchor ? anchor.y - r.top : r.height / 2;
    const fx = (stage.scrollLeft + ax) / S.zoom, fy = (stage.scrollTop + ay) / S.zoom;
    S.zoom = z;
    applyZoom();
    stage.scrollLeft = fx * z - ax; stage.scrollTop = fy * z - ay;
    clearTimeout(zoomT); zoomT = setTimeout(renderAround, 160);
    toast(`Zoom ${Math.round(z * 100)} %`);
  }
  // pellizco en trackpad (ctrl + rueda)
  on(stage, 'wheel', (e) => {
    if (!e.ctrlKey || el.dataset.state !== 'ready') return;
    e.preventDefault();
    const z = clamp(S.zoom * Math.exp(-e.deltaY * 0.01), 1, 3);
    setZoom(Math.round(z * 20) / 20, { x: e.clientX, y: e.clientY });
  }, { passive: false });
  // pellizco táctil y arrastre para desplazar con zoom
  const pts = new Map();
  let pinch0 = null, pan = null;
  on(stage, 'pointerdown', (e) => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: S.zoom, c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
    } else if (S.zoom > 1 && !S.highlightMode && e.pointerType === 'mouse') {
      pan = { x: e.clientX, y: e.clientY, sl: stage.scrollLeft, st: stage.scrollTop };
      stage.setPointerCapture(e.pointerId);
      el.classList.add('is-panning');
    }
  });
  on(stage, 'pointermove', (e) => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch0 && pts.size === 2) {
      const [a, b] = [...pts.values()];
      const ratio = Math.hypot(a.x - b.x, a.y - b.y) / pinch0.d;
      zoomBox.style.transform = `scale(${clamp(pinch0.z * ratio, 1, 3)})`;
    } else if (pan) {
      stage.scrollLeft = pan.sl - (e.clientX - pan.x);
      stage.scrollTop = pan.st - (e.clientY - pan.y);
    }
  });
  const endPointer = (e) => {
    pts.delete(e.pointerId);
    if (pinch0 && pts.size < 2) {
      const m = /scale\(([\d.]+)\)/.exec(zoomBox.style.transform);
      const z = m ? +m[1] : S.zoom;
      const c = pinch0.c; pinch0 = null;
      S.zoom = S.zoom - 0.0001; // fuerza la actualización
      setZoom(Math.round(z * 20) / 20, c);
    }
    if (pan) { pan = null; el.classList.remove('is-panning'); }
  };
  on(stage, 'pointerup', endPointer);
  on(stage, 'pointercancel', endPointer);

  /* ---------------- modo lectura y pantalla completa ---------------- */
  function setFocus(v) {
    S.focus = v;
    el.classList.toggle('is-focus', v);
    toast(v ? 'Modo lectura · Esc para salir' : 'Modo lectura desactivado');
    setTimeout(relayout, 380);
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement);
    } catch { toast('Pantalla completa no disponible'); }
  }
  on(document, 'fullscreenchange', syncSegs);

  /* ---------------- marcadores ---------------- */
  function toggleBookmark() {
    if (!S.pdf) return;
    const added = store.toggleBookmark(S.cur);
    S.pages[S.cur].el.classList.toggle('bookmarked', added);
    q('[data-act="bookmark"]').setAttribute('aria-pressed', added);
    toast(added ? `Página ${S.cur + 1} marcada` : 'Marcador eliminado');
    if (panel.classList.contains('open')) drawPanel();
  }

  /* ---------------- resaltados ---------------- */
  function setHighlightMode(v) {
    S.highlightMode = v;
    el.classList.toggle('is-highlighting', v);
    syncPressed();
    if (v) toast('Selecciona texto para resaltarlo');
    else { hideSelMenu(); getSelection()?.removeAllRanges(); }
  }

  on(document, 'pointerup', () => {
    if (!S.highlightMode) return;
    setTimeout(captureSelection, 10);
  });

  function captureSelection() {
    const sel = getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    const startPg = range.startContainer.parentElement?.closest?.('.pg');
    if (!startPg || !el.contains(startPg)) return;
    const i = +startPg.dataset.page;
    const paper = startPg.querySelector('.pg-paper');
    const pr = paper.getBoundingClientRect();
    const raw = textRects(range).filter((r) => r.width > 1 && r.height > 1
      && r.left >= pr.left - 2 && r.right <= pr.right + 2 && r.top >= pr.top - 2 && r.bottom <= pr.bottom + 2);
    if (!raw.length) return;
    // une rectángulos de la misma línea
    const lines = [];
    for (const r of raw.sort((a, b) => a.top - b.top || a.left - b.left)) {
      const l = lines.find((x) => Math.abs(x.top - r.top) < r.height * 0.5);
      if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); l.top = Math.min(l.top, r.top); l.bottom = Math.max(l.bottom, r.bottom); }
      else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    const rects = lines.map((l) => [(l.left - pr.left) / pr.width, (l.top - pr.top) / pr.height, (l.right - l.left) / pr.width, (l.bottom - l.top) / pr.height].map((v) => +v.toFixed(5)));
    const text = sel.toString().replace(/\s+/g, ' ').trim().slice(0, 600);
    const h = { id: uid(), p: i, rects, color: S.color, text, ts: Date.now() };
    const list = store.highlights(); list.push(h); store.saveHighlights(list);
    sel.removeAllRanges();
    drawHighlights(i);
    showSelMenu(h.id);
    if (panel.classList.contains('open')) drawPanel();
  }

  // rectángulos solo de los nodos de texto seleccionados (no de los contenedores)
  function textRects(range) {
    const rootNode = range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentNode : range.commonAncestorContainer;
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
    const out = [];
    for (let n = walker.currentNode.nodeType === 3 ? walker.currentNode : walker.nextNode(); n; n = walker.nextNode()) {
      if (!range.intersectsNode(n) || !n.textContent.trim()) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      if (n === range.startContainer) r.setStart(n, range.startOffset);
      if (n === range.endContainer) r.setEnd(n, range.endOffset);
      out.push(...r.getClientRects());
    }
    return out;
  }

  // como en el visor de PDF.js: durante la selección, el final del contenido cubre la capa
  on(el, 'pointerdown', (e) => {
    if (!S.highlightMode) return;
    const tl = e.target.closest('.textLayer');
    if (tl) tl.classList.add('selecting');
  });
  on(document, 'pointerup', () => el.querySelectorAll('.textLayer.selecting').forEach((t) => t.classList.remove('selecting')));

  function drawHighlights(i) {
    const p = S.pages[i]; if (!p) return;
    const list = store.highlights().filter((h) => h.p === i);
    p.hl.innerHTML = list.map((h) => h.rects.map(([x, y, w, hh]) =>
      `<span class="hl-rect ${h.color}${h.id === S.activeHl ? ' active' : ''}" data-hl="${h.id}" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${hh * 100}%"></span>`).join('')).join('');
  }

  on(el, 'click', (e) => {
    const r = e.target.closest('.hl-rect');
    if (r && S.highlightMode) { e.stopPropagation(); showSelMenu(r.dataset.hl); }
  }, true);
  // la capa de texto tapa los resaltados: localizar el resaltado bajo el puntero
  on(el, 'pointerdown', (e) => {
    if (!S.highlightMode) return;
    const pg = e.target.closest('.pg'); if (!pg) return;
    const paper = pg.querySelector('.pg-paper').getBoundingClientRect();
    const x = (e.clientX - paper.left) / paper.width, y = (e.clientY - paper.top) / paper.height;
    const hit = store.highlights().find((h) => h.p === +pg.dataset.page && h.rects.some(([rx, ry, rw, rh]) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh));
    if (hit && getSelection().isCollapsed) setTimeout(() => { if (getSelection().isCollapsed) showSelMenu(hit.id); }, 220);
  });

  function showSelMenu(id) {
    const h = store.highlights().find((x) => x.id === id); if (!h) return;
    S.activeHl = id;
    drawHighlights(h.p);
    const spans = S.pages[h.p].hl.querySelectorAll(`[data-hl="${id}"]`);
    if (!spans.length) return;
    const rr = spans[0].getBoundingClientRect(), er = el.getBoundingClientRect();
    selMenu.querySelectorAll('.dot').forEach((d) => d.classList.toggle('on', d.dataset.color === h.color));
    selMenu.classList.add('open');
    const mw = selMenu.offsetWidth, mh = selMenu.offsetHeight;
    let x = rr.left + rr.width / 2 - mw / 2 - er.left, y = rr.top - mh - 10 - er.top;
    if (y < 60) y = rr.bottom + 10 - er.top;
    selMenu.style.left = `${clamp(x, 8, er.width - mw - 8)}px`;
    selMenu.style.top = `${y}px`;
  }
  function hideSelMenu() {
    if (!selMenu.classList.contains('open')) return;
    selMenu.classList.remove('open');
    const prevId = S.activeHl; S.activeHl = null;
    const h = store.highlights().find((x) => x.id === prevId);
    if (h) drawHighlights(h.p);
  }
  selMenu.querySelectorAll('.dot').forEach((d) => on(d, 'click', () => {
    S.color = d.dataset.color; prefs.set('hlcolor', S.color);
    const list = store.highlights(); const h = list.find((x) => x.id === S.activeHl);
    if (h) { h.color = S.color; store.saveHighlights(list); drawHighlights(h.p); showSelMenu(h.id); }
    if (panel.classList.contains('open')) drawPanel();
  }));
  function deleteHighlight(id) {
    const list = store.highlights(); const h = list.find((x) => x.id === id); if (!h) return;
    store.saveHighlights(list.filter((x) => x.id !== id));
    store.saveNotes(store.notes().filter((n) => n.hlId !== id));
    S.activeHl = null; selMenu.classList.remove('open');
    drawHighlights(h.p);
    if (panel.classList.contains('open')) drawPanel();
    toast('Resaltado eliminado');
  }

  /* ---------------- notas ---------------- */
  let editing = null;
  function openNoteEditor({ hlId = null, noteId = null, page = S.cur } = {}) {
    const notes = store.notes();
    const existing = noteId ? notes.find((n) => n.id === noteId) : hlId ? notes.find((n) => n.hlId === hlId) : null;
    const h = hlId ? store.highlights().find((x) => x.id === hlId) : null;
    editing = { id: existing?.id || null, hlId: existing?.hlId || hlId, p: existing?.p ?? h?.p ?? page };
    noteModal.querySelector('.r-note-page').textContent = `página ${editing.p + 1}`;
    const quote = noteModal.querySelector('.r-note-quote');
    const qt = existing?.quote || h?.text;
    quote.hidden = !qt; quote.textContent = qt || '';
    const ta = noteModal.querySelector('textarea');
    ta.value = existing?.text || '';
    selMenu.classList.remove('open');
    noteModal.classList.add('open');
    setTimeout(() => ta.focus(), 50);
  }
  function closeNote() { noteModal.classList.remove('open'); editing = null; }
  function saveNote() {
    const text = noteModal.querySelector('textarea').value.trim();
    let notes = store.notes();
    if (!text) { if (editing?.id) notes = notes.filter((n) => n.id !== editing.id); }
    else if (editing?.id) { const n = notes.find((x) => x.id === editing.id); n.text = text; n.ts = Date.now(); }
    else {
      const h = editing.hlId ? store.highlights().find((x) => x.id === editing.hlId) : null;
      notes.push({ id: uid(), p: editing.p, hlId: editing.hlId, quote: h?.text || null, text, ts: Date.now() });
    }
    store.saveNotes(notes);
    closeNote();
    toast('Nota guardada');
    if (panel.classList.contains('open')) drawPanel();
  }
  on(noteModal, 'click', (e) => { if (e.target === noteModal) closeNote(); });

  /* ---------------- panel ---------------- */
  function drawPanel() {
    const tab = prefs.get('paneltab', 'bookmarks');
    panel.querySelectorAll('[data-group="tab"] button').forEach((b) => b.classList.toggle('on', b.dataset.v === tab));
    const body = q('#r-panel-body');
    const pg = (p) => `<span class="li-page">Pág. ${p + 1}</span>`;
    let html = '';
    if (tab === 'bookmarks') {
      const list = store.bookmarks();
      html = list.length ? `<ul class="list">${list.map((p) => `
        <li><button class="li" data-go="${p}">${icon('marcador', 'li-ico')}<span class="li-text">Página ${p + 1}</span></button>
        <button class="r-btn li-del" data-delbm="${p}" aria-label="Quitar marcador">${icon('papelera')}</button></li>`).join('')}</ul>`
        : emptyMsg('marcador', 'Sin marcadores', 'Pulsa el marcador de la barra para guardar la página actual.');
    } else if (tab === 'highlights') {
      const list = store.highlights().sort((a, b) => a.p - b.p || a.ts - b.ts);
      html = list.length ? `<ul class="list">${list.map((h) => `
        <li><button class="li" data-go="${h.p}"><span class="li-swatch ${h.color}"></span><span class="li-text">${esc(h.text || 'Resaltado')}</span>${pg(h.p)}</button>
        <button class="r-btn li-del" data-delhl="${h.id}" aria-label="Borrar resaltado">${icon('papelera')}</button></li>`).join('')}</ul>`
        : emptyMsg('rotulador', 'Sin resaltados', 'Activa el rotulador y selecciona texto en la página.');
    } else {
      const list = store.notes().sort((a, b) => a.p - b.p || a.ts - b.ts);
      html = `<button class="btn wide" data-newnote>${icon('nota')} Nueva nota en la página ${S.cur + 1}</button>` + (list.length ? `<ul class="list">${list.map((n) => `
        <li><button class="li note" data-editnote="${n.id}">
          ${n.quote ? `<span class="li-quote">${esc(n.quote)}</span>` : ''}
          <span class="li-text">${esc(n.text)}</span>${pg(n.p)}</button>
        <button class="r-btn li-del" data-delnote="${n.id}" aria-label="Borrar nota">${icon('papelera')}</button></li>`).join('')}</ul>`
        : emptyMsg('nota', 'Sin notas', 'Escribe notas de una página o añádelas a un resaltado.'));
    }
    body.innerHTML = html;
  }
  const emptyMsg = (ic, t, s) => `<div class="empty-list">${icon(ic)}<strong>${t}</strong><span>${s}</span></div>`;
  on(q('#r-panel-body'), 'click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.go != null) { goTo(+t.dataset.go); if (innerWidth < 760) toggleSheet(panel, false); }
    else if (t.dataset.delbm != null) { store.toggleBookmark(+t.dataset.delbm); S.pages[+t.dataset.delbm]?.el.classList.remove('bookmarked'); setCurrent(S.cur); drawPanel(); }
    else if (t.dataset.delhl) deleteHighlight(t.dataset.delhl);
    else if (t.dataset.delnote) { store.saveNotes(store.notes().filter((n) => n.id !== t.dataset.delnote)); drawPanel(); }
    else if (t.dataset.editnote) { const n = store.notes().find((x) => x.id === t.dataset.editnote); if (n) { goTo(n.p); openNoteEditor({ noteId: n.id }); } }
    else if (t.hasAttribute('data-newnote')) openNoteEditor({ page: S.cur });
  });

  /* ---------------- búsqueda ---------------- */
  const sInput = searchSheet.querySelector('input'), sStatus = q('.r-search-status'), sBody = q('#r-search-body');
  let searchT, searchRun = 0;
  on(sInput, 'input', () => { clearTimeout(searchT); searchT = setTimeout(runSearch, 220); });
  on(sInput, 'keydown', (e) => { if (e.key === 'Enter') { const first = sBody.querySelector('[data-go]'); first?.click(); } });
  async function runSearch() {
    const raw = sInput.value.trim();
    const run = ++searchRun;
    S.query = raw.length >= 2 ? normChars(raw) : '';
    S.pages.forEach((_, i) => markHits(i));
    if (!S.query) { sStatus.textContent = ''; sBody.innerHTML = ''; return; }
    const results = [];
    for (let i = 0; i < S.n; i++) {
      if (run !== searchRun || S.destroyed) return;
      if (i % 8 === 0) sStatus.textContent = `Buscando… ${i + 1} de ${S.n}`;
      const tc = await getText(i);
      const text = tc.items.map((it) => it.str + (it.hasEOL ? ' ' : '')).join('');
      const nt = normChars(text);
      let from = 0, k, hits = 0;
      while ((k = nt.indexOf(S.query, from)) >= 0 && hits < 50) {
        hits++;
        if (hits <= 3) {
          const a = Math.max(0, k - 38), b = Math.min(text.length, k + S.query.length + 38);
          results.push({ p: i, html: `${a > 0 ? '…' : ''}${esc(text.slice(a, k))}<mark>${esc(text.slice(k, k + S.query.length))}</mark>${esc(text.slice(k + S.query.length, b))}${b < text.length ? '…' : ''}` });
        }
        from = k + S.query.length;
      }
    }
    if (run !== searchRun) return;
    const pagesWith = new Set(results.map((r) => r.p)).size;
    sStatus.textContent = results.length ? `${pagesWith} ${pagesWith === 1 ? 'página' : 'páginas'} con coincidencias` : 'Sin resultados';
    sBody.innerHTML = `<ul class="list">${results.map((r) => `<li><button class="li result" data-go="${r.p}"><span class="li-text">${r.html}</span><span class="li-page">Pág. ${r.p + 1}</span></button></li>`).join('')}</ul>`;
  }
  on(sBody, 'click', (e) => {
    const t = e.target.closest('[data-go]'); if (!t) return;
    goTo(+t.dataset.go);
    if (innerWidth < 760) toggleSheet(searchSheet, false);
  });
  function markHits(i) {
    const p = S.pages[i]; if (!p?.textDone) return;
    p.text.querySelectorAll('span[role="presentation"], span:not(.markedContent)').forEach((s) => {
      const hit = S.query && s.childElementCount === 0 && normChars(s.textContent).includes(S.query);
      s.classList.toggle('hit', !!hit);
    });
  }

  /* ---------------- cierre ---------------- */
  function destroy() {
    S.destroyed = true;
    off.forEach((f) => f());
    clearTimeout(relayoutT);
    try { S.pf?.destroy(); } catch { /* nada */ }
    S.pages.forEach((p) => p.task?.cancel?.());
    S.pdf?.destroy?.();
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }

  syncSegs();
  return { destroy };
}
