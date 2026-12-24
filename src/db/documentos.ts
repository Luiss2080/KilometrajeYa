import type { SQLiteDatabase } from 'expo-sqlite';

import { validarDocumento } from '../lib/documentos';
import type { Documento, DocumentoLista } from './tipos';

/** HU-03: documentos vigentes (los renovados quedan en el historial), del que vence antes al último. */
export function listarDocumentos(db: SQLiteDatabase, vehiculoId: number | null = null): Promise<DocumentoLista[]> {
  return db.getAllAsync<DocumentoLista>(
    `SELECT d.*, v.placa, v.modelo FROM documentos d JOIN vehiculos v ON v.id = d.vehiculo_id
     WHERE d.renovado_por IS NULL AND (? IS NULL OR d.vehiculo_id = ?) ORDER BY d.vence`,
    vehiculoId, vehiculoId,
  );
}

/** Historial de un tipo de documento del vehículo (vigente y renovados). */
export function historialDocumento(db: SQLiteDatabase, vehiculoId: number, tipo: string): Promise<Documento[]> {
  return db.getAllAsync<Documento>('SELECT * FROM documentos WHERE vehiculo_id = ? AND tipo = ? ORDER BY vence DESC', vehiculoId, tipo);
}

export function obtenerDocumento(db: SQLiteDatabase, id: number): Promise<DocumentoLista | null> {
  return db.getFirstAsync<DocumentoLista>('SELECT d.*, v.placa, v.modelo FROM documentos d JOIN vehiculos v ON v.id = d.vehiculo_id WHERE d.id = ?', id);
}

export type DatosDocumento = { vehiculo_id: number; tipo: string; vence: string; numero: string | null; costo: number | null; comprobante: string | null };

export const ERROR_DOCUMENTO_REPETIDO = 'Ese vehículo ya tiene ese documento: usa «Renovar»';

export async function crearDocumento(db: SQLiteDatabase, d: DatosDocumento, hoy: string): Promise<number> {
  const error = validarDocumento(d, hoy);
  if (error) throw new Error(error);
  if (await db.getFirstAsync('SELECT id FROM documentos WHERE vehiculo_id = ? AND tipo = ? AND renovado_por IS NULL', d.vehiculo_id, d.tipo)) throw new Error(ERROR_DOCUMENTO_REPETIDO);
  const r = await db.runAsync(
    'INSERT INTO documentos (vehiculo_id, tipo, vencimiento, vence, numero, costo, comprobante, creado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    d.vehiculo_id, d.tipo, d.vence, d.vence, d.numero, d.costo, d.comprobante, new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function editarDocumento(db: SQLiteDatabase, id: number, d: Omit<DatosDocumento, 'vehiculo_id' | 'tipo'>, hoy: string): Promise<void> {
  const error = validarDocumento({ tipo: 'x', ...d }, hoy);
  if (error) throw new Error(error);
  await db.runAsync('UPDATE documentos SET vencimiento = ?, vence = ?, numero = ?, costo = ?, comprobante = ? WHERE id = ?', d.vence, d.vence, d.numero, d.costo, d.comprobante, id);
}

/**
 * RP-03: renovar crea el documento nuevo y deja el anterior como renovado; devuelve el aviso viejo
 * para que la pantalla lo cancele (y programe el del documento nuevo).
 */
export async function renovarDocumento(db: SQLiteDatabase, anteriorId: number, d: Omit<DatosDocumento, 'vehiculo_id' | 'tipo'>, hoy: string): Promise<{ id: number; avisoAnterior: string | null }> {
  const anterior = await obtenerDocumento(db, anteriorId);
  if (!anterior) throw new Error('El documento ya no existe');
  if (anterior.renovado_por) throw new Error('Ese documento ya se renovó');
  const error = validarDocumento({ tipo: anterior.tipo, ...d }, hoy, anterior.vence);
  if (error) throw new Error(error);
  let id = 0;
  await db.withTransactionAsync(async () => {
    id = (
      await db.runAsync(
        'INSERT INTO documentos (vehiculo_id, tipo, vencimiento, vence, numero, costo, comprobante, creado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        anterior.vehiculo_id, anterior.tipo, d.vence, d.vence, d.numero, d.costo, d.comprobante, new Date().toISOString(),
      )
    ).lastInsertRowId;
    await db.runAsync('UPDATE documentos SET renovado_por = ?, aviso_id = NULL WHERE id = ?', id, anteriorId);
  });
  return { id, avisoAnterior: anterior.aviso_id };
}

export async function borrarDocumento(db: SQLiteDatabase, id: number): Promise<string | null> {
  const d = await obtenerDocumento(db, id);
  // Si se borra el vigente, el anterior vuelve a estar vigente.
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE documentos SET renovado_por = NULL WHERE renovado_por = ?', id);
    await db.runAsync('DELETE FROM documentos WHERE id = ?', id);
  });
  return d?.aviso_id ?? null;
}
