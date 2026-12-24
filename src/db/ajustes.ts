import type { SQLiteDatabase } from 'expo-sqlite';

import { MARGENES_BASE, type Margenes } from '../lib/mantenimiento';
import { PLANTILLA_BASE } from '../lib/mensajes';

export async function obtenerAjuste(db: SQLiteDatabase, clave: string): Promise<string | null> {
  const f = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', clave);
  return f?.valor ?? null;
}

export async function guardarAjuste(db: SQLiteDatabase, clave: string, valor: string): Promise<void> {
  await db.runAsync('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', clave, valor);
}

export type DatosFlota = {
  nombre: string;
  telefono: string;
  plantilla: string;
  /** Avisos locales del teléfono encendidos. */
  avisos: boolean;
  /** Días antes del vencimiento (documentos y servicios por fecha) en que llega el aviso. */
  diasAviso: number;
  /** Km antes del límite en que un servicio pasa a «próximo». */
  margenKm: number;
};

export async function datosFlota(db: SQLiteDatabase, nombrePorDefecto = 'Mi flota'): Promise<DatosFlota> {
  const filas = await db.getAllAsync<{ clave: string; valor: string }>("SELECT clave, valor FROM ajustes WHERE clave LIKE 'flota_%'");
  const m = Object.fromEntries(filas.map((f) => [f.clave, f.valor]));
  const numero = (v: string | undefined, base: number) => (v && Number.isFinite(Number(v)) ? Number(v) : base);
  return {
    nombre: m.flota_nombre || nombrePorDefecto,
    telefono: m.flota_telefono ?? '',
    plantilla: m.flota_plantilla || PLANTILLA_BASE,
    avisos: m.flota_avisos !== '0',
    diasAviso: numero(m.flota_dias_aviso, 30),
    margenKm: numero(m.flota_margen_km, MARGENES_BASE.km),
  };
}

/** Márgenes con que una alerta pasa a «próximo» (los servicios por fecha usan la mitad de los días de los documentos). */
export function margenesDe(f: DatosFlota): Margenes {
  return { km: f.margenKm, dias: Math.max(7, Math.round(f.diasAviso / 2)) };
}

export async function guardarDatosFlota(db: SQLiteDatabase, d: DatosFlota): Promise<void> {
  await db.withTransactionAsync(async () => {
    await guardarAjuste(db, 'flota_nombre', d.nombre.trim());
    await guardarAjuste(db, 'flota_telefono', d.telefono.trim());
    await guardarAjuste(db, 'flota_plantilla', d.plantilla.trim());
    await guardarAjuste(db, 'flota_avisos', d.avisos ? '1' : '0');
    await guardarAjuste(db, 'flota_dias_aviso', String(d.diasAviso));
    await guardarAjuste(db, 'flota_margen_km', String(d.margenKm));
  });
}
