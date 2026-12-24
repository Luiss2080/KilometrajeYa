/** Vencimiento de documentos (HU-03). RP-03: renovar cancela el aviso anterior. */
import { diasEntre, fechaValida, sumarDias, sumarMeses } from './fechas';
import type { EstadoAlerta } from './mantenimiento';

export const MENSAJE_RP03 = 'Renovar cancela el aviso anterior.';

export interface EstadoDocumento {
  estado: EstadoAlerta;
  faltanDias: number;
}

/** Vencido si ya pasó la fecha; próximo dentro de los días de aviso. */
export function estadoDocumento(vence: string, hoy: string, diasAviso = 30): EstadoDocumento {
  const faltanDias = diasEntre(hoy, vence);
  return { faltanDias, estado: faltanDias < 0 ? 'vencido' : faltanDias <= diasAviso ? 'proximo' : 'al-dia' };
}

/** Día en que se avisa: X días antes del vencimiento (si ya pasó, hoy mismo). */
export function fechaAviso(vence: string, hoy: string, diasAviso: number): string {
  const f = sumarDias(vence, -diasAviso);
  return f < hoy ? hoy : f;
}

/** Vencimiento sugerido al renovar: el mismo plazo, contado desde el vencimiento anterior o desde hoy si ya venció. */
export function venceSugerido(venceAnterior: string | null, hoy: string, meses: number): string {
  const desde = venceAnterior && venceAnterior >= hoy ? venceAnterior : hoy;
  return sumarMeses(desde, meses);
}

export function validarDocumento(d: { tipo: string; vence: string; costo: number | null }, hoy: string, venceAnterior?: string | null): string | null {
  if (!d.tipo) return 'Elige el tipo de documento';
  if (!fechaValida(d.vence)) return 'Elige la fecha de vencimiento';
  if (d.costo != null && (!Number.isFinite(d.costo) || d.costo < 0)) return 'El costo no puede ser negativo';
  if (venceAnterior && d.vence <= venceAnterior) return 'La renovación debe vencer después del documento anterior';
  if (diasEntre(hoy, d.vence) > 3650) return 'El vencimiento no puede ser a más de 10 años';
  return null;
}
