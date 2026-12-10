// TELECOhub · navegación en tres niveles
//   #/                 Biblioteca (materias)
//   #/m/<id>           Materia (temas)
//   #/m/<id>/<n>       Tema (lector)
import { BIBLIOTECA } from '../../data/biblioteca.js';
import { icon } from './icons.js';
import { prefs } from './store.js';

const $main = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const plural = (u, n) => `${n} ${u.toLowerCase()}${n === 1 ? '' : 's'}`;

/* ---------- tema claro / oscuro (global) ---------- */
export function applyTheme(mode = prefs.get('theme', 'auto')) {
  const dark = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#000000' : '#f5f5f7');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
applyTheme();

/* ---------- vistas ---------- */
function viewLibrary() {
  document.title = 'TELECOhub';
  const total = BIBLIOTECA.length;
  $main.innerHTML = `
  <section class="page library">
    <header class="hero">
      <h1 class="large-title">TELECOhub</h1>
      <p class="subtitle">Tu biblioteca de estudio</p>
      <label class="search">
        ${icon('buscar')}
        <input type="search" id="q" placeholder="Buscar materias" autocomplete="off" spellcheck="false" aria-label="Buscar materias">
      </label>
    </header>
    <div class="shelf" id="shelf"></div>
    <p class="empty-search" id="noresults" hidden>Ninguna materia coincide con la búsqueda.</p>
    <footer class="foot">Proyecto de estudio personal, no oficial · ${total} materias</footer>
  </section>`;

  const shelf = document.getElementById('shelf');
  const draw = (q = '') => {
    const nq = norm(q.trim());
    const list = BIBLIOTECA.filter((m) => !nq || norm(`${m.nombre} ${m.nombreCompleto || ''} ${m.sigla}`).includes(nq));
    shelf.innerHTML = list.map((m, i) => {
      const n = m.temas.length;
      const listos = m.temas.filter((t) => t.pdf).length;
      return `
      <a class="card" href="#/m/${m.id}" style="--tint:${m.color};--i:${i}">
        <span class="card-icon">${icon(m.icono)}</span>
        <span class="card-sigla">${esc(m.sigla)}</span>
        <span class="card-title">${esc(m.nombre)}</span>
        <span class="card-meta">${plural(m.unidad, n)}${listos ? ` · ${listos} con PDF` : ''}</span>
      </a>`;
    }).join('');
    document.getElementById('noresults').hidden = list.length > 0;
  };
  draw();
  const q = document.getElementById('q');
  q.addEventListener('input', () => draw(q.value));
}

function viewSubject(m) {
  document.title = `${m.nombre} · TELECOhub`;
  const n = m.temas.length;
  $main.innerHTML = `
  <section class="page subject" style="--tint:${m.color}">
    <nav class="navbar" id="navbar">
      <a class="back" href="#/">${icon('atras')}<span>Biblioteca</span></a>
      <span class="navbar-title">${esc(m.nombre)}</span>
      <span class="navbar-spacer"></span>
    </nav>
    <header class="subject-head">
      <span class="card-icon big">${icon(m.icono)}</span>
      <div>
        <p class="eyebrow">${esc(m.sigla)} · ${plural(m.unidad, n)}</p>
        <h1 class="large-title">${esc(m.nombreCompleto || m.nombre)}</h1>
      </div>
    </header>
    <ol class="topics">
      ${m.temas.map((t, i) => `
      <li>
        <a class="topic" href="#/m/${m.id}/${i + 1}" style="--i:${i}">
          <span class="topic-num">${i + 1}</span>
          <span class="topic-body">
            <span class="topic-unit">${esc(m.unidad)} ${i + 1}</span>
            <span class="topic-title">${esc(t.titulo)}</span>
            ${t.resumen ? `<span class="topic-sum">${esc(t.resumen)}</span>` : ''}
          </span>
          <span class="status ${t.pdf ? 'ok' : 'pending'}">${t.pdf ? 'PDF' : 'Pendiente'}</span>
          ${icon('adelante', 'chev')}
        </a>
      </li>`).join('')}
    </ol>
  </section>`;

  // título compacto en la barra al desplazarse (como los títulos grandes de iOS)
  const bar = document.getElementById('navbar');
  const head = $main.querySelector('.large-title');
  const io = new IntersectionObserver(([e]) => bar.classList.toggle('compact', !e.isIntersecting), { rootMargin: '-52px 0px 0px 0px' });
  io.observe(head);
  cleanup = () => io.disconnect();
}

let reader = null;
async function viewReader(m, idx) {
  const t = m.temas[idx];
  document.title = `${t.titulo} · ${m.nombre}`;
  const { openReader } = await import('./reader.js');
  reader = openReader($main, { materia: m, tema: t, index: idx });
  cleanup = () => { reader?.destroy(); reader = null; };
}

/* ---------- router ---------- */
let cleanup = null;
let lastDepth = 0;
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  let depth = 0, render;
  if (parts[0] === 'm' && parts[1]) {
    const m = BIBLIOTECA.find((x) => x.id === parts[1]);
    if (m && parts[2]) {
      const idx = parseInt(parts[2], 10) - 1;
      if (m.temas[idx]) { depth = 2; render = () => viewReader(m, idx); }
    } else if (m) { depth = 1; render = () => viewSubject(m); }
  }
  if (!render) { depth = 0; render = viewLibrary; if (parts.length) history.replaceState(null, '', '#/'); }

  const dir = depth >= lastDepth ? 'forward' : 'back';
  lastDepth = depth;
  document.documentElement.dataset.dir = dir;
  document.body.classList.toggle('in-reader', depth === 2);

  const swap = () => {
    cleanup?.(); cleanup = null;
    render();
    if (depth < 2) window.scrollTo(0, 0);
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce) document.startViewTransition(swap);
  else swap();
}

addEventListener('hashchange', route);
route();
