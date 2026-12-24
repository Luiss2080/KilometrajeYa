/**
 * Gastos por vehículo (HU-04) y costo por kilómetro (HU-05).
 * RP-04: no se aceptan montos en cero o negativos. RP-05: con menos de dos lecturas se indica que faltan datos.
 */

export const MENSAJE_RP04 = 'No se aceptan montos en cero o negativos.';
export const MENSAJE_RP05 = 'Con menos de dos lecturas se indica que faltan datos.';

/** Lee un monto escrito a mano («1.250,50», «80», «12.5») y aplica RP-04. */
export function leerMonto(texto: string): { ok: true; monto: number } | { ok: false; error: string } {
  const t = texto.trim();
  if (!t) return { ok: false, error: 'Escribe el monto' };
  // «1.250,50» → 1250.50 ; «12.5» → 12.5
  const normal = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t;
  const monto = Number(normal);
  if (!Number.isFinite(monto)) return { ok: false, error: 'Escribe un monto válido' };
  if (monto <= 0) return { ok: false, error: MENSAJE_RP04 };
  if (monto > 1_000_000) return { ok: false, error: 'El monto es demasiado alto' };
  return { ok: true, monto: Math.round(monto * 100) / 100 };
}

export interface LecturaKm {
  km: number;
  fecha: string;
}

export type CostoKm =
  | { ok: true; recorrido: number; gasto: number; porKm: number }
  | { ok: false; motivo: 'faltan-lecturas' | 'sin-recorrido'; recorrido: number; gasto: number };

/**
 * Costo por km de un período: gasto total / km recorridos (última lectura − primera lectura del período).
 * Se cuenta como lectura inicial la última anterior al período, si existe, para no perder el primer tramo.
 */
export function costoPorKm(lecturas: LecturaKm[], gasto: number): CostoKm {
  const total = Math.round(gasto * 100) / 100;
  if (lecturas.length < 2) return { ok: false, motivo: 'faltan-lecturas', recorrido: 0, gasto: total };
  const kms = lecturas.map((l) => l.km);
  const recorrido = Math.max(...kms) - Math.min(...kms);
  if (recorrido <= 0) return { ok: false, motivo: 'sin-recorrido', recorrido: 0, gasto: total };
  return { ok: true, recorrido, gasto: total, porKm: Math.round((total / recorrido) * 100) / 100 };
}

/** Orden de la comparación de flota: los que tienen dato primero, del más caro al más barato. */
export function ordenarComparacion<T extends { costo: CostoKm }>(filas: T[]): T[] {
  return [...filas].sort((a, b) => {
    if (a.costo.ok && b.costo.ok) return b.costo.porKm - a.costo.porKm;
    if (a.costo.ok) return -1;
    if (b.costo.ok) return 1;
    return b.costo.gasto - a.costo.gasto;
  });
}

/** Suma por clave (categoría, mes…) redondeada a centavos. */
export function sumarPor<T>(filas: T[], clave: (f: T) => string, monto: (f: T) => number): Record<string, number> {
  const r: Record<string, number> = {};
  for (const f of filas) {
    const k = clave(f);
    r[k] = Math.round(((r[k] ?? 0) + monto(f)) * 100) / 100;
  }
  return r;
}

/** Rellena los meses sin movimiento entre `desde` y `hasta` (AAAA-MM) para que el gráfico no salte meses. */
export function serieMensual<T extends { mes: string }>(filas: T[], desde: string, hasta: string, vacio: (mes: string) => T): T[] {
  const salida: T[] = [];
  let [a, m] = desde.slice(0, 7).split('-').map(Number);
  const fin = hasta.slice(0, 7);
  for (let i = 0; i < 36; i++) {
    const mes = `${a}-${String(m).padStart(2, '0')}`;
    if (mes > fin) break;
    salida.push(filas.find((f) => f.mes === mes) ?? vacio(mes));
    m += 1;
    if (m > 12) {
      m = 1;
      a += 1;
    }
  }
  return salida;
}
