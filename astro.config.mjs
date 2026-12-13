import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Observa rutas de imagen escritas en Obsidian y las convierte en rutas
 * válidas del sitio:
 *
 *   public/imagenes/nave.png  ->  /imagenes/nave.png
 *   imagenes/nave.png         ->  /imagenes/nave.png
 *   ../imagenes/nave.png      ->  /imagenes/nave.png
 *   nave.png                  ->  /imagenes/nave.png   (si vive en public/imagenes)
 *
 * La última regla es la importante: cuando pegas una imagen en Obsidian,
 * esta la enlaza solo con el nombre del archivo. Si el archivo existe en
 * public/imagenes/, se apunta ahí; si no, se deja como está.
 *
 * Las rutas externas (http, data:, #) se dejan intactas.
 */
function rutasImagenesObsidian(base = '/') {
  const externa = /^(https?:|data:|mailto:|#)/i;
  const prefijo = base.replace(/\/$/, '');
  const publico = path.join(process.cwd(), 'public');

  const normalizar = (url) => {
    if (externa.test(url)) return url;
    let u = url.split(/[?#]/)[0];
    // Obsidian codifica los espacios de los nombres de archivo (%20).
    try {
      u = decodeURIComponent(u);
    } catch {
      /* nombre raro: se queda como está */
    }
    while (u.startsWith('./')) u = u.slice(2);
    while (u.startsWith('../')) u = u.slice(3);
    if (u.startsWith('public/')) u = u.slice('public/'.length);
    if (!u.startsWith('/')) u = '/' + u;

    // ¿el archivo está realmente en public/? Si no, probamos en public/imagenes/.
    const enPublico = path.join(publico, u.slice(1));
    const enImagenes = path.join(publico, 'imagenes', path.basename(u));
    if (!fs.existsSync(enPublico) && fs.existsSync(enImagenes)) {
      u = '/imagenes/' + path.basename(u);
    }

    if (prefijo && !u.startsWith(prefijo + '/')) u = prefijo + u;
    return encodeURI(u);
  };

  const caminar = (node) => {
    if (node && node.type === 'image' && typeof node.url === 'string') {
      node.url = normalizar(node.url);
    }
    if (node && Array.isArray(node.children)) {
      node.children.forEach(caminar);
    }
  };

  return (tree) => caminar(tree);
}

export default defineConfig({
  // URL final del blog en GitHub Pages.
  site: 'https://brunik23.github.io',
  base: '/eve-blog',
  markdown: {
    processor: unified({
      remarkPlugins: [[rutasImagenesObsidian, '/eve-blog']],
    }),
  },
});
