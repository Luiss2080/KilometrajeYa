import type { SQLiteDatabase } from 'expo-sqlite';

import { costoPorKm } from '../lib/costos';
import { rangoPeriodo, type ClavePeriodo } from '../lib/periodos';
import { esFavorito } from './favoritos';
import { lecturasDelPeriodo, listarLecturas } from './lecturas';
import { listarServicios } from './planes';
import { compararFlota } from './reportes';
import { resumenFlota } from './resumen';
import { obtenerVehiculo } from './vehiculos';

/** Todo lo que muestra la ficha del vehículo en una sola carga. */
export async function cargarDetalleVehiculo(db: SQLiteDatabase, id: number, cuentaId: number, hoy: string, periodo: ClavePeriodo = '90') {
  const vehiculo = await obtenerVehiculo(db, id);
  if (!vehiculo) return null;
  const rango = rangoPeriodo(periodo, hoy);
  const [resumen, lecturas, servicios, favorito, comparacion, tramo] = await Promise.all([
    resumenFlota(db, hoy, id),
    listarLecturas(db, id, 5),
    listarServicios(db, id),
    esFavorito(db, cuentaId, id),
    compararFlota(db, rango.desde, rango.hasta, id),
    lecturasDelPeriodo(db, id, rango.desde, rango.hasta),
  ]);
  const costo = comparacion[0]?.costo ?? costoPorKm(tramo, 0);
  return { vehiculo, resumen, lecturas, servicios, favorito, costo, rango };
}

export type DetalleVehiculo = NonNullable<Awaited<ReturnType<typeof cargarDetalleVehiculo>>>;
