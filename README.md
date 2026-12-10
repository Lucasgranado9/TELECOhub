# TELECOhub

Tu biblioteca de estudio: **Materias → Temas → Lector PDF**, con un diseño inspirado en Apple Books.

Es una web estática: funciona tal cual en GitHub Pages y no necesita compilar nada.

## Cómo añadir el PDF de un tema

1. Copia el PDF en la carpeta de su materia, dentro de `pdfs/`:

   ```
   pdfs/sisd/tema-4.pdf
   ```

2. Abre `data/biblioteca.js`, busca el tema y cambia `pdf: null` por la ruta:

   ```js
   { titulo: 'La transformada Z',
     resumen: '…',
     documento: 'Apuntes del tema 4',   // opcional: nombre que se ve en el lector
     pdf: 'pdfs/sisd/tema-4.pdf' },
   ```

3. Sube los cambios. El tema pasa de «Pendiente» a «PDF» y se abre en el lector.

No hay que tocar nada más: ni páginas ni componentes.

Carpetas de cada materia: `calc`, `alg`, `riog`, `cice`, `sisd` y `sdh`.

## Estructura

```
index.html              punto de entrada (una sola página)
data/biblioteca.js      materias, temas y rutas de los PDF  ← lo único que se edita
pdfs/<materia>/         aquí van los PDF
assets/css/app.css      estilos (claro y oscuro)
assets/js/app.js        navegación en tres niveles (#/, #/m/<id>, #/m/<id>/<n>)
assets/js/reader.js     lector: PDF.js + paso de página
assets/js/store.js      progreso, marcadores, resaltados y notas (localStorage)
assets/js/icons.js      iconos de línea
vendor/                 PDF.js 4.10 y StPageFlip 2.0.7, incluidos en el repositorio
```

## El lector

- Página individual o doble página, con animación de paso de página. En móvil, una página.
- Flechas del teclado (← →, Re Pág, Av Pág, Inicio, Fin), gestos táctiles y clic en los bordes.
- Zoom: botones, teclas + y −, pellizco en el trackpad o en la pantalla.
- Pantalla completa, donde el navegador la permite; iPhone no la permite.
- Indicador de página, barra de progreso y deslizador para saltar de página.
- Modo claro, oscuro o automático. Modo lectura sin distracciones; se sale con Esc.
- Búsqueda de texto dentro del PDF (Ctrl/⌘+F).
- Marcadores, resaltados en cuatro colores y notas personales.
- Guardado automático de la última página leída.

Los marcadores, resaltados, notas y el progreso se guardan en el navegador de quien lee (`localStorage`). No se envían a ningún sitio.

## Probarlo en local

Usa módulos JavaScript, así que hay que servirlo, no abrir el archivo con doble clic:

```
python3 -m http.server 8000
```

y abre http://localhost:8000.
