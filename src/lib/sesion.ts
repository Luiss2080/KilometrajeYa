import { useSyncExternalStore } from 'react';

import { borrar, guardar, leer } from './almacen';
import { puede, type Accion, type Rol } from './roles';

export interface Sesion {
  cuentaId: number;
  usuario: string;
  nombre: string;
  rol: Rol;
  /** Archivo SQLite de la flota. */
  base: string;
  /** Nombre del encargado titular de la flota. */
  titular: string;
  /** Para el conductor: el vehículo que maneja (`vehiculos.id`). */
  vehiculoId: number | null;
}

const CLAVE_RECORDAR = 'kilometrajeya_sesion_recordada';

let actual: Sesion | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

export const sesionActual = () => actual;

export function abrirSesion(s: Sesion) {
  actual = s;
  avisar();
}

export async function cerrarSesion() {
  actual = null;
  await borrar(CLAVE_RECORDAR);
  avisar();
}

/** «Recordarme»: guarda solo el id de la cuenta, nunca la contraseña. */
export async function recordarCuenta(cuentaId: number | null) {
  if (cuentaId === null) await borrar(CLAVE_RECORDAR);
  else await guardar(CLAVE_RECORDAR, String(cuentaId));
}

export async function cuentaRecordada(): Promise<number | null> {
  const v = await leer(CLAVE_RECORDAR).catch(() => null);
  return v ? Number(v) : null;
}

/** Sesión actual reactiva (se actualiza al iniciar o cerrar sesión). */
export function useSesion(): Sesion | null {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => actual,
    () => actual,
  );
}

/** ¿La sesión actual puede hacer esta acción? */
export function usePermiso(accion: Accion): boolean {
  const s = useSesion();
  return s ? puede(s.rol, accion) : false;
}

/** Para filtrar consultas: el conductor solo ve su vehículo; el resto ve toda la flota (null). */
export function filtroVehiculo(s: Sesion | null): number | null {
  if (!s || s.rol !== 'conductor') return null;
  return s.vehiculoId ?? -1;
}
