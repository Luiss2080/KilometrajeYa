import type { SQLiteDatabase } from 'expo-sqlite';

import { validarLectura, type ResultadoLectura } from '../lib/lecturas';
import type { Lectura } from './tipos';

export function listarLecturas(db: SQLiteDatabase, vehiculoId: number, limite = 500): Promise<Lectura[]> {
  return db.getAllAsync<Lectura>('SELECT * FROM lecturas WHERE vehiculo_id = ? ORDER BY fecha DESC, km DESC, id DESC LIMIT ?', vehiculoId, limite);
}

/** Lectura anterior (o del mismo día) y posterior a una fecha, para aplicar RP-01 al cargar con fecha pasada. */
export async function vecinas(db: SQLiteDatabase, vehiculoId: number, fecha: string, sinId = 0) {
  const previa = await db.getFirstAsync<{ km: number; fecha: string }>(
    'SELECT km, fecha FROM lecturas WHERE vehiculo_id = ? AND fecha <= ? AND id <> ? ORDER BY fecha DESC, km DESC LIMIT 1', vehiculoId, fecha, sinId,
  );
  const siguiente = await db.getFirstAsync<{ km: number; fecha: string }>(
    'SELECT km, fecha FROM lecturas WHERE vehiculo_id = ? AND fecha > ? AND id <> ? ORDER BY fecha ASC, km ASC LIMIT 1', vehiculoId, fecha, sinId,
  );
  return { previa, siguiente };
}

/** El km del vehículo es siempre el de su lectura más alta (RB-05: se calcula, no se escribe a mano). */
async function recalcularKm(db: SQLiteDatabase, vehiculoId: number): Promise<void> {
  await db.runAsync('UPDATE vehiculos SET km_actual = COALESCE((SELECT MAX(km) FROM lecturas WHERE vehiculo_id = ?1), km_actual) WHERE id = ?1', vehiculoId);
}

export type DatosLectura = { vehiculo_id: number; km: string; fecha: string; foto_uri: string | null; nota: string | null; por: string };

/** HU-01: valida contra las lecturas vecinas (RP-01), guarda y actualiza el vehículo. */
export async function registrarLectura(db: SQLiteDatabase, d: DatosLectura): Promise<ResultadoLectura & { id?: number }> {
  const { previa, siguiente } = await vecinas(db, d.vehiculo_id, d.fecha);
  const r = validarLectura(d.km, d.fecha, previa, siguiente);
  if (!r.ok) return r;
  let id = 0;
  await db.withTransactionAsync(async () => {
    id = (
      await db.runAsync('INSERT INTO lecturas (vehiculo_id, km, fecha, foto_uri, nota, registrada_por) VALUES (?, ?, ?, ?, ?, ?)', d.vehiculo_id, r.km, d.fecha, d.foto_uri, d.nota, d.por)
    ).lastInsertRowId;
    await recalcularKm(db, d.vehiculo_id);
  });
  return { ...r, id };
}

/** Corrige una lectura mal cargada, sin romper el orden con las demás. */
export async function editarLectura(db: SQLiteDatabase, id: number, km: string, fecha: string, nota: string | null): Promise<ResultadoLectura> {
  const actual = await db.getFirstAsync<Lectura>('SELECT * FROM lecturas WHERE id = ?', id);
  if (!actual) return { ok: false, error: 'La lectura ya no existe' };
  const { previa, siguiente } = await vecinas(db, actual.vehiculo_id, fecha, id);
  const r = validarLectura(km, fecha, previa, siguiente);
  if (!r.ok) return r;
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE lecturas SET km = ?, fecha = ?, nota = ? WHERE id = ?', r.km, fecha, nota, id);
    await recalcularKm(db, actual.vehiculo_id);
  });
  return r;
}

export async function borrarLectura(db: SQLiteDatabase, id: number): Promise<void> {
  const l = await db.getFirstAsync<Lectura>('SELECT * FROM lecturas WHERE id = ?', id);
  if (!l) return;
  const n = (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM lecturas WHERE vehiculo_id = ?', l.vehiculo_id))?.n ?? 0;
  if (n <= 1) throw new Error('Es la única lectura del vehículo: carga otra antes de borrarla');
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM lecturas WHERE id = ?', id);
    await db.runAsync('UPDATE vehiculos SET km_actual = (SELECT MAX(km) FROM lecturas WHERE vehiculo_id = ?1) WHERE id = ?1', l.vehiculo_id);
  });
}

/** Lecturas de un período más la última anterior (base del costo por km, HU-05). */
export async function lecturasDelPeriodo(db: SQLiteDatabase, vehiculoId: number, desde: string, hasta: string) {
  const dentro = await db.getAllAsync<{ km: number; fecha: string }>('SELECT km, fecha FROM lecturas WHERE vehiculo_id = ? AND fecha >= ? AND fecha <= ? ORDER BY fecha', vehiculoId, desde, hasta);
  const antes = await db.getFirstAsync<{ km: number; fecha: string }>('SELECT km, fecha FROM lecturas WHERE vehiculo_id = ? AND fecha < ? ORDER BY fecha DESC, km DESC LIMIT 1', vehiculoId, desde);
  return antes ? [antes, ...dentro] : dentro;
}
