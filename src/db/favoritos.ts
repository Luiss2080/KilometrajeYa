import type { SQLiteDatabase } from 'expo-sqlite';

/** Vehículos marcados con estrella por una cuenta (cada persona tiene las suyas). */
export async function idsFavoritos(db: SQLiteDatabase, cuentaId: number): Promise<Set<number>> {
  const filas = await db.getAllAsync<{ vehiculo_id: number }>('SELECT vehiculo_id FROM favoritos WHERE cuenta_id = ?', cuentaId);
  return new Set(filas.map((f) => f.vehiculo_id));
}

export async function esFavorito(db: SQLiteDatabase, cuentaId: number, vehiculoId: number): Promise<boolean> {
  return !!(await db.getFirstAsync('SELECT 1 AS si FROM favoritos WHERE cuenta_id = ? AND vehiculo_id = ?', cuentaId, vehiculoId));
}

/** Marca o desmarca; devuelve el estado nuevo. */
export async function alternarFavorito(db: SQLiteDatabase, cuentaId: number, vehiculoId: number): Promise<boolean> {
  if (await esFavorito(db, cuentaId, vehiculoId)) {
    await db.runAsync('DELETE FROM favoritos WHERE cuenta_id = ? AND vehiculo_id = ?', cuentaId, vehiculoId);
    return false;
  }
  await db.runAsync('INSERT OR IGNORE INTO favoritos (cuenta_id, vehiculo_id, creado) VALUES (?, ?, ?)', cuentaId, vehiculoId, new Date().toISOString());
  return true;
}
