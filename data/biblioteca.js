/* ============================================================================
   TELECOhub · Biblioteca
   ----------------------------------------------------------------------------
   Este es el ÚNICO archivo que hay que tocar para añadir material.

   Para incorporar el PDF de un tema:
     1. Copia el archivo en  pdfs/<id-de-la-materia>/   (p. ej. pdfs/sisd/tema-4.pdf)
     2. En el tema correspondiente, cambia   pdf: null
        por la ruta:                         pdf: 'pdfs/sisd/tema-4.pdf'
     3. (Opcional) pon un nombre visible en  documento: 'Apuntes del tema 4'

   Con pdf: null el tema aparece como «Pendiente» y el lector muestra la
   pantalla de espera. No hay que modificar nada más.

   Las materias, sus temas o bloques y los resúmenes vienen del TELECOhub
   original (index.html). Para añadir una materia nueva, copia uno de los
   objetos y cambia el id, la sigla, el nombre y los temas.
   Iconos disponibles: senal, onda, chip, matriz, integral, transistor, libro.
   ========================================================================== */

export const BIBLIOTECA = [
  {
    id: 'calc',
    sigla: 'CAL',
    nombre: 'Cálculo',
    icono: 'integral',
    color: '#9a6700',
    unidad: 'Bloque',
    temas: [
      { titulo: 'Trigonometría y números complejos',
        resumen: 'Tema 1: razones, identidades, funciones inversas e hiperbólicas, fasores y suma de ondas. Tema 2: forma binómica y polar, Euler, raíces n-ésimas y polinomios.',
        documento: null, pdf: null },
      { titulo: 'Límites y cálculo diferencial',
        resumen: 'Tema 3: límites, L’Hôpital, Bolzano, Weierstrass y asíntotas. Tema 4: derivadas, valor medio, extremos, Taylor, optimización y método de Newton.',
        documento: null, pdf: null },
      { titulo: 'Cálculo integral y ecuaciones diferenciales',
        resumen: 'Tema 5: Riemann, teorema fundamental, primitivas, áreas y volúmenes de revolución. Tema 6: separables, lineales de primer orden y de orden superior.',
        documento: null, pdf: null },
    ],
  },
  {
    id: 'alg',
    sigla: 'ALG',
    nombre: 'Álgebra',
    icono: 'matriz',
    color: '#0e7490',
    unidad: 'Bloque',
    temas: [
      { titulo: 'Matrices y sistemas lineales',
        resumen: 'Tema 1: cuerpos (ℚ, ℝ, ℂ, ℤ₂), polinomios y números complejos. Tema 2: operaciones con matrices, Gauss-Jordan, rango, teorema de Rouché y determinantes.',
        documento: null, pdf: null },
      { titulo: 'Espacios vectoriales y aplicaciones lineales',
        resumen: 'Tema 3: subespacios, bases, dimensión, cambios de base, Grassmann y Zassenhaus. Tema 4: matriz de una aplicación lineal, núcleo e imagen, semejanza e isomorfismos.',
        documento: null, pdf: null },
      { titulo: 'Diagonalización',
        resumen: 'Tema 5: valores y vectores propios, polinomio característico y criterios de diagonalización. Tema 6: potencias y procesos de Markov, sistemas de EDO y teorema espectral.',
        documento: null, pdf: null },
    ],
  },
  {
    id: 'riog',
    sigla: 'RiOG',
    nombre: 'Radiación y Ondas Guiadas',
    icono: 'onda',
    color: '#c8102e',
    unidad: 'Bloque',
    temas: [
      { titulo: 'Radiación',
        resumen: 'Maxwell y fasores, medios materiales, onda plana y pérdidas, Poynting, polarización, reflexión y fibra óptica.',
        documento: 'Formulario: radiación', pdf: 'pdfs/riog/radiacion-formulario.pdf' },
      { titulo: 'Líneas de transmisión',
        resumen: 'Telegrafista, coeficiente de reflexión, ROE, impedancia de entrada, stubs, λ/4 y geometrías.',
        documento: 'Formulario: líneas de transmisión', pdf: 'pdfs/riog/lineas-de-transmision-formulario.pdf' },
      { titulo: 'Guías de onda y carta de Smith',
        resumen: 'Modos TE y TM en guías rectangulares y circulares, corte, dispersión y la carta de Smith.',
        documento: 'Formulario: guías de onda y carta de Smith', pdf: 'pdfs/riog/guias-y-carta-de-smith-formulario.pdf' },
    ],
  },
  {
    id: 'cice',
    sigla: 'CiCE',
    nombre: 'Componentes y Circuitos Electrónicos',
    icono: 'transistor',
    color: '#0e8a50',
    unidad: 'Tema',
    temas: [
      { titulo: 'Física de semiconductores',
        resumen: 'Bandas, electrones y huecos, dopado, Fermi-Dirac, deriva y difusión.',
        documento: null, pdf: null },
      { titulo: 'Unión PN y diodos',
        resumen: 'Potencial de contacto, ecuación del diodo, capacidades y circuitos con diodos.',
        documento: null, pdf: null },
      { titulo: 'Transistor bipolar',
        resumen: 'Efecto transistor, curvas, regiones, polarización, amplificador e inversor.',
        documento: null, pdf: null },
      { titulo: 'Transistor MOS',
        resumen: 'Estructura MOS, tensión umbral, inversores y puertas CMOS, conmutación y memorias.',
        documento: null, pdf: null },
      { titulo: 'Dispositivos fotónicos',
        resumen: 'LED, fotodiodos, células solares, optoacopladores, láser y fibra óptica.',
        documento: null, pdf: null },
    ],
  },
  {
    id: 'sisd',
    sigla: 'SiSD',
    nombre: 'Señales y Sistemas Discretos',
    icono: 'senal',
    color: '#0b6bc4',
    unidad: 'Tema',
    temas: [
      { titulo: 'Señales y sistemas discretos',
        resumen: 'Transformaciones, señales básicas, energía y potencia, propiedades, convolución y ecuaciones en diferencias.',
        documento: null, pdf: null },
      { titulo: 'Respuesta frecuencial',
        resumen: 'DTFT y DFT, convolución circular, diezmado e interpolación, correlación y espectro.',
        documento: null, pdf: null },
      { titulo: 'Muestreo y reconstrucción',
        resumen: 'Conversión A/D, aliasing, cambio de frecuencia de muestreo, interpolación sinc y retenedor.',
        documento: null, pdf: null },
      { titulo: 'La transformada Z',
        resumen: 'ROC, inversa por fracciones simples, EDF, estabilidad y respuesta frecuencial desde polos y ceros.',
        documento: null, pdf: null },
      { titulo: 'Análisis de sistemas',
        resumen: 'Fase mínima y pasa-todo, FIR de fase lineal, plantillas, FIR frente a IIR y enventanado.',
        documento: null, pdf: null },
    ],
  },
  {
    id: 'sdh',
    sigla: 'SDiHDL',
    nombre: 'Sistemas Digitales y HDL',
    nombreCompleto: 'Sistemas Digitales y HDL (Lenguajes de Descripción del Hardware)',
    icono: 'chip',
    color: '#6d28d9',
    unidad: 'Bloque',
    temas: [
      { titulo: 'Circuitos combinacionales',
        resumen: 'Tema 1: sistemas digitales, descripción de sistemas, transistores MOS, puertas CMOS y ROM. Tema 2: álgebra de Boole, NAND, NOR, XOR y tri-state. Tema 3: síntesis, tiempos de respuesta, multiplexores, LUTs y decodificadores. Tema 4: introducción a SystemVerilog.',
        documento: null, pdf: null },
      { titulo: 'Circuitos secuenciales',
        resumen: 'Latches y flip-flops, registros y contadores, máquinas de Moore y Mealy, temporización y HDL.',
        documento: null, pdf: null },
      { titulo: 'Arquitectura UP-UC y diseño de un procesador',
        resumen: 'Unidad de proceso y de control, juego de instrucciones y diseño de un procesador sencillo.',
        documento: null, pdf: null },
    ],
  },
];
