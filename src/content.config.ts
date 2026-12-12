import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Colecciones del blog. Cada carpeta del vault es una "tabla" de la base de
 * datos y la llave primaria compartida es la `fecha`.
 */

// Bitácora narrativa: la voz del personaje.
const diario = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './0_Diario' }),
  schema: z.object({
    titulo: z.string(),
    fecha: z.coerce.date(),
    ubicacion: z.string().optional(),
    naves: z.array(z.string()).default([]),
    animo: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Registros de misiones y contratos.
const misiones = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './1_Misiones' }),
  schema: z.object({
    titulo: z.string(),
    fecha: z.coerce.date(),
    sector: z.string(),
    seguridad: z.number(),
    agente: z.string().optional(),
    contrato: z.string().optional(),
    recompensa_isk: z.number().default(0),
    naves: z.array(z.string()).default([]),
    resultado: z.enum(['completada', 'fallida', 'en curso']).default('en curso'),
    /** Ruta de la imagen del contrato dentro de public/ (opcional). */
    imagen: z.string().optional(),
    /** Lo que se gastó en la bodega durante la misión: balas, drones… */
    bodega: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// Movimientos de ISK: un archivo = un asiento contable.
const libroMayor = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './2_LibroMayor' }),
  schema: z.object({
    fecha: z.coerce.date(),
    concepto: z.string(),
    tipo: z.enum(['ingreso', 'gasto']),
    isk: z.number(),
    categoria: z.string(),
    // Enlaza con el archivo de la misión (nombre del archivo sin extensión).
    mision: reference('misiones').optional(),
    draft: z.boolean().default(false),
  }),
});

// Naves del hangar: un archivo = una nave (el cuerpo guarda el fito).
const hangar = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './3_Hangar' }),
  schema: z.object({
    nombre: z.string(),
    clase: z.string(),
    estado: z
      .enum(['operativa', 'en reparación', 'almacenada', 'vendida'])
      .default('operativa'),
    bodega: z.string().optional(),
    valor_isk: z.number().optional(),
    fecha_actualizacion: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

// Muertes del personaje: un archivo = una pérdida de nave.
const muertes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './4_Muertes' }),
  schema: z.object({
    fecha: z.coerce.date(),
    titulo: z.string(),
    nave: z.string(),
    causa: z.string(),
    lugar: z.string().optional(),
    /** ISK perdidos (casco + equipo) en el accidente. */
    perdida_isk: z.number().default(0),
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  diario,
  misiones,
  'libro-mayor': libroMayor,
  hangar,
  muertes,
};
