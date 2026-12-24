/**
 * Tokens de diseño de KilometrajeYa con las medidas de CrucePass: radios 24 / 18 / 999,
 * sombra suave 0 4 16 al 7 % y degradados de marca (esmeralda #10B981) para íconos y botones.
 */
export const colores = {
  profundo: '#064E3B',
  oscuro: '#047857',
  secundario: '#059669',
  primario: '#10B981',
  acento: '#F97316',
  acentoOscuro: '#C2410C',
  exito: '#16A34A',
  exitoOscuro: '#15803D',
  aviso: '#F59E0B',
  avisoOscuro: '#92400E',
  peligro: '#DC2626',
  fondo: '#F0FDF7',
  tinta: '#0F172A',
  gris: '#5F6F86',
  linea: '#E2E8F0',
  blanco: '#FFFFFF',
  marcaClaro: '#D1FAE5',
  marcaSuave: '#ECFDF5',
  bordeMarca: '#A7F3D0',
} as const;

export const radios = {
  tarjeta: 24,
  boton: 18,
  campo: 16,
  icono: 14,
  pildora: 999,
} as const;

export const espacios = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
} as const;

/** Sombra de las hojas y tarjetas: 0 4 16 #0F172A al 7 %. */
export const sombra = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Degradados de marca (de arriba a la izquierda a abajo a la derecha). */
export const degradados = {
  icono: [colores.primario, colores.secundario] as const,
  iconoOscuro: [colores.secundario, colores.profundo] as const,
  boton: [colores.profundo, colores.oscuro, colores.primario] as const,
  acento: ['#FB923C', '#EA580C'] as const,
  exito: ['#4ADE80', '#16A34A'] as const,
  peligro: ['#F87171', '#DC2626'] as const,
  barra: ['#064E3B', '#022C22'] as const,
  cabecera: ['rgba(6,78,59,0.97)', 'rgba(4,120,87,0.80)', 'rgba(16,185,129,0.05)'] as const,
};

export const tipografia = {
  titulo: { fontSize: 22, fontWeight: '800' as const },
  seccion: { fontSize: 17, fontWeight: '800' as const },
  cuerpo: { fontSize: 14, fontWeight: '400' as const },
  nota: { fontSize: 12, fontWeight: '400' as const },
};
