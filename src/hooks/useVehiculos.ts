import { useSQLiteContext } from 'expo-sqlite';

import { listarVehiculos } from '../db/vehiculos';
import { filtroVehiculo, useSesion } from '../lib/sesion';
import { useDatos } from './useDatos';

/** Vehículos que puede elegir la sesión (el conductor solo ve el suyo). */
export function useVehiculos() {
  const db = useSQLiteContext();
  const filtro = filtroVehiculo(useSesion());
  return useDatos(() => listarVehiculos(db, filtro), [db, filtro]);
}
