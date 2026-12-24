import { cantidad } from './format';

/** Formato del respaldo: un JSON con todas las tablas de la flota (F4-T2). */
export const TABLAS_RESPALDO = ['vehiculos', 'lecturas', 'planes', 'servicios', 'documentos', 'gastos', 'ajustes'] as const;
/** Tablas que un respaldo puede no traer: se restauran vacías. */
export const TABLAS_OPCIONALES = ['avisos', 'favoritos', 'reclamos'] as const;
export type TablaRespaldo = (typeof TABLAS_RESPALDO)[number] | (typeof TABLAS_OPCIONALES)[number];
export const TODAS_LAS_TABLAS: readonly TablaRespaldo[] = [...TABLAS_RESPALDO, ...TABLAS_OPCIONALES];
export type Fila = Record<string, string | number | null>;

export interface Respaldo {
  app: 'KilometrajeYa';
  version: number;
  creado: string;
  tablas: Record<TablaRespaldo, Fila[]>;
}

export const VERSION_RESPALDO = 1;

export function armarRespaldo(tablas: Record<TablaRespaldo, Fila[]>, ahora = new Date()): Respaldo {
  return { app: 'KilometrajeYa', version: VERSION_RESPALDO, creado: ahora.toISOString(), tablas };
}

const filasSanas = (filas: unknown) => Array.isArray(filas) && filas.every((f) => typeof f === 'object' && f !== null && !Array.isArray(f));

/** Lee el texto de un archivo de respaldo y explica qué está mal si no sirve. */
export function leerRespaldo(texto: string): { respaldo: Respaldo } | { error: string } {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return { error: 'El archivo no es un respaldo de KilometrajeYa (no es JSON).' };
  }
  const r = datos as Partial<Respaldo>;
  if (!r || r.app !== 'KilometrajeYa' || typeof r.tablas !== 'object' || r.tablas === null) return { error: 'El archivo no es un respaldo de KilometrajeYa.' };
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) return { error: 'El respaldo es de una versión más nueva de la app.' };
  const tablas = { ...(r.tablas as Record<string, unknown>) };
  for (const t of TABLAS_RESPALDO) {
    if (!Array.isArray(tablas[t])) return { error: `Al respaldo le falta la tabla «${t}».` };
    if (!filasSanas(tablas[t])) return { error: `La tabla «${t}» tiene filas dañadas.` };
  }
  for (const t of TABLAS_OPCIONALES) {
    if (tablas[t] === undefined) tablas[t] = [];
    else if (!filasSanas(tablas[t])) return { error: `La tabla «${t}» tiene filas dañadas.` };
  }
  return { respaldo: { ...(r as Respaldo), tablas: tablas as Respaldo['tablas'] } };
}

export function nombreArchivoRespaldo(ahora = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `kilometrajeya-respaldo-${ahora.getFullYear()}-${p(ahora.getMonth() + 1)}-${p(ahora.getDate())}.json`;
}

export function resumenRespaldo(r: Respaldo): string {
  const t = r.tablas;
  return `${cantidad(t.vehiculos.length, 'vehículo')}, ${cantidad(t.lecturas.length, 'lectura')}, ${cantidad(t.servicios.length, 'servicio')}, ${cantidad(t.documentos.length, 'documento')} y ${cantidad(t.gastos.length, 'gasto')}`;
}
