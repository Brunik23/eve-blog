/** Configuración del blog: cambia estos valores por los de tu personaje. */
export const sitio = {
  titulo: 'ARCHIVO PERSONAL',
  subtitulo: 'Oficina del agente — EVE Online',
  personaje: 'Tu Personaje',
  corporacion: 'Tu Corporación',
  /**
   * Primer día del personaje en New Eden (YYYY-MM-DD). Cada fecha posterior
   * se numera a partir de aquí: «DÍA 324 EN NEW EDEN».
   * Con este valor, el 12/12/2026 es el día 324.
   */
  inicio: '2026-01-23',
  /** Frase que aparece en la cabecera tipo "documento clasificado". */
  aviso:
    'DOCUMENTO CLASIFICADO — Distribución restringida. Acceso concedido por interpuesta persona.',
};

/** Navegación principal del blog. */
export const navegacion = [
  { href: '/', etiqueta: 'Oficina' },
  { href: '/diario/', etiqueta: 'Diario' },
  { href: '/misiones/', etiqueta: 'Misiones' },
  { href: '/libro-mayor/', etiqueta: 'Libro Mayor' },
  { href: '/hangar/', etiqueta: 'Hangar' },
  { href: '/muertes/', etiqueta: 'Muertes' },
];
