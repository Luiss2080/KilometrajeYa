import type { SQLiteDatabase } from 'expo-sqlite';

import { TAREAS } from '../lib/catalogo';
import { estadoPlan, reiniciarContador, urgencia, validarPlan, type Margenes } from '../lib/mantenimiento';
import type { Alerta, PlanFila, Servicio } from './tipos';

const ALERTAS = `SELECT p.*, v.placa, v.modelo, v.tipo AS tipo_vehiculo, v.km_actual, v.conductor
  FROM planes p JOIN vehiculos v ON v.id = p.vehiculo_id WHERE p.activo = 1`;

/** HU-02: todos los planes con su estado, del más urgente al menos (filtrado por vehículo si se pide). */
export async function listarAlertas(db: SQLiteDatabase, hoy: string, margenes: Margenes, vehiculoId: number | null = null): Promise<Alerta[]> {
  const filas = await db.getAllAsync<Omit<Alerta, 'e'>>(`${ALERTAS} AND (? IS NULL OR p.vehiculo_id = ?)`, vehiculoId, vehiculoId);
  return filas.map((f) => ({ ...f, e: estadoPlan(f, f.km_actual, hoy, margenes) })).sort((a, b) => urgencia(a.e) - urgencia(b.e));
}

export function listarPlanes(db: SQLiteDatabase, vehiculoId: number): Promise<PlanFila[]> {
  return db.getAllAsync<PlanFila>('SELECT * FROM planes WHERE vehiculo_id = ? ORDER BY activo DESC, tarea', vehiculoId);
}

export function obtenerPlan(db: SQLiteDatabase, id: number): Promise<PlanFila | null> {
  return db.getFirstAsync<PlanFila>('SELECT * FROM planes WHERE id = ?', id);
}

export type DatosPlan = { vehiculo_id: number; tarea: string; cada_km: number | null; cada_meses: number | null; ultimo_km: number; ultima_fecha: string };

/** Crea o cambia el intervalo de un servicio del vehículo (uno por tarea). */
export async function guardarPlan(db: SQLiteDatabase, d: DatosPlan, id?: number): Promise<number> {
  const error = validarPlan(d);
  if (error) throw new Error(error);
  if (id) {
    await db.runAsync('UPDATE planes SET cada_km = ?, cada_meses = ?, ultimo_km = ?, ultima_fecha = ?, avisado = NULL WHERE id = ?', d.cada_km, d.cada_meses, d.ultimo_km, d.ultima_fecha, id);
    return id;
  }
  const r = await db.runAsync(
    `INSERT INTO planes (vehiculo_id, tarea, cada_km, cada_meses, ultimo_km, ultima_fecha) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(vehiculo_id, tarea) DO UPDATE SET cada_km = excluded.cada_km, cada_meses = excluded.cada_meses, activo = 1`,
    d.vehiculo_id, d.tarea, d.cada_km, d.cada_meses, d.ultimo_km, d.ultima_fecha,
  );
  return r.lastInsertRowId;
}

