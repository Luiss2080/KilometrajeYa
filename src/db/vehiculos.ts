import type { SQLiteDatabase } from 'expo-sqlite';

import { TAREAS } from '../lib/catalogo';
import { hoyISO } from '../lib/fechas';
import { normalizarPlaca } from '../lib/validacion';
import type { Vehiculo, VehiculoLista } from './tipos';

export const ERROR_PLACA_REPETIDA = 'Ya hay un vehículo con esa placa';

const LISTA = `SELECT v.*, (SELECT MAX(l.fecha) FROM lecturas l WHERE l.vehiculo_id = v.id) AS ultima_lectura,
  (SELECT COUNT(*) FROM lecturas l WHERE l.vehiculo_id = v.id) AS lecturas
  FROM vehiculos v`;

/** Todos los vehículos de la flota (o solo el del conductor si `filtro` tiene un id). */
export function listarVehiculos(db: SQLiteDatabase, filtro: number | null = null): Promise<VehiculoLista[]> {
  return db.getAllAsync<VehiculoLista>(`${LISTA} WHERE (? IS NULL OR v.id = ?) ORDER BY v.placa`, filtro, filtro);
}

export function obtenerVehiculo(db: SQLiteDatabase, id: number): Promise<VehiculoLista | null> {
  return db.getFirstAsync<VehiculoLista>(`${LISTA} WHERE v.id = ?`, id);
}

export type DatosVehiculo = Omit<Vehiculo, 'id' | 'km_actual' | 'creado'> & { km_inicial?: number };

/**
 * Crea el vehículo con su primera lectura y el plan de mantenimiento sugerido (contadores desde hoy).
 * Todo en una transacción: si algo falla, no queda nada a medias.
 */
export async function crearVehiculo(db: SQLiteDatabase, d: DatosVehiculo, por: string): Promise<number> {
  const placa = normalizarPlaca(d.placa);
  if (await db.getFirstAsync('SELECT id FROM vehiculos WHERE placa = ?', placa)) throw new Error(ERROR_PLACA_REPETIDA);
  const hoy = hoyISO();
  const km = Math.max(0, Math.round(d.km_inicial ?? 0));
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      `INSERT INTO vehiculos (placa, modelo, anio, km_actual, tipo, alias, color, conductor, foto, notas, creado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      placa, d.modelo, d.anio, km, d.tipo, d.alias, d.color, d.conductor, d.foto, d.notas, new Date().toISOString(),
    );
    id = r.lastInsertRowId;
    await db.runAsync('INSERT INTO lecturas (vehiculo_id, km, fecha, nota, registrada_por) VALUES (?, ?, ?, ?, ?)', id, km, hoy, 'Kilometraje al darlo de alta', por);
    for (const t of TAREAS) {
      if (!t.cadaKm && !t.cadaMeses) continue;
      await db.runAsync(
        'INSERT OR IGNORE INTO planes (vehiculo_id, tarea, cada_km, cada_meses, ultimo_km, ultima_fecha) VALUES (?, ?, ?, ?, ?, ?)',
        id, t.valor, t.cadaKm, t.cadaMeses, km, hoy,
      );
    }
  });
  return id;
}

/** Edita la ficha (el km solo cambia con lecturas, RP-01). */
export async function editarVehiculo(db: SQLiteDatabase, id: number, d: DatosVehiculo): Promise<void> {
  const placa = normalizarPlaca(d.placa);
  if (await db.getFirstAsync('SELECT id FROM vehiculos WHERE placa = ? AND id <> ?', placa, id)) throw new Error(ERROR_PLACA_REPETIDA);
  await db.runAsync(
    'UPDATE vehiculos SET placa = ?, modelo = ?, anio = ?, tipo = ?, alias = ?, color = ?, conductor = ?, foto = ?, notas = ? WHERE id = ?',
    placa, d.modelo, d.anio, d.tipo, d.alias, d.color, d.conductor, d.foto, d.notas, id,
  );
}

/** Borra el vehículo y, por cascada, sus lecturas, planes, servicios, documentos y gastos (fotos incluidas: van en la base). */
export async function borrarVehiculo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM vehiculos WHERE id = ?', id);
}

/** Cuántos registros se borran con el vehículo (para explicarlo en la confirmación). */
export async function contarRelacionados(db: SQLiteDatabase, id: number): Promise<{ lecturas: number; servicios: number; gastos: number; documentos: number }> {
  const f = await db.getFirstAsync<{ lecturas: number; servicios: number; gastos: number; documentos: number }>(
    `SELECT (SELECT COUNT(*) FROM lecturas WHERE vehiculo_id = ?1) AS lecturas, (SELECT COUNT(*) FROM servicios WHERE vehiculo_id = ?1) AS servicios,
     (SELECT COUNT(*) FROM gastos WHERE vehiculo_id = ?1) AS gastos, (SELECT COUNT(*) FROM documentos WHERE vehiculo_id = ?1) AS documentos`,
    id,
  );
  return f ?? { lecturas: 0, servicios: 0, gastos: 0, documentos: 0 };
}
