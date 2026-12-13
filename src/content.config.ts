import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Helpers para que una plantilla a medio rellenar NO rompa la compilación.
 *
 * En YAML un campo vacío (`titulo:` sin nada) se lee como `null`, y un campo
 * con coma decimal (`seguridad: 0,9`) se lee como texto. Sin estos helpers,
 * zod lo rechaza y la web entera deja de construirse: mejor tolerar el hueco
 * y rellenarlo con un valor razonable.
 */
const texto = (porDefecto = '') =>
  z.preprocess((v) => (v == null || v === '' ? porDefecto : v), z.string());

/** Acepta 0,9 / 1.500.000 / "1500" y devuelve siempre un número. */
const numero = (porDefecto = 0) =>
  z.preprocess(
    (v) => {
      if (v == null || v === '') return porDefecto;
      if (typeof v === 'number') return v;
      const limpio = String(v)
        .trim()
        .replace(/\s/g, '')
        .replace(/\.(?=\d{3}\b)/g, '')
        .replace(',', '.');
      const n = Number(limpio);
      return Number.isNaN(n) ? porDefecto : n;
    },
    z.number(),
  );

const booleano = (porDefecto = false) =>
  z.preprocess(
    (v) => {
      if (v == null || v === '') return porDefecto;
      if (typeof v === 'boolean') return v;
      const s = String(v).trim().toLowerCase();
      if (s === 'true' || s === 'sí' || s === 'si') return true;
      if (s === 'false' || s === 'no') return false;
      return porDefecto;
    },
    z.boolean(),
  );

const lista = <T extends z.ZodTypeAny>(item: T) =>
  z.preprocess((v) => (v == null ? [] : v), z.array(item));

/** Fecha: si la dejan vacía, se toma la de hoy en vez de romper la web. */
const fecha = () =>
  z.preprocess((v) => (v == null || v === '' ? new Date() : v), z.coerce.date());

/** Opción de lista con normalización (minúsculas, sin acentos raros). */
const opcion = <T extends string>(valores: readonly T[], porDefecto: T) =>
  z.preprocess(
    (v) => {
      if (v == null || v === '') return porDefecto;
      const limpio = String(v).trim().toLowerCase();
      const encontrado = valores.find(
        (x) => x.toLowerCase() === limpio || x.normalize('NFD').replace(/\p{M}/gu, '') ===
          limpio.normalize('NFD').replace(/\p{M}/gu, ''),
      );
      return encontrado ?? porDefecto;
    },
    z.enum(valores as unknown as [T, ...T[]]),
  );

/**
 * Colecciones del blog. Cada carpeta del vault es una "tabla" de la base de
 * datos y la llave primaria compartida es la `fecha`.
 */

// Bitácora narrativa: la voz del personaje.
const diario = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './0_Diario' }),
  schema: z.object({
    titulo: texto('Sin título'),
    fecha: fecha(),
    ubicacion: texto(),
    naves: lista(z.string()),
    animo: texto(),
    draft: booleano(true),
  }),
});

// Registros de misiones y contratos.
const misiones = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './1_Misiones' }),
  schema: z.object({
    titulo: texto('Sin título'),
    fecha: fecha(),
    sector: texto('Sin sistema'),
    seguridad: numero(1),
    agente: texto(),
    contrato: texto(),
    recompensa_isk: numero(0),
    naves: lista(z.string()),
    resultado: opcion(['completada', 'fallida', 'en curso'], 'en curso'),
    /** Ruta de la imagen del contrato dentro de public/ (opcional). */
    imagen: texto(),
    /** Lo que se gastó en la bodega durante la misión: balas, drones… */
    bodega: lista(z.string()),
    draft: booleano(true),
  }),
});

// Movimientos de ISK: un archivo = un asiento contable.
const libroMayor = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './2_LibroMayor' }),
  schema: z.object({
    fecha: fecha(),
    concepto: texto('Sin concepto'),
    tipo: opcion(['ingreso', 'gasto'], 'ingreso'),
    isk: numero(0),
    categoria: texto('otros'),
    // Enlaza con el archivo de la misión (nombre del archivo sin extensión).
    mision: z.preprocess(
      (v) => (v == null || v === '' ? undefined : v),
      reference('misiones').optional(),
    ),
    draft: booleano(true),
  }),
});

// Naves del hangar: un archivo = una nave (el cuerpo guarda el fito).
const hangar = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './3_Hangar' }),
  schema: z.object({
    nombre: texto('Sin nombre'),
    clase: texto('Nave'),
    estado: opcion(['operativa', 'en reparación', 'almacenada', 'vendida'], 'operativa'),
    bodega: texto(),
    valor_isk: z.preprocess(
      (v) => (v == null || v === '' ? undefined : v),
      z.number().optional(),
    ),
    fecha_actualizacion: fecha(),
    draft: booleano(true),
  }),
});

// Muertes del personaje: un archivo = una pérdida de nave.
const muertes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './4_Muertes' }),
  schema: z.object({
    fecha: fecha(),
    titulo: texto('Sin título'),
    nave: texto('Sin nave'),
    causa: texto('Sin causa'),
    lugar: texto(),
    /** ISK perdidos (casco + equipo) en el accidente. */
    perdida_isk: numero(0),
    draft: booleano(true),
  }),
});

export const collections = {
  diario,
  misiones,
  'libro-mayor': libroMayor,
  hangar,
  muertes,
};
