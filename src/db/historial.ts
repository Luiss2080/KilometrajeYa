import type { SQLiteDatabase } from 'expo-sqlite';

export type TipoEvento = 'lectura' | 'servicio' | 'gasto' | 'documento';

export interface Evento {
  tipo: TipoEvento;
  id: number;
  vehiculo_id: number;
  placa: string;
  fecha: string;
  /** Tarea, categoría o tipo de documento. */
  clave: string;
  km: number | null;
  monto: number | null;
  detalle: string | null;
  comprobante: number;
}

/** Historial unificado de la flota (o de un vehículo): lecturas, servicios, gastos y documentos, con costos y comprobantes. */
export function listarHistorial(db: SQLiteDatabase, vehiculoId: number | null, tipos: TipoEvento[] | null = null, limite = 400): Promise<Evento[]> {
  const t = tipos?.length ? tipos : ['lectura', 'servicio', 'gasto', 'documento'];
  return db.getAllAsync<Evento>(
    `SELECT * FROM (
       SELECT 'lectura' AS tipo, l.id, l.vehiculo_id, v.placa, l.fecha, 'lectura' AS clave, l.km, NULL AS monto, l.nota AS detalle, (l.foto_uri IS NOT NULL) AS comprobante FROM lecturas l JOIN vehiculos v ON v.id = l.vehiculo_id
       UNION ALL SELECT 'servicio', s.id, s.vehiculo_id, v.placa, s.fecha, s.tipo, s.km, s.costo, COALESCE(s.taller, s.nota), (s.comprobante IS NOT NULL) FROM servicios s JOIN vehiculos v ON v.id = s.vehiculo_id
       UNION ALL SELECT 'gasto', g.id, g.vehiculo_id, v.placa, g.fecha, g.categoria, g.km, g.monto, g.nota, (g.comprobante IS NOT NULL) FROM gastos g JOIN vehiculos v ON v.id = g.vehiculo_id
       UNION ALL SELECT 'documento', d.id, d.vehiculo_id, v.placa, substr(COALESCE(d.creado, d.vence), 1, 10), d.tipo, NULL, d.costo, 'Vence ' || d.vence, (d.comprobante IS NOT NULL) FROM documentos d JOIN vehiculos v ON v.id = d.vehiculo_id
     ) WHERE (? IS NULL OR vehiculo_id = ?) AND tipo IN (${t.map(() => '?').join(', ')})
     ORDER BY fecha DESC, tipo, id DESC LIMIT ?`,
    vehiculoId, vehiculoId, ...t, limite,
  );
}

/** Imagen de comprobante de un evento (se carga aparte: las fotos pesan). */
export async function comprobanteDe(db: SQLiteDatabase, tipo: TipoEvento, id: number): Promise<string | null> {
  const sql = {
    lectura: 'SELECT foto_uri AS c FROM lecturas WHERE id = ?',
    servicio: 'SELECT comprobante AS c FROM servicios WHERE id = ?',
    gasto: 'SELECT comprobante AS c FROM gastos WHERE id = ?',
    documento: 'SELECT comprobante AS c FROM documentos WHERE id = ?',
  }[tipo];
  return (await db.getFirstAsync<{ c: string | null }>(sql, id))?.c ?? null;
}
