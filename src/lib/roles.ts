/** Roles de las cuentas locales y qué puede hacer cada uno. */
export type Rol = 'encargado' | 'mecanico' | 'conductor';

export type Accion =
  | 'gestionarVehiculos'
  | 'registrarLectura'
  | 'registrarServicio'
  | 'registrarGasto'
  | 'gestionarPlanes'
  | 'gestionarDocumentos'
  | 'verCostos'
  | 'verAlertas'
  | 'gestionarEquipo'
  | 'datosFlota'
  | 'respaldo'
  | 'borrar';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  encargado: [
    'gestionarVehiculos',
    'registrarLectura',
    'registrarServicio',
    'registrarGasto',
    'gestionarPlanes',
    'gestionarDocumentos',
    'verCostos',
    'verAlertas',
    'gestionarEquipo',
    'datosFlota',
    'respaldo',
    'borrar',
  ],
  // El mecánico del taller registra servicios, lecturas y repuestos y ajusta los planes; no ve costos de la flota ni la configura.
  mecanico: ['registrarLectura', 'registrarServicio', 'registrarGasto', 'gestionarPlanes', 'verAlertas'],
  // El conductor solo trabaja con su vehículo: carga el km y el combustible, y ve sus alertas.
  conductor: ['registrarLectura', 'registrarGasto', 'verAlertas'],
};

export function puede(rol: Rol, accion: Accion): boolean {
  return PERMISOS[rol].includes(accion);
}

export function etiquetaRol(rol: Rol): string {
  return rol === 'encargado' ? 'Encargado de flota' : rol === 'mecanico' ? 'Mecánico' : 'Conductor';
}

/** Categorías de gasto que puede cargar cada rol (el conductor no carga reparaciones ni multas). */
export function categoriasPermitidas(rol: Rol): string[] | null {
  if (rol === 'conductor') return ['combustible', 'lavado', 'peaje', 'parqueo', 'otros'];
  if (rol === 'mecanico') return ['reparacion', 'repuestos', 'lavado', 'otros'];
  return null;
}
