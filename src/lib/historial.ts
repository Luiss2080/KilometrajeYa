import { textoCategoria, textoDocumento, textoTarea } from './catalogo';
import { fechaConDia } from './fechas';
import { formatearMonto } from './format';
import { miles } from './mantenimiento';
import { sinTildes } from './texto';

/** Evento del historial unificado (lecturas, servicios, gastos y documentos). */
export type EventoHistorial = { tipo: 'lectura' | 'servicio' | 'gasto' | 'documento'; clave: string; placa: string; fecha: string; km: number | null; monto: number | null; detalle: string | null };

/** Título legible de un evento: «Cambio de aceite», «Combustible», «Seguro obligatorio» o «Lectura del tablero». */
export function tituloEvento(e: Pick<EventoHistorial, 'tipo' | 'clave'>): string {
  if (e.tipo === 'lectura') return 'Lectura del tablero';
  if (e.tipo === 'servicio') return textoTarea(e.clave);
  if (e.tipo === 'gasto') return textoCategoria(e.clave);
  return `${textoDocumento(e.clave)} (renovación)`;
}

/** Filtra por texto (placa, título o detalle, sin importar tildes). */
export function filtrarEventos<T extends EventoHistorial>(eventos: T[], busqueda: string): T[] {
  const q = sinTildes(busqueda.trim());
  if (!q) return eventos;
  return eventos.filter((e) => sinTildes(`${e.placa} ${tituloEvento(e)} ${e.detalle ?? ''}`).includes(q));
}

/** Agrupa una lista ya ordenada por fecha con un título por día («Hoy», «Ayer» o la fecha con el día). */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[], hoy: string, ayer: string): { titulo: string; fecha: string; items: T[] }[] {
  const grupos: { titulo: string; fecha: string; items: T[] }[] = [];
  for (const item of lista) {
    const fecha = item.fecha.slice(0, 10);
    let g = grupos[grupos.length - 1];
    if (!g || g.fecha !== fecha) {
      const titulo = fecha === hoy ? 'Hoy' : fecha === ayer ? 'Ayer' : fechaConDia(fecha).replace(/^./, (c) => c.toUpperCase());
      g = { titulo, fecha, items: [] };
      grupos.push(g);
    }
    g.items.push(item);
  }
  return grupos;
}

/** Texto plano para compartir el historial filtrado. */
export function textoHistorial(eventos: EventoHistorial[], titulo: string): string {
  const lineas = eventos.map((e) => [e.fecha, e.placa, tituloEvento(e), e.km != null ? `${miles(e.km)} km` : null, e.monto ? formatearMonto(e.monto) : null].filter(Boolean).join(' · '));
  return [titulo, '', ...lineas].join('\n');
}
