import type { SQLiteDatabase } from 'expo-sqlite';

import { avisosDeDocumentos, avisosDeMantenimiento, avisosDeReclamos, PARA_FLOTA, paraVehiculo, type NuevoAviso, type TipoAviso } from '../lib/avisos';
import { estadoDocumento } from '../lib/documentos';
import { datosFlota, margenesDe } from './ajustes';
import { listarDocumentos } from './documentos';
import { listarAlertas } from './planes';

export interface Aviso {
  id: number;
  clave: string;
  para: string;
  tipo: TipoAviso;
  titulo: string;
  mensaje: string;
  ruta: string | null;
  creado: string;
  leido: number;
}

/** Destinatarios que ve una sesión: encargado y mecánico ven la flota; el conductor su vehículo; todos lo de su cuenta. */
export function destinatarios(s: { rol: string; vehiculoId: number | null; cuentaId: number }): string[] {
  const propios = [`cuenta:${s.cuentaId}`];
  if (s.rol === 'conductor') return s.vehiculoId ? [paraVehiculo(s.vehiculoId), ...propios] : propios;
  return [PARA_FLOTA, ...propios];
}

async function insertar(db: SQLiteDatabase, avisos: NuevoAviso[], ahora: string): Promise<void> {
  for (const a of avisos) {
    await db.runAsync('INSERT OR IGNORE INTO avisos (clave, para, tipo, titulo, mensaje, ruta, creado) VALUES (?, ?, ?, ?, ?, ?, ?)', a.clave, a.para, a.tipo, a.titulo, a.mensaje, a.ruta, ahora);
  }
}

/** Revisa servicios, documentos y reclamos y agrega los avisos que falten (nunca repite uno). */
export async function sincronizarAvisos(db: SQLiteDatabase, hoy: string, ahora = new Date().toISOString()): Promise<void> {
  const flota = await datosFlota(db);
  const [alertas, docs, reclamos] = await Promise.all([
    listarAlertas(db, hoy, margenesDe(flota)),
    listarDocumentos(db),
    db.getAllAsync<{ id: number; asunto: string; estado: string; actualizado: string; cuenta_id: number }>('SELECT id, asunto, estado, actualizado, cuenta_id FROM reclamos'),
  ]);
  const nuevos = [
    ...avisosDeMantenimiento(alertas),
    ...avisosDeDocumentos(docs.map((d) => ({ ...d, estado: estadoDocumento(d.vence, hoy, flota.diasAviso).estado }))),
    ...avisosDeReclamos(reclamos),
  ];
  await db.withTransactionAsync(() => insertar(db, nuevos, ahora));
}

function lugares(para: string[]) {
  return para.map(() => '?').join(', ');
}

export function listarAvisos(db: SQLiteDatabase, para: string[]): Promise<Aviso[]> {
  return db.getAllAsync<Aviso>(`SELECT * FROM avisos WHERE leido < 2 AND para IN (${lugares(para)}) ORDER BY creado DESC, id DESC LIMIT 200`, ...para);
}

export async function contarNoLeidos(db: SQLiteDatabase, para: string[]): Promise<number> {
  const f = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM avisos WHERE leido = 0 AND para IN (${lugares(para)})`, ...para);
  return f?.n ?? 0;
}

export async function marcarLeido(db: SQLiteDatabase, id: number, leido = true): Promise<void> {
  await db.runAsync('UPDATE avisos SET leido = ? WHERE id = ?', leido ? 1 : 0, id);
}

export async function marcarTodosLeidos(db: SQLiteDatabase, para: string[]): Promise<void> {
  await db.runAsync(`UPDATE avisos SET leido = 1 WHERE leido = 0 AND para IN (${lugares(para)})`, ...para);
}

/** Borra el aviso; la clave queda guardada en `leido = 2` para que no vuelva a aparecer. */
export async function ocultarAviso(db: SQLiteDatabase, id: number): Promise<number> {
  const previo = (await db.getFirstAsync<{ leido: number }>('SELECT leido FROM avisos WHERE id = ?', id))?.leido ?? 0;
  await db.runAsync('UPDATE avisos SET leido = 2 WHERE id = ?', id);
  return previo;
}

/** Deshace `ocultarAviso`. */
export async function restaurarAviso(db: SQLiteDatabase, id: number, leido: number): Promise<void> {
  await db.runAsync('UPDATE avisos SET leido = ? WHERE id = ?', leido, id);
}
