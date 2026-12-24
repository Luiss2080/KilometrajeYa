import type { SQLiteDatabase } from 'expo-sqlite';

import { costoPorKm, ordenarComparacion, type CostoKm } from '../lib/costos';
import { lecturasDelPeriodo } from './lecturas';

/** Gasto de un vehículo en el período: gastos + servicios + documentos (RB-05: todo sale de los movimientos). */
const GASTO_PERIODO = `
  COALESCE((SELECT SUM(monto) FROM gastos WHERE vehiculo_id = v.id AND fecha BETWEEN ?1 AND ?2), 0)
  + COALESCE((SELECT SUM(costo) FROM servicios WHERE vehiculo_id = v.id AND fecha BETWEEN ?1 AND ?2), 0)
  + COALESCE((SELECT SUM(costo) FROM documentos WHERE vehiculo_id = v.id AND costo IS NOT NULL AND substr(COALESCE(creado, vence), 1, 10) BETWEEN ?1 AND ?2), 0)`;

export interface FilaComparacion {
  id: number;
  placa: string;
  modelo: string | null;
  tipo: string;
  costo: CostoKm;
}

/** HU-05: costo por km de cada vehículo en el período (los que no tienen dos lecturas dicen que faltan datos, RP-05). */
export async function compararFlota(db: SQLiteDatabase, desde: string, hasta: string, vehiculoId: number | null = null): Promise<FilaComparacion[]> {
  const filas = await db.getAllAsync<{ id: number; placa: string; modelo: string | null; tipo: string; gasto: number }>(
    `SELECT v.id, v.placa, v.modelo, v.tipo, ${GASTO_PERIODO} AS gasto FROM vehiculos v WHERE (?3 IS NULL OR v.id = ?3)`,
    desde, hasta, vehiculoId,
  );
  const salida: FilaComparacion[] = [];
  for (const f of filas) salida.push({ id: f.id, placa: f.placa, modelo: f.modelo, tipo: f.tipo, costo: costoPorKm(await lecturasDelPeriodo(db, f.id, desde, hasta), f.gasto) });
  return ordenarComparacion(salida);
}

/** Gasto por categoría en el período (los servicios cuentan como «Mantenimiento» y los documentos como «Documentos»). */
export async function gastoPorCategoria(db: SQLiteDatabase, desde: string, hasta: string, vehiculoId: number | null = null): Promise<{ categoria: string; total: number }[]> {
  return db.getAllAsync<{ categoria: string; total: number }>(
    `SELECT categoria, ROUND(SUM(total), 2) AS total FROM (
       SELECT categoria, monto AS total FROM gastos WHERE fecha BETWEEN ?1 AND ?2 AND (?3 IS NULL OR vehiculo_id = ?3)
       UNION ALL SELECT 'mantenimiento', costo FROM servicios WHERE costo > 0 AND fecha BETWEEN ?1 AND ?2 AND (?3 IS NULL OR vehiculo_id = ?3)
       UNION ALL SELECT 'documentos', costo FROM documentos WHERE costo > 0 AND substr(COALESCE(creado, vence), 1, 10) BETWEEN ?1 AND ?2 AND (?3 IS NULL OR vehiculo_id = ?3)
     ) GROUP BY categoria HAVING total > 0 ORDER BY total DESC`,
    desde, hasta, vehiculoId,
  );
}

/** Gasto y km recorridos por mes (AAAA-MM) para los gráficos de estadísticas. */
export async function resumenMensual(db: SQLiteDatabase, desde: string, hasta: string, vehiculoId: number | null = null): Promise<{ mes: string; gasto: number; km: number }[]> {
  const gastos = await db.getAllAsync<{ mes: string; total: number }>(
    `SELECT mes, ROUND(SUM(total), 2) AS total FROM (
       SELECT substr(fecha, 1, 7) AS mes, monto AS total FROM gastos WHERE fecha BETWEEN ?1 AND ?2 AND (?3 IS NULL OR vehiculo_id = ?3)
       UNION ALL SELECT substr(fecha, 1, 7), costo FROM servicios WHERE fecha BETWEEN ?1 AND ?2 AND (?3 IS NULL OR vehiculo_id = ?3)
     ) GROUP BY mes`,
    desde, hasta, vehiculoId,
  );
  // Km por mes: diferencia entre la lectura más alta y la más baja de cada vehículo en el mes.
  const km = await db.getAllAsync<{ mes: string; km: number }>(
    `SELECT mes, SUM(recorrido) AS km FROM (
       SELECT substr(fecha, 1, 7) AS mes, vehiculo_id, MAX(km) - MIN(km) AS recorrido FROM lecturas
       WHERE fecha BETWEEN ?1 AND ?2 AND (?3 IS NULL OR vehiculo_id = ?3) GROUP BY mes, vehiculo_id
     ) GROUP BY mes`,
    desde, hasta, vehiculoId,
  );
  const meses = new Set([...gastos.map((g) => g.mes), ...km.map((k) => k.mes)]);
  return [...meses].sort().map((mes) => ({ mes, gasto: gastos.find((g) => g.mes === mes)?.total ?? 0, km: km.find((k) => k.mes === mes)?.km ?? 0 }));
}
