/**
 * Tema claro / oscuro. Las clases usan variantes `dark:` (paleta `noche` de tailwind.config.js); lo que va en
 * estilos en línea (fondo de las hojas, color de íconos y gráficos, la pila de navegación) toma los colores de `useTema()`.
 */
import { colorScheme, useColorScheme } from 'nativewind';

import type { ModoTema } from '../lib/preferencias';
import { colores } from './tokens';

export type { ModoTema };

export const MODOS_TEMA: { valor: ModoTema; texto: string; icono: 'sunny' | 'moon' | 'phone-portrait' }[] = [
  { valor: 'claro', texto: 'Claro', icono: 'sunny' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'moon' },
  { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait' },
];

export const PALETAS = {
  claro: {
    fondo: colores.fondo,
    superficie: colores.blanco,
    suave: colores.marcaSuave,
    tenue: colores.marcaClaro,
    borde: colores.bordeMarca,
    tinta: colores.tinta,
    gris: colores.gris,
    linea: colores.linea,
    marca: colores.oscuro,
    peligro: colores.peligro,
  },
  oscuro: {
    fondo: '#061A14',
    superficie: '#0E261F',
    suave: '#14352B',
    tenue: '#1A4436',
    borde: '#245A48',
    tinta: '#E6F5EF',
    gris: '#9CBAAE',
    linea: '#21423A',
    marca: '#6EE7B7',
    peligro: '#FCA5A5',
  },
} as const;

export type Paleta = { [K in keyof (typeof PALETAS)['claro']]: string };

/** Valor que se pasa a NativeWind para cada modo elegido. */
export const esquemaDe = (modo: ModoTema) => (modo === 'claro' ? 'light' : modo === 'oscuro' ? 'dark' : 'system');

/** Aplica el modo a toda la app (clases dark: y useTema). */
export function aplicarTema(modo: ModoTema): void {
  try {
    colorScheme.set(esquemaDe(modo));
  } catch (e) {
    console.error(e);
  }
}

/** Paleta del tema que se ve ahora. */
export function useTema(): { oscuro: boolean; c: Paleta } {
  const { colorScheme: actual } = useColorScheme();
  const oscuro = actual === 'dark';
  return { oscuro, c: oscuro ? PALETAS.oscuro : PALETAS.claro };
}
