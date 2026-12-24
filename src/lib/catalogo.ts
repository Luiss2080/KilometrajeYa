/** Catálogos de la app: tipos de vehículo, servicios de mantenimiento, documentos y categorías de gasto. */
import type { Ionicons } from '@expo/vector-icons';

type Icono = keyof typeof Ionicons.glyphMap;

export type TipoVehiculo = 'auto' | 'camioneta' | 'moto' | 'camion' | 'furgoneta';
export type TareaServicio = 'aceite' | 'frenos' | 'llantas' | 'filtro' | 'bateria' | 'revision' | 'otro';
export type TipoDocumento = 'seguro' | 'revision-tecnica' | 'permiso' | 'licencia';
export type CategoriaGasto = 'combustible' | 'reparacion' | 'repuestos' | 'lavado' | 'peaje' | 'parqueo' | 'multa' | 'otros';

export const TIPOS_VEHICULO: { valor: TipoVehiculo; texto: string; plural: string }[] = [
  { valor: 'furgoneta', texto: 'Furgoneta', plural: 'Furgonetas' },
  { valor: 'camioneta', texto: 'Camioneta', plural: 'Camionetas' },
  { valor: 'auto', texto: 'Auto', plural: 'Autos' },
  { valor: 'moto', texto: 'Moto', plural: 'Motos' },
  { valor: 'camion', texto: 'Camión', plural: 'Camiones' },
];

/**
 * Servicios de mantenimiento con su intervalo sugerido (en km y/o meses). Lo que llegue primero manda.
 * Cada vehículo puede cambiar sus intervalos en su plan.
 */
export const TAREAS: { valor: TareaServicio; texto: string; icono: Icono; cadaKm: number | null; cadaMeses: number | null }[] = [
  { valor: 'aceite', texto: 'Cambio de aceite', icono: 'water', cadaKm: 5000, cadaMeses: 6 },
  { valor: 'frenos', texto: 'Frenos', icono: 'disc', cadaKm: 20000, cadaMeses: 12 },
  { valor: 'llantas', texto: 'Llantas y rotación', icono: 'ellipse-outline', cadaKm: 10000, cadaMeses: null },
  { valor: 'filtro', texto: 'Filtros de aire y combustible', icono: 'funnel', cadaKm: 15000, cadaMeses: 12 },
  { valor: 'bateria', texto: 'Batería', icono: 'battery-charging', cadaKm: null, cadaMeses: 24 },
  { valor: 'revision', texto: 'Revisión general', icono: 'construct', cadaKm: 10000, cadaMeses: 6 },
  { valor: 'otro', texto: 'Otro servicio', icono: 'build', cadaKm: null, cadaMeses: null },
];

/** Documentos con vencimiento y cada cuántos meses se renuevan normalmente. */
export const DOCUMENTOS: { valor: TipoDocumento; texto: string; icono: Icono; meses: number }[] = [
  { valor: 'seguro', texto: 'Seguro obligatorio', icono: 'shield-checkmark', meses: 12 },
  { valor: 'revision-tecnica', texto: 'Revisión técnica', icono: 'clipboard', meses: 12 },
  { valor: 'permiso', texto: 'Permiso de circulación', icono: 'card', meses: 12 },
  { valor: 'licencia', texto: 'Licencia del conductor', icono: 'id-card', meses: 60 },
];

export const CATEGORIAS: { valor: CategoriaGasto; texto: string; icono: Icono }[] = [
  { valor: 'combustible', texto: 'Combustible', icono: 'speedometer' },
  { valor: 'reparacion', texto: 'Reparación', icono: 'hammer' },
  { valor: 'repuestos', texto: 'Repuestos', icono: 'cog' },
  { valor: 'lavado', texto: 'Lavado', icono: 'sparkles' },
  { valor: 'peaje', texto: 'Peaje', icono: 'git-commit' },
  { valor: 'parqueo', texto: 'Parqueo', icono: 'car' },
  { valor: 'multa', texto: 'Multa', icono: 'warning' },
  { valor: 'otros', texto: 'Otros', icono: 'pricetag' },
];

const buscar = <T extends { valor: string }>(lista: T[], v: string | null | undefined) => lista.find((x) => x.valor === v);

export const textoTipoVehiculo = (v: string) => buscar(TIPOS_VEHICULO, v)?.texto ?? 'Vehículo';
export const textoTarea = (v: string) => buscar(TAREAS, v)?.texto ?? (v ? v.charAt(0).toUpperCase() + v.slice(1) : 'Servicio');
export const iconoTarea = (v: string): Icono => buscar(TAREAS, v)?.icono ?? 'build';
export const textoDocumento = (v: string) => buscar(DOCUMENTOS, v)?.texto ?? 'Documento';
export const iconoDocumento = (v: string): Icono => buscar(DOCUMENTOS, v)?.icono ?? 'document-text';
export const textoCategoria = (v: string) => buscar(CATEGORIAS, v)?.texto ?? 'Otros';
export const iconoCategoria = (v: string): Icono => buscar(CATEGORIAS, v)?.icono ?? 'pricetag';
export const mesesDocumento = (v: string) => buscar(DOCUMENTOS, v)?.meses ?? 12;

/** Clave de catálogo para una tarea escrita a mano (la versión base guardaba texto libre). */
export function claveTarea(texto: string): TareaServicio {
  const t = texto.trim().toLowerCase();
  const directa = TAREAS.find((x) => x.valor === t || x.texto.toLowerCase() === t);
  if (directa) return directa.valor;
  if (/aceite|lubric/.test(t)) return 'aceite';
  if (/fren|pastill/.test(t)) return 'frenos';
  if (/llant|neum|rotac|alinea/.test(t)) return 'llantas';
  if (/filtr/.test(t)) return 'filtro';
  if (/bater/.test(t)) return 'bateria';
  if (/revis|mantenim/.test(t)) return 'revision';
  return 'otro';
}
