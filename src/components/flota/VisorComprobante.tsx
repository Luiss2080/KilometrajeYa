import { Image, View } from 'react-native';

import { useDisposicion } from '../../ui/responsivo';
import { HojaBase } from '../ui';

/** Muestra la foto del comprobante (o del tablero) en una hoja inferior. */
export function VisorComprobante({ foto, titulo, onCerrar }: { foto: string | null; titulo: string; onCerrar: () => void }) {
  const { alto } = useDisposicion();
  return (
    <HojaBase visible={!!foto} titulo={titulo} onCerrar={onCerrar} textoCerrar="Cerrar">
      <View className="rounded-boton overflow-hidden bg-fondo dark:bg-noche-fondo items-center">
        {foto ? <Image source={{ uri: foto }} style={{ width: '100%', height: Math.min(520, alto * 0.6) }} resizeMode="contain" accessibilityLabel={titulo} /> : null}
      </View>
    </HojaBase>
  );
}
