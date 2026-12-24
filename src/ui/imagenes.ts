/**
 * Catálogo central de imágenes de la app. Las pantallas importan desde aquí y nunca
 * con `require` sueltos, así cambiar una imagen es tocar una sola línea.
 * Prompts y medidas: docs/IMAGENES-CODEX.md.
 */
import type { CategoriaGasto, TareaServicio, TipoDocumento, TipoVehiculo } from '../lib/catalogo';

export const marca = {
  icono: require('../../assets/images/marca/app-icon.png'),
};

export const cabeceras = {
  login: require('../../assets/images/cabeceras/cabecera-login.png'),
  proporcionLogin: 1536 / 977,
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  proporcionPie: 1536 / 466,
  inicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  proporcionInicio: 1536 / 685,
};

/** Franja de ondas para el encabezado del reporte PDF (1200×300, transparente). */
export const reporteMarca = require('../../assets/images/ilustraciones/reporte-marca.png');

/** Ilustraciones de estado vacío (640×640, fondo transparente). */
export const vacios = {
  vehiculos: require('../../assets/images/vacios/vacio-vehiculos.png'),
  lecturas: require('../../assets/images/vacios/vacio-lecturas.png'),
  servicios: require('../../assets/images/vacios/vacio-servicios.png'),
  alDia: require('../../assets/images/vacios/vacio-al-dia.png'),
  documentos: require('../../assets/images/vacios/vacio-documentos.png'),
  gastos: require('../../assets/images/vacios/vacio-gastos.png'),
  busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
  equipo: require('../../assets/images/vacios/vacio-equipo.png'),
  error: require('../../assets/images/vacios/vacio-error.png'),
  notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
  favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
  ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  reporte: require('../../assets/images/vacios/vacio-reporte.png'),
};

/** Bienvenida guiada (900×600, transparente). */
export const bienvenida = [
  require('../../assets/images/ilustraciones/onboarding-1.png'),
  require('../../assets/images/ilustraciones/onboarding-2.png'),
  require('../../assets/images/ilustraciones/onboarding-3.png'),
] as const;
export const proporcionBienvenida = 900 / 600;

/** Catálogo (512×512, transparente). */
export const tiposVehiculo: Record<TipoVehiculo, number> = {
  auto: require('../../assets/images/tipos/auto.png'),
  camioneta: require('../../assets/images/tipos/camioneta.png'),
  moto: require('../../assets/images/tipos/moto.png'),
  camion: require('../../assets/images/tipos/camion.png'),
  furgoneta: require('../../assets/images/tipos/furgoneta.png'),
};

export const servicios: Record<TareaServicio, number> = {
  aceite: require('../../assets/images/servicios/aceite.png'),
  frenos: require('../../assets/images/servicios/frenos.png'),
  llantas: require('../../assets/images/servicios/llantas.png'),
  filtro: require('../../assets/images/servicios/filtro.png'),
  bateria: require('../../assets/images/servicios/bateria.png'),
  revision: require('../../assets/images/servicios/revision.png'),
  otro: require('../../assets/images/servicios/otro.png'),
};

export const documentos: Record<TipoDocumento, number> = {
  seguro: require('../../assets/images/documentos/seguro.png'),
  'revision-tecnica': require('../../assets/images/documentos/revision-tecnica.png'),
  permiso: require('../../assets/images/documentos/permiso.png'),
  licencia: require('../../assets/images/documentos/licencia.png'),
};

export const categorias: Record<CategoriaGasto, number> = {
  combustible: require('../../assets/images/categorias/combustible.png'),
  reparacion: require('../../assets/images/categorias/reparacion.png'),
  repuestos: require('../../assets/images/categorias/repuestos.png'),
  lavado: require('../../assets/images/categorias/lavado.png'),
  peaje: require('../../assets/images/categorias/peaje.png'),
  parqueo: require('../../assets/images/categorias/parqueo.png'),
  multa: require('../../assets/images/categorias/multa.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export type Catalogo = 'vehiculo' | 'servicio' | 'documento' | 'categoria';

/** Imagen de un elemento del catálogo; si la clave no existe, la de «otro». */
export function imagenDe(catalogo: Catalogo, clave: string): number {
  if (catalogo === 'vehiculo') return tiposVehiculo[clave as TipoVehiculo] ?? tiposVehiculo.furgoneta;
  if (catalogo === 'servicio') return servicios[clave as TareaServicio] ?? servicios.otro;
  if (catalogo === 'documento') return documentos[clave as TipoDocumento] ?? documentos.permiso;
  // Los servicios y documentos aparecen como categorías en las estadísticas.
  if (clave === 'mantenimiento') return servicios.revision;
  if (clave === 'documentos') return documentos.seguro;
  return categorias[clave as CategoriaGasto] ?? categorias.otros;
}
