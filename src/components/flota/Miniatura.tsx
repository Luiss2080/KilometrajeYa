import { Image, View } from 'react-native';

import { imagenDe, type Catalogo } from '../../ui/imagenes';
import { useTema } from '../../ui/tema';

type Props = { catalogo?: Catalogo; clave: string; tamano?: number; fondo?: string; /** Foto propia del vehículo; reemplaza la ilustración. */ foto?: string | null };

/** Ilustración del catálogo (tipo de vehículo, servicio, documento o gasto) dentro de un círculo esmeralda claro. */
export function Miniatura({ catalogo = 'vehiculo', clave, tamano = 52, fondo, foto }: Props) {
  const { c } = useTema();
  return (
    <View
      className="items-center justify-center overflow-hidden border border-borde-marca dark:border-noche-borde"
      style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: fondo ?? c.suave }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {foto ? (
        <Image source={{ uri: foto }} style={{ width: tamano, height: tamano }} resizeMode="cover" />
      ) : (
        <Image source={imagenDe(catalogo, clave)} style={{ width: tamano * 0.84, height: tamano * 0.84 }} resizeMode="contain" />
      )}
    </View>
  );
}
