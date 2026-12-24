/** Avisos dentro de la app (la campana del inicio). Se arman a partir del estado de la base. */
import { textoDocumento, textoTarea } from './catalogo';
import { fechaCorta } from './fechas';
import { textoFaltante, type EstadoPlan } from './mantenimiento';

export type TipoAviso = 'mantenimiento' | 'documento' | 'reclamo';

export interface NuevoAviso {
  /** Única: el mismo hecho nunca genera dos avisos. */
  clave: string;
  /** 'flota', `vehiculo:<id>` o `cuenta:<id>`. */
  para: string;
  tipo: TipoAviso;
  titulo: string;
  mensaje: string;
  ruta: string | null;
}

export const PARA_FLOTA = 'flota';
export const paraVehiculo = (id: number) => `vehiculo:${id}`;

type AlertaAviso = { id: number; vehiculo_id: number; placa: string; tarea: string; ultima_fecha: string | null; e: EstadoPlan };
type DocumentoAviso = { id: number; vehiculo_id: number; placa: string; tipo: string; vence: string; estado: 'vencido' | 'proximo' | 'al-dia' };
type ReclamoAviso = { id: number; asunto: string; estado: string; actualizado: string; cuenta_id: number };

/** Servicios próximos o vencidos: uno por estado y por ciclo (al registrar el servicio empieza otro ciclo). */
export function avisosDeMantenimiento(alertas: AlertaAviso[]): NuevoAviso[] {
  const salida: NuevoAviso[] = [];
  for (const a of alertas) {
    if (a.e.estado === 'al-dia') continue;
    const vencido = a.e.estado === 'vencido';
    const titulo = `${vencido ? 'Servicio vencido' : 'Servicio próximo'}: ${a.placa}`;
    const mensaje = `${textoTarea(a.tarea)} · ${textoFaltante(a.e)}`;
    const clave = `plan-${a.e.estado}:${a.id}:${a.ultima_fecha ?? ''}`;
    const ruta = `/vehiculo/${a.vehiculo_id}`;
    salida.push({ clave, para: PARA_FLOTA, tipo: 'mantenimiento', titulo, mensaje, ruta });
    salida.push({ clave: `${clave}:v`, para: paraVehiculo(a.vehiculo_id), tipo: 'mantenimiento', titulo, mensaje, ruta });
  }
  return salida;
}

/** Documentos por vencer o vencidos (HU-03). */
export function avisosDeDocumentos(docs: DocumentoAviso[]): NuevoAviso[] {
  const salida: NuevoAviso[] = [];
  for (const d of docs) {
    if (d.estado === 'al-dia') continue;
    const titulo = `${d.estado === 'vencido' ? 'Documento vencido' : 'Documento por vencer'}: ${d.placa}`;
    const mensaje = `${textoDocumento(d.tipo)} · vence el ${fechaCorta(d.vence)}`;
    const clave = `doc-${d.estado}:${d.id}`;
    salida.push({ clave, para: PARA_FLOTA, tipo: 'documento', titulo, mensaje, ruta: '/documentos' });
    salida.push({ clave: `${clave}:v`, para: paraVehiculo(d.vehiculo_id), tipo: 'documento', titulo, mensaje, ruta: `/vehiculo/${d.vehiculo_id}` });
  }
  return salida;
}

export const TEXTO_RECLAMO: Record<string, string> = { abierto: 'Recibido', revision: 'En revisión', resuelto: 'Resuelto' };

/** Reclamos: uno nuevo avisa al encargado; el cambio de estado avisa a quien lo hizo. */
export function avisosDeReclamos(reclamos: ReclamoAviso[]): NuevoAviso[] {
  return reclamos.map((r) =>
    r.estado === 'abierto'
      ? { clave: `reclamo-nuevo:${r.id}`, para: PARA_FLOTA, tipo: 'reclamo' as const, titulo: 'Reclamo nuevo', mensaje: r.asunto, ruta: `/reclamo/${r.id}` }
      : { clave: `reclamo-${r.estado}:${r.id}:${r.actualizado}`, para: `cuenta:${r.cuenta_id}`, tipo: 'reclamo' as const, titulo: `Tu reclamo: ${TEXTO_RECLAMO[r.estado] ?? r.estado}`, mensaje: r.asunto, ruta: `/reclamo/${r.id}` },
  );
}
