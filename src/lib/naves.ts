import { getCollection } from 'astro:content';

/**
 * Devuelve una función que, dado el nombre de una nave (como aparece en el
 * frontmatter `naves:` de diario y misiones), devuelve el id de su archivo
 * en 3_Hangar, o `null` si esa nave todavía no tiene ficha.
 *
 * Se comparan tanto el `nombre:` de la ficha como el propio id, en
 * minúsculas y sin espacios de sobra, para que «Tristan», «tristan » o
 * « Tristan » apunten al mismo sitio.
 *
 * Uso en una página:
 *   const enlace = await enlaceNave();
 *   {naves.map((n) => enlace(n) ? <a href={...}> : <span>…)}
 */
export async function enlaceNave(): Promise<(nombre: string) => string | null> {
  const naves = await getCollection('hangar');
  const clave = (s: string) => s.trim().toLowerCase();
  const mapa = new Map<string, string>();
  for (const n of naves) {
    mapa.set(clave(n.data.nombre), n.id);
    mapa.set(clave(n.id), n.id);
  }
  return (nombre: string) => mapa.get(clave(nombre)) ?? null;
}
