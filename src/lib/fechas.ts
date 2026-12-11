/** Utilidades de fecha. Todas usan UTC para que la llave primaria no cambie. */

/** Clave canónica de una fecha: 2027-01-01 (la usan las URLs /dia/...). */
export function claveFecha(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dia = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${dia}`;
}

/** Formato corto: 01/01/2027 */
export function fechaCorta(d: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/** Formato legible: 1 de enero de 2027 */
export function fechaLarga(d: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/** Etiqueta de mes para agrupar el libro mayor: enero de 2027 */
export function etiquetaMes(d: Date): string {
  const s = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
