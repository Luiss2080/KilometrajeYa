import { View } from 'react-native';

import type { VehiculoLista } from '../../db/tipos';
import { Chips } from '../ui';
import { Text } from '../ui/Texto';

type Props = { vehiculos: VehiculoLista[]; valor: string; onCambiar: (id: string) => void; error?: string; etiqueta?: string };

/** Elegir el vehículo por su placa (chips que pasan de línea). Con uno solo, queda fijo. */
export function SelectorVehiculo({ vehiculos, valor, onCambiar, error, etiqueta = 'Vehículo' }: Props) {
  return (
    <View style={{ gap: 6 }}>
      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta ml-[4px]">{etiqueta}</Text>
      <Chips etiqueta={etiqueta} opciones={vehiculos.map((v) => ({ valor: String(v.id), texto: v.alias ? `${v.placa} · ${v.alias}` : v.placa, icono: 'car' as const }))} valor={valor || null} onCambiar={onCambiar} />
      {error ? <Text className="text-peligro dark:text-noche-peligro text-[12.5px] font-semibold ml-[12px]">{error}</Text> : null}
    </View>
  );
}
