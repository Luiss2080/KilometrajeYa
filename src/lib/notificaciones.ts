import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { datosFlota, margenesDe } from '../db/ajustes';
import { listarDocumentos } from '../db/documentos';
import { listarAlertas, marcarAvisado } from '../db/planes';
import { textoDocumento, textoTarea } from './catalogo';
import { fechaAviso } from './documentos';
import { aFecha, hoyISO } from './fechas';
import { textoFaltante } from './mantenimiento';

/**
 * Avisos locales del teléfono (HU-02 y HU-03): documentos y servicios por fecha se programan para el día de aviso;
 * los servicios por km avisan en el momento en que una lectura los deja próximos o vencidos.
 * En el navegador no hay avisos: todo sigue en «Alertas» y en la campana.
 */
const HAY_AVISOS = Platform.OS !== 'web';
const CANAL = 'mantenimiento';

if (HAY_AVISOS) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export type EstadoPermiso = 'concedido' | 'denegado' | 'pendiente' | 'no-disponible';

export async function estadoPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return 'concedido';
    return p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

export async function pedirPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Mantenimiento y vencimientos',
        // eslint-disable-next-line import/namespace -- el enum sí se exporta (export *), el linter no lo resuelve
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const p = await Notifications.requestPermissionsAsync();
    return p.granted ? 'concedido' : p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

/** RP-03: renovar (o borrar) el documento cancela su aviso. */
export async function cancelarAviso(avisoId: string | null | undefined): Promise<void> {
  if (!HAY_AVISOS || !avisoId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(avisoId);
  } catch {
    // el aviso ya no existía
  }
}

async function programar(titulo: string, cuerpo: string, dia: string, ruta: string): Promise<string | null> {
  const fecha = aFecha(dia);
  fecha.setHours(9, 0, 0, 0);
  if (fecha.getTime() <= Date.now()) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title: titulo, body: cuerpo, data: { ruta } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fecha, channelId: CANAL },
  });
}

/**
 * Cancela y vuelve a programar todos los avisos con fecha y lanza los de km que todavía no se avisaron.
 * Se llama al entrar y después de cada cambio. Sin permiso o con avisos apagados solo cancela.
 */
export async function reprogramarAvisos(db: SQLiteDatabase): Promise<number> {
  if (!HAY_AVISOS) return 0;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await db.runAsync('UPDATE documentos SET aviso_id = NULL WHERE aviso_id IS NOT NULL');
    const flota = await datosFlota(db);
    if (!flota.avisos || (await estadoPermiso()) !== 'concedido') return 0;
    const hoy = hoyISO();
    let total = 0;
    for (const d of await listarDocumentos(db)) {
      const id = await programar(`Por vencer: ${textoDocumento(d.tipo)}`, `${d.placa} · vence el ${d.vence.split('-').reverse().join('/')}. Renuévalo a tiempo.`, fechaAviso(d.vence, hoy, flota.diasAviso), `/vehiculo/${d.vehiculo_id}`);
      if (id) {
        await db.runAsync('UPDATE documentos SET aviso_id = ? WHERE id = ?', id, d.id);
        total++;
      }
    }
    for (const a of await listarAlertas(db, hoy, margenesDe(flota))) {
      if (a.e.proximaFecha && a.e.estado === 'al-dia') {
        const dia = fechaAviso(a.e.proximaFecha, hoy, margenesDe(flota).dias);
        if (await programar(`Toca ${textoTarea(a.tarea).toLowerCase()}`, `${a.placa}: ${textoFaltante(a.e)}.`, dia, `/vehiculo/${a.vehiculo_id}`)) total++;
      }
      // Por km no se puede programar: se avisa una vez por estado y por ciclo, apenas pasa.
      const clave = `${a.e.estado}:${a.ultima_fecha ?? ''}`;
      if (a.e.estado !== 'al-dia' && a.avisado !== clave) {
        await Notifications.scheduleNotificationAsync({
          content: { title: `${a.e.estado === 'vencido' ? 'Servicio vencido' : 'Servicio próximo'}: ${a.placa}`, body: `${textoTarea(a.tarea)} · ${textoFaltante(a.e)}`, data: { ruta: `/vehiculo/${a.vehiculo_id}` } },
          trigger: null,
        });
        await marcarAvisado(db, a.id, clave);
      }
    }
    return total;
  } catch {
    return 0; // los avisos nunca deben romper la app (p. ej. Expo Go sin soporte)
  }
}
