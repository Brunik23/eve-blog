/** Formateo de ISK al estilo EVE (es-ES). */

const entero = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });

/** 1250000 -> "1.250.000 ISK" */
export function isk(n: number): string {
  return `${entero.format(n)} ISK`;
}

/** 1250000 -> "1,3 M ISK" (para paneles resumidos) */
export function iskCorto(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) {
    return `${(n / 1_000_000_000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} mil M ISK`;
  }
  if (abs >= 1_000_000) {
    return `${(n / 1_000_000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} M ISK`;
  }
  if (abs >= 1_000) {
    return `${(n / 1_000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} k ISK`;
  }
  return isk(n);
}
