/** Registro de odómetro (HU-01). RP-01: no se acepta una lectura menor a la anterior. */
import { fechaValida } from './fechas';

export const MENSAJE_RP01 = 'No se acepta una lectura menor a la anterior.';
/** Un salto mayor a este en una sola lectura casi siempre es un error de tipeo (un cero de más). */
export const SALTO_SOSPECHOSO = 5000;

export interface LecturaPrevia {
  km: number;
  fecha: string;
}

export type ResultadoLectura = { ok: true; km: number; aviso: string | null } | { ok: false; error: string };

/**
 * Valida una lectura nueva contra la anterior y la posterior (si se carga una con fecha pasada).
 * Devuelve un aviso (no bloquea) si el salto es muy grande.
 */
export function validarLectura(texto: string, fecha: string, previa: LecturaPrevia | null, siguiente: LecturaPrevia | null = null): ResultadoLectura {
  const limpio = texto.replace(/[.\s]/g, '').replace(',', '.');
  if (!limpio) return { ok: false, error: 'Escribe el kilometraje del tablero' };
  const km = Number(limpio);
  if (!Number.isFinite(km) || km < 0 || !Number.isInteger(km)) return { ok: false, error: 'Usa solo números enteros, sin decimales' };
  if (km > 3_000_000) return { ok: false, error: 'Ese kilometraje es demasiado alto' };
  if (!fechaValida(fecha)) return { ok: false, error: 'Elige una fecha válida' };
  if (previa && km < previa.km) return { ok: false, error: MENSAJE_RP01 };
  if (siguiente && km > siguiente.km) return { ok: false, error: 'Es mayor que una lectura posterior: revisa la fecha' };
  const aviso = previa && km - previa.km > SALTO_SOSPECHOSO ? `Son ${km - previa.km} km desde la última lectura. Revisa que no sobre un cero.` : null;
  return { ok: true, km, aviso };
}

/** Km recorridos por día entre la primera y la última lectura (para estimar cuándo llega un servicio). */
export function promedioDiario(lecturas: LecturaPrevia[]): number | null {
  if (lecturas.length < 2) return null;
  const orden = [...lecturas].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.km - b.km));
  const primera = orden[0];
  const ultima = orden[orden.length - 1];
  const dias = (Date.parse(ultima.fecha) - Date.parse(primera.fecha)) / 86_400_000;
  if (dias < 1) return null;
  return (ultima.km - primera.km) / dias;
}
