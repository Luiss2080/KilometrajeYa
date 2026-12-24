/**
 * Alertas de mantenimiento (HU-02): cada plan dice cada cuántos km y/o meses toca un servicio.
 * Lo que llegue primero manda. RP-02: registrar el servicio reinicia el contador (último km y fecha).
 */
import { diasEntre, sumarMeses } from './fechas';

export type EstadoAlerta = 'vencido' | 'proximo' | 'al-dia';

export interface Plan {
  cada_km: number | null;
  cada_meses: number | null;
  ultimo_km: number | null;
  ultima_fecha: string | null;
}

export interface Margenes {
  /** Km antes del límite en que el plan pasa a «próximo». */
  km: number;
  /** Días antes de la fecha en que el plan pasa a «próximo». */
  dias: number;
}

export const MARGENES_BASE: Margenes = { km: 500, dias: 15 };

export interface EstadoPlan {
  estado: EstadoAlerta;
  proximoKm: number | null;
  proximaFecha: string | null;
  /** Km que faltan (negativo si ya se pasó). */
  faltanKm: number | null;
  /** Días que faltan (negativo si ya venció). */
  faltanDias: number | null;
  /** 0 a 1: cuánto del intervalo se usó (el mayor entre km y tiempo). */
  avance: number;
}

const peor = (a: EstadoAlerta, b: EstadoAlerta): EstadoAlerta =>
  a === 'vencido' || b === 'vencido' ? 'vencido' : a === 'proximo' || b === 'proximo' ? 'proximo' : 'al-dia';

/** Estado de un plan con el km actual del vehículo y la fecha de hoy. */
export function estadoPlan(plan: Plan, kmActual: number, hoy: string, m: Margenes = MARGENES_BASE): EstadoPlan {
  let estado: EstadoAlerta = 'al-dia';
  let proximoKm: number | null = null;
  let proximaFecha: string | null = null;
  let faltanKm: number | null = null;
  let faltanDias: number | null = null;
  let avance = 0;

  if (plan.cada_km && plan.cada_km > 0) {
    const base = plan.ultimo_km ?? 0;
    proximoKm = base + plan.cada_km;
    faltanKm = proximoKm - kmActual;
    avance = Math.max(avance, (kmActual - base) / plan.cada_km);
    estado = peor(estado, faltanKm <= 0 ? 'vencido' : faltanKm <= m.km ? 'proximo' : 'al-dia');
  }
  if (plan.cada_meses && plan.cada_meses > 0 && plan.ultima_fecha) {
    proximaFecha = sumarMeses(plan.ultima_fecha, plan.cada_meses);
    faltanDias = diasEntre(hoy, proximaFecha);
    const total = Math.max(1, diasEntre(plan.ultima_fecha, proximaFecha));
    avance = Math.max(avance, diasEntre(plan.ultima_fecha, hoy) / total);
    estado = peor(estado, faltanDias < 0 ? 'vencido' : faltanDias <= m.dias ? 'proximo' : 'al-dia');
  }
  return { estado, proximoKm, proximaFecha, faltanKm, faltanDias, avance: Math.min(1, Math.max(0, avance)) };
}

/** Orden para listas: vencidos primero, después próximos, y dentro de cada grupo lo más urgente. */
export function urgencia(e: EstadoPlan): number {
  const grupo = e.estado === 'vencido' ? 0 : e.estado === 'proximo' ? 1 : 2;
  return grupo * 10 - e.avance;
}

/** Valida un plan antes de guardarlo: al menos un intervalo y números con sentido. */
export function validarPlan(p: { cada_km: number | null; cada_meses: number | null }): string | null {
  if (!p.cada_km && !p.cada_meses) return 'Indica cada cuántos km o cada cuántos meses toca';
  if (p.cada_km != null && (!Number.isFinite(p.cada_km) || p.cada_km < 100 || p.cada_km > 200000)) return 'Los km deben estar entre 100 y 200.000';
  if (p.cada_meses != null && (!Number.isInteger(p.cada_meses) || p.cada_meses < 1 || p.cada_meses > 120)) return 'Los meses deben estar entre 1 y 120';
  return null;
}

/**
 * RP-02: al registrar el servicio, el contador vuelve a cero desde ese km y esa fecha.
 * Si el servicio es más viejo que el último registrado, no se retrocede el contador.
 */
export function reiniciarContador(plan: Plan, servicio: { km: number; fecha: string }): Pick<Plan, 'ultimo_km' | 'ultima_fecha'> {
  const masNuevo = !plan.ultima_fecha || servicio.fecha >= plan.ultima_fecha;
  if (!masNuevo) return { ultimo_km: plan.ultimo_km, ultima_fecha: plan.ultima_fecha };
  return { ultimo_km: Math.max(servicio.km, plan.ultimo_km ?? 0), ultima_fecha: servicio.fecha };
}

/** Texto corto del estado: «Faltan 320 km», «Vencido hace 12 días», «En 3 meses». */
export function textoFaltante(e: EstadoPlan): string {
  const partes: string[] = [];
  if (e.faltanKm != null) partes.push(e.faltanKm <= 0 ? `Pasado por ${miles(-e.faltanKm)} km` : `Faltan ${miles(e.faltanKm)} km`);
  if (e.faltanDias != null) {
    const d = e.faltanDias;
    partes.push(d < 0 ? `venció hace ${-d} ${-d === 1 ? 'día' : 'días'}` : d === 0 ? 'vence hoy' : d < 60 ? `en ${d} ${d === 1 ? 'día' : 'días'}` : `en ${Math.round(d / 30)} meses`);
  }
  const t = partes.join(' · ');
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Sin intervalo';
}

/** 12345 → «12.345». */
export function miles(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
