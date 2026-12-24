import type { SQLiteDatabase } from 'expo-sqlite';

import { contarNoLeidos, destinatarios, sincronizarAvisos } from '../../db/avisos';
import { idsFavoritos } from '../../db/favoritos';
import { compararFlota } from '../../db/reportes';
import { resumenFlota } from '../../db/resumen';
import { listarVehiculos } from '../../db/vehiculos';
import { urgencia } from '../../lib/mantenimiento';
import { rangoPeriodo } from '../../lib/periodos';
import { preferenciasActuales } from '../../lib/preferencias';
import type { Sesion } from '../../lib/sesion';

/** Junta todo lo que muestra la pantalla de inicio en una sola carga. */
export async function cargarInicio(db: SQLiteDatabase, filtro: number | null, hoy: string, sesion: Sesion | null) {
  const para = sesion ? destinatarios(sesion) : [];
  if (preferenciasActuales().avisosApp) await sincronizarAvisos(db, hoy).catch(() => undefined);
  const mes = rangoPeriodo('mes', hoy);
  const [resumen, vehiculos, noLeidos, favoritos, costos] = await Promise.all([
    resumenFlota(db, hoy, filtro),
    listarVehiculos(db, filtro),
    para.length ? contarNoLeidos(db, para) : Promise.resolve(0),
    sesion ? idsFavoritos(db, sesion.cuentaId) : Promise.resolve(new Set<number>()),
    compararFlota(db, mes.desde, mes.hasta, filtro),
  ]);
  const urgentes = resumen.alertas.filter((a) => a.e.estado !== 'al-dia').sort((x, y) => urgencia(x.e) - urgencia(y.e));
  const documentos = resumen.documentos.filter((d) => d.estado !== 'al-dia');
  const gastoMes = costos.reduce((s, f) => s + f.costo.gasto, 0);
  const kmMes = costos.reduce((s, f) => s + f.costo.recorrido, 0);
  return { resumen, vehiculos, noLeidos, urgentes, documentos, gastoMes, kmMes, favoritos: vehiculos.filter((v) => favoritos.has(v.id)) };
}

export type DatosInicio = Awaited<ReturnType<typeof cargarInicio>>;
