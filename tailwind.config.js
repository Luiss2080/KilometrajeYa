/**
 * Tokens de diseño de KilometrajeYa (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/ui/tokens.ts: cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  // Tema oscuro por clase: la persona elige Claro / Oscuro / Sistema en Preferencias (colorScheme.set() de NativeWind).
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        profundo: '#064E3B',
        oscuro: '#047857',
        secundario: '#059669',
        primario: '#10B981',
        acento: { DEFAULT: '#F97316', oscuro: '#C2410C' },
        exito: { DEFAULT: '#16A34A', oscuro: '#15803D' },
        aviso: { DEFAULT: '#F59E0B', oscuro: '#92400E' },
        peligro: { DEFAULT: '#DC2626', claro: '#FEE2E2' },
        fondo: '#F0FDF7',
        tinta: '#0F172A',
        gris: { DEFAULT: '#5F6F86', claro: '#94A3B8' },
        linea: '#E2E8F0',
        'marca-claro': '#D1FAE5',
        'marca-suave': '#ECFDF5',
        'borde-marca': '#A7F3D0',
        // Paleta oscura (variantes dark:). Los mismos valores están en src/ui/tema.ts para los estilos en línea.
        noche: {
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
          'peligro-claro': '#3B1A1E',
          exito: '#123A30',
          'exito-texto': '#6EE7B7',
          aviso: '#3A2E10',
          'aviso-texto': '#FCD34D',
        },
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
      },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 tinta al 7 %.
        hoja: '0 4px 16px rgba(15, 23, 42, 0.07)',
        flotante: '0 6px 16px rgba(15, 23, 42, 0.25)',
      },
      spacing: { xs: '4px', s: '8px', m: '12px', l: '16px', xl: '20px', xxl: '24px' },
    },
  },
  plugins: [],
};
