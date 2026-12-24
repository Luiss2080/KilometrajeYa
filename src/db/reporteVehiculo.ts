import type { SQLiteDatabase } from 'expo-sqlite';

import type { Rango } from '../lib/periodos';
import type { DatosReporteVehiculo } from '../lib/reportePdf';
import { listarGastos } from './gastos';
import { listarServicios } from './planes';
import { compararFlota } from './reportes';
import { resumenFlota } from './resumen';
import { obtenerVehiculo } from './vehiculos';

/** Junta los datos del reporte PDF de un vehículo para un período. */
export async function datosReporteVehiculo(db: SQLiteDatabase, id: number, rango: Rango, hoy: string): Promise<DatosReporteVehiculo | null> {
  const v = await obtenerVehiculo(db, id);
  if (!v) return null;
  const [resumen, servicios, gastos, comparacion] = await Promise.all([
    resumenFlota(db, hoy, id),
    listarServicios(db, id),
    listarGastos(db, { vehiculoId: id, desde: rango.desde, hasta: rango.hasta }),
    compararFlota(db, rango.desde, rango.hasta, id),
  ]);
  return {
    flota: resumen.flota.nombre,
    hoy,
    periodo: rango,
    vehiculo: v,
    costo: comparacion[0].costo,
    alertas: resumen.alertas,
    documentos: resumen.documentos,
    servicios: servicios.filter((s) => s.fecha >= rango.desde && s.fecha <= rango.hasta),
    gastos,
  };
}
