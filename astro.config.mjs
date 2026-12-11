import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';

/**
 * Observa rutas de imagen escritas en Obsidian y las convierte en rutas
 * válidas del sitio:
 *
 *   public/imagenes/nave.png  ->  /imagenes/nave.png
 *   imagenes/nave.png         ->  /imagenes/nave.png
 *   ../imagenes/nave.png      ->  /imagenes/nave.png
 *
 * Las rutas externas (http, data:, #) se dejan intactas.
 */
function rutasImagenesObsidian(base = '/') {
  const externa = /^(https?:|data:|mailto:|#)/i;
  const prefijo = base.replace(/\/$/, '');

  const normalizar = (url) => {
    if (externa.test(url)) return url;
    let u = url.split(/[?#]/)[0];
    while (u.startsWith('./')) u = u.slice(2);
    while (u.startsWith('../')) u = u.slice(3);
    if (u.startsWith('public/')) u = u.slice('public/'.length);
    if (!u.startsWith('/')) u = '/' + u;
    if (prefijo && !u.startsWith(prefijo + '/')) u = prefijo + u;
    return u;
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
