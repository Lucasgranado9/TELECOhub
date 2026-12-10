// Persistencia local (localStorage) del progreso, marcadores, resaltados,
// notas y preferencias. Todo queda en el navegador de quien lee.
const NS = 'telecohub:';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(NS + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(NS + key, JSON.stringify(value)); } catch { /* modo privado o lleno */ }
}

export const prefs = {
  get: (k, d) => read('pref:' + k, d),
  set: (k, v) => write('pref:' + k, v),
};

// Datos de lectura de un documento. La clave es materia/índice de tema
// más la ruta del PDF: si cambias el archivo, empieza limpio.
export function docStore(docKey) {
  const k = (name) => `doc:${docKey}:${name}`;
  return {
    lastPage: () => read(k('page'), 0),
    setLastPage: (p) => write(k('page'), p),

    bookmarks: () => read(k('bookmarks'), []),
    toggleBookmark(p) {
      const list = this.bookmarks();
      const i = list.indexOf(p);
      if (i >= 0) list.splice(i, 1); else list.push(p);
      list.sort((a, b) => a - b);
      write(k('bookmarks'), list);
      return i < 0;
    },

    highlights: () => read(k('highlights'), []),
    saveHighlights: (list) => write(k('highlights'), list),

    notes: () => read(k('notes'), []),
    saveNotes: (list) => write(k('notes'), list),
  };
}

export const uid = () => Math.random().toString(36).slice(2, 10);
