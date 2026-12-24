import type { SQLiteDatabase } from 'expo-sqlite';

import { MENSAJE_RP04 } from '../lib/costos';
import type { GastoLista } from './tipos';

export type FiltroGastos = { vehiculoId?: number | null; categoria?: string | null; desde?: string | null; hasta?: string | null; texto?: string };

const patron = (t: string) => `%${t.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/** HU-04: gastos con filtros por vehículo, categoría, período y texto (nota o placa). */
export function listarGastos(db: SQLiteDatabase, f: FiltroGastos = {}, limite = 1000): Promise<GastoLista[]> {
  const texto = f.texto?.trim() ? patron(f.texto) : null;
  return db.getAllAsync<GastoLista>(
    `SELECT g.*, v.placa, v.modelo FROM gastos g JOIN vehiculos v ON v.id = g.vehiculo_id
     WHERE (?1 IS NULL OR g.vehiculo_id = ?1) AND (?2 IS NULL OR g.categoria = ?2) AND (?3 IS NULL OR g.fecha >= ?3) AND (?4 IS NULL OR g.fecha <= ?4)
       AND (?5 IS NULL OR g.nota LIKE ?5 ESCAPE '\\' OR v.placa LIKE ?5 ESCAPE '\\')
     ORDER BY g.fecha DESC, g.id DESC LIMIT ?6`,
    f.vehiculoId ?? null, f.categoria ?? null, f.desde ?? null, f.hasta ?? null, texto, limite,
  );
}

export function obtenerGasto(db: SQLiteDatabase, id: number): Promise<GastoLista | null> {
  return db.getFirstAsync<GastoLista>('SELECT g.*, v.placa, v.modelo FROM gastos g JOIN vehiculos v ON v.id = g.vehiculo_id WHERE g.id = ?', id);
}

export type DatosGasto = { vehiculo_id: number; categoria: string; monto: number; fecha: string; km: number | null; litros: number | null; nota: string | null; comprobante: string | null };

export async function guardarGasto(db: SQLiteDatabase, d: DatosGasto, por: string, id?: number): Promise<number> {
  if (!(d.monto > 0)) throw new Error(MENSAJE_RP04);
  if (id) {
    await db.runAsync(
      'UPDATE gastos SET vehiculo_id = ?, categoria = ?, monto = ?, fecha = ?, km = ?, litros = ?, nota = ?, comprobante = ? WHERE id = ?',
      d.vehiculo_id, d.categoria, d.monto, d.fecha, d.km, d.litros, d.nota, d.comprobante, id,
    );
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO gastos (vehiculo_id, categoria, monto, fecha, km, litros, nota, comprobante, registrado_por, creado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    d.vehiculo_id, d.categoria, d.monto, d.fecha, d.km, d.litros, d.nota, d.comprobante, por, new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function borrarGasto(db: SQLiteDatabase, id: number): Promise<GastoLista | null> {
  const g = await obtenerGasto(db, id);
  await db.runAsync('DELETE FROM gastos WHERE id = ?', id);
  return g;
}

/** Deshacer el borrado (toast «Deshacer»): vuelve a insertar la fila con su mismo id. */
export async function restaurarGasto(db: SQLiteDatabase, g: GastoLista): Promise<void> {
  await db.runAsync(
    'INSERT OR IGNORE INTO gastos (id, vehiculo_id, categoria, monto, fecha, km, litros, nota, comprobante, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    g.id, g.vehiculo_id, g.categoria, g.monto, g.fecha, g.km, g.litros, g.nota, g.comprobante, g.registrado_por,
  );
}