export async function pausarPlan(db: SQLiteDatabase, id: number, activo: boolean): Promise<void> {
  await db.runAsync('UPDATE planes SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
}

export async function borrarPlan(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM planes WHERE id = ?', id);
}

export async function marcarAvisado(db: SQLiteDatabase, id: number, clave: string): Promise<void> {
  await db.runAsync('UPDATE planes SET avisado = ? WHERE id = ?', clave, id);
}

export function listarServicios(db: SQLiteDatabase, vehiculoId: number): Promise<Servicio[]> {
  return db.getAllAsync<Servicio>('SELECT * FROM servicios WHERE vehiculo_id = ? ORDER BY fecha DESC, id DESC', vehiculoId);
}

export function obtenerServicio(db: SQLiteDatabase, id: number): Promise<Servicio | null> {
  return db.getFirstAsync<Servicio>('SELECT * FROM servicios WHERE id = ?', id);
}

export type DatosServicio = { vehiculo_id: number; tarea: string; km: number; fecha: string; costo: number; taller: string | null; nota: string | null; comprobante: string | null; por: string };

/**
 * Registra un servicio hecho. RP-02: reinicia el contador de su plan (si existe) y guarda cuándo toca el próximo.
 * Si el km del servicio es mayor que el del vehículo, también queda como lectura (el tablero avanzó).
 */
export async function registrarServicio(db: SQLiteDatabase, d: DatosServicio): Promise<{ id: number; reinicio: boolean }> {
  let plan = await db.getFirstAsync<PlanFila>('SELECT * FROM planes WHERE vehiculo_id = ? AND tarea = ?', d.vehiculo_id, d.tarea);
  // Si la tarea tiene intervalo sugerido y el vehículo no la tenía programada, se programa desde este servicio.
  const sugerida = TAREAS.find((t) => t.valor === d.tarea);
  if (!plan && sugerida && (sugerida.cadaKm || sugerida.cadaMeses)) {
    await db.runAsync('INSERT OR IGNORE INTO planes (vehiculo_id, tarea, cada_km, cada_meses) VALUES (?, ?, ?, ?)', d.vehiculo_id, d.tarea, sugerida.cadaKm, sugerida.cadaMeses);
    plan = await db.getFirstAsync<PlanFila>('SELECT * FROM planes WHERE vehiculo_id = ? AND tarea = ?', d.vehiculo_id, d.tarea);
  }
  const vehiculo = await db.getFirstAsync<{ km_actual: number }>('SELECT km_actual FROM vehiculos WHERE id = ?', d.vehiculo_id);
  if (!vehiculo) throw new Error('El vehículo ya no existe');
  let id = 0;
  let reinicio = false;
  await db.withTransactionAsync(async () => {
    let proximoKm: number | null = null;
    let proximaFecha: string | null = null;
    if (plan) {
      const nuevo = reiniciarContador(plan, d);
      reinicio = nuevo.ultima_fecha === d.fecha;
      const e = estadoPlan({ ...plan, ...nuevo }, nuevo.ultimo_km ?? d.km, d.fecha);
      proximoKm = e.proximoKm;
      proximaFecha = e.proximaFecha;
      await db.runAsync('UPDATE planes SET ultimo_km = ?, ultima_fecha = ?, avisado = NULL, activo = 1 WHERE id = ?', nuevo.ultimo_km, nuevo.ultima_fecha, plan.id);
    }
    id = (
      await db.runAsync(
        `INSERT INTO servicios (vehiculo_id, tipo, km, fecha, costo, proximo_km, proxima_fecha, plan_id, taller, nota, comprobante, registrado_por)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        d.vehiculo_id, d.tarea, d.km, d.fecha, d.costo, proximoKm, proximaFecha, plan?.id ?? null, d.taller, d.nota, d.comprobante, d.por,
      )
    ).lastInsertRowId;
    if (d.km > vehiculo.km_actual) {
      await db.runAsync('INSERT INTO lecturas (vehiculo_id, km, fecha, nota, registrada_por) VALUES (?, ?, ?, ?, ?)', d.vehiculo_id, d.km, d.fecha, 'Kilometraje del servicio', d.por);
      await db.runAsync('UPDATE vehiculos SET km_actual = ? WHERE id = ?', d.km, d.vehiculo_id);
    }
  });
  return { id, reinicio };
}

/** Borra un servicio; si era el último de su plan, el contador vuelve al servicio anterior. */
export async function borrarServicio(db: SQLiteDatabase, id: number): Promise<void> {
  const s = await obtenerServicio(db, id);
  if (!s) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM servicios WHERE id = ?', id);
    if (!s.plan_id) return;
    const previo = await db.getFirstAsync<{ km: number | null; fecha: string }>('SELECT km, fecha FROM servicios WHERE plan_id = ? ORDER BY fecha DESC, id DESC LIMIT 1', s.plan_id);
    const plan = await obtenerPlan(db, s.plan_id);
    if (plan && plan.ultima_fecha === s.fecha && previo) {
      await db.runAsync('UPDATE planes SET ultimo_km = ?, ultima_fecha = ? WHERE id = ?', previo.km, previo.fecha, s.plan_id);
    }
  });
}
