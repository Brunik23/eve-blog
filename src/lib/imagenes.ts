/**
 * Conversión de rutas de imagen del frontmatter a URLs válidas del sitio.
 *
 * En los campos `imagen:` (misiones, naves) puedes escribir cualquiera de
 * estas formas y el blog la entiende:
 *
 *   foto.png              -> /eve-blog/imagenes/foto.png
 *   imagenes/foto.png     -> /eve-blog/imagenes/foto.png
 *   public/imagenes/...   -> /eve-blog/imagenes/...
 *   https://...           -> tal cual
 *
 * Solo se usa al construir el sitio (no hay JS en el navegador).
 */
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC = path.join(process.cwd(), 'public');

export function urlImagen(p: string): string {
  if (!p) return '';
  if (/^(https?:|data:)/i.test(p)) return p;

  let u = String(p).trim().split(/[?#]/)[0];
  // Nombres con espacios (Obsidian los escribe como %20).
  try {
    u = decodeURIComponent(u);
  } catch {
    /* se queda como está */
  }
  while (u.startsWith('./')) u = u.slice(2);
  while (u.startsWith('../')) u = u.slice(3);
  if (u.startsWith('public/')) u = u.slice('public/'.length);
  if (!u.startsWith('/')) u = '/' + u;

  const enPublico = path.join(PUBLIC, u.slice(1));
  const enImagenes = path.join(PUBLIC, 'imagenes', path.basename(u));
  if (!fs.existsSync(enPublico) && fs.existsSync(enImagenes)) {
    u = '/imagenes/' + path.basename(u);
  }

  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL.slice(0, -1)
    : import.meta.env.BASE_URL;
  return encodeURI(`${base}${u}`);
}
