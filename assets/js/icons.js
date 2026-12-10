// Iconos de línea (24×24, trazo 1.7) al estilo SF Symbols.
const P = {
  // materias
  senal: '<path d="M3 13h18"/><path d="M5 13V9"/><path d="M9 13V5"/><path d="M13 13v5"/><path d="M17 13V8"/><circle cx="5" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="5" r="1.3" fill="currentColor"/><circle cx="13" cy="18" r="1.3" fill="currentColor"/><circle cx="17" cy="8" r="1.3" fill="currentColor"/>',
  onda: '<path d="M12 13v8"/><path d="M9 21h6"/><circle cx="12" cy="11" r="1.6"/><path d="M8.5 7.5a5 5 0 0 0 0 7"/><path d="M15.5 7.5a5 5 0 0 1 0 7"/><path d="M5.6 4.6a9 9 0 0 0 0 12.8"/><path d="M18.4 4.6a9 9 0 0 1 0 12.8"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2.2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"/>',
  matriz: '<path d="M6 4H4v16h2"/><path d="M18 4h2v16h-2"/><circle cx="9" cy="8.5" r="1" fill="currentColor"/><circle cx="15" cy="8.5" r="1" fill="currentColor"/><circle cx="9" cy="15.5" r="1" fill="currentColor"/><circle cx="15" cy="15.5" r="1" fill="currentColor"/>',
  integral: '<path d="M15.5 3.5c-1.9-.7-3.4.3-3.7 2.6L10.2 18c-.3 2.3-1.8 3.3-3.7 2.6"/><path d="M8 12h7.5"/>',
  transistor: '<path d="M3 12h6"/><path d="M9 6.5v11"/><path d="M9 9.5l7-4.5V2.5"/><path d="M9 14.5l7 4.5v2.5"/><path d="M13.4 18.3l2.6.7-.9-2.5"/>',
  libro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20"/>',
  // interfaz
  buscar: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>',
  adelante: '<path d="M9 5l7 7-7 7"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  marcador: '<path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4.2L6 21V4.5a1 1 0 0 1 1-1z"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.1" fill="currentColor"/><circle cx="4.5" cy="12" r="1.1" fill="currentColor"/><circle cx="4.5" cy="18" r="1.1" fill="currentColor"/>',
  aa: '<path d="M3 18 8 6l5 12"/><path d="M4.8 14h6.4"/><path d="M15.5 12.2a3 3 0 1 1 0 5.6"/><path d="M21 11.5V18"/><circle cx="17.6" cy="15" r="3"/>',
  rotulador: '<path d="M14.5 4.5l5 5-9 9H5.5v-5z"/><path d="M12.5 6.5l5 5"/><path d="M4 21h8"/>',
  nota: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/><path d="M8.5 9h7M8.5 12.5h4"/>',
  completa: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  salircompleta: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  enfoque: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
  unapagina: '<rect x="7" y="3.5" width="10" height="17" rx="1.6"/>',
  dospaginas: '<rect x="2.5" y="4" width="9" height="16" rx="1.4"/><rect x="12.5" y="4" width="9" height="16" rx="1.4"/>',
  menos: '<path d="M6 12h12"/>',
  mas: '<path d="M6 12h12M12 6v12"/>',
  papelera: '<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l1 13h9l1-13"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
};

export function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.libro}</svg>`;
}
