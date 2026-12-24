import type { SQLiteDatabase } from 'expo-sqlite';

import { estadoDocumento } from '../lib/documentos';
import type { EstadoAlerta } from '../lib/mantenimiento';
import { datosFlota, margenesDe, type DatosFlota } from './ajustes';
import { listarDocumentos } from './documentos';
import { listarAlertas } from './planes';
import type { Alerta, DocumentoLista } from './tipos';

export type DocumentoEstado = DocumentoLista & { estado: EstadoAlerta; faltanDias: number };
export type EstadoVehiculo = { estado: EstadoAlerta; pendientes: number };

export interface ResumenFlota {
  flota: DatosFlota;
  alertas: Alerta[];
  documentos: DocumentoEstado[];
  /** Peor estado de cada vehículo (servicios y documentos) y cuántas cosas tiene pendientes. */
  porVehiculo: Map<number, EstadoVehiculo>;
  vencidos: number;
  proximos: number;
}

/** Junta alertas de mantenimiento y documentos con su estado (HU-02 y HU-03) en una sola carga. */
export async function resumenFlota(db: SQLiteDatabase, hoy: string, vehiculoId: number | null = null): Promise<ResumenFlota> {
  const flota = await datosFlota(db);
  const [alertas, docs] = await Promise.all([listarAlertas(db, hoy, margenesDe(flota), vehiculoId), listarDocumentos(db, vehiculoId)]);
  const documentos = docs.map((d) => ({ ...d, ...estadoDocumento(d.vence, hoy, flota.diasAviso) }));
  const porVehiculo = new Map<number, EstadoVehiculo>();
  const sumar = (id: number, estado: EstadoAlerta) => {
    const previo = porVehiculo.get(id) ?? { estado: 'al-dia' as EstadoAlerta, pendientes: 0 };
    const peor = previo.estado === 'vencido' || estado === 'vencido' ? 'vencido' : previo.estado === 'proximo' || estado === 'proximo' ? 'proximo' : 'al-dia';
    porVehiculo.set(id, { estado: peor, pendientes: previo.pendientes + (estado === 'al-dia' ? 0 : 1) });
  };
  for (const a of alertas) sumar(a.vehiculo_id, a.e.estado);
  for (const d of documentos) sumar(d.vehiculo_id, d.estado);
  const todos = [...alertas.map((a) => a.e.estado), ...documentos.map((d) => d.estado)];
  return { flota, alertas, documentos, porVehiculo, vencidos: todos.filter((e) => e === 'vencido').length, proximos: todos.filter((e) => e === 'proximo').length };
}
