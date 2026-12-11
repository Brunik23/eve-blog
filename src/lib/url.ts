/**
 * Construye URLs respetando el `base` de Astro.config (necesario cuando el
 * sitio vive en una subruta, p. ej. https://usuario.github.io/eve-blog/).
 *
 *   ruta('/diario/') -> '/eve-blog/diario/'   (con base)
 *   ruta('/diario/') -> '/diario/'            (sin base)
 */
const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL.slice(0, -1)
  : import.meta.env.BASE_URL;

export function ruta(p: string): string {
  if (/^(https?:|mailto:|#)/.test(p)) return p;
  return `${base}${p.startsWith('/') ? p : '/' + p}`;
}
