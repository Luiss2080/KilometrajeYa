import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { GastoLista } from '../../db/tipos';
import { textoCategoria } from '../../lib/catalogo';
import { formatearMonto } from '../../lib/format';
import { colores } from '../../ui/tokens';
import { Miniatura } from '../flota/Miniatura';
import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';

/** Fila de un gasto: categoría, vehículo, nota y monto; el clip indica que tiene comprobante. */
export function FilaGasto({ g, onPress, conPlaca = true }: { g: GastoLista; onPress: () => void; conPlaca?: boolean }) {
  const detalle = [conPlaca ? g.placa : null, g.litros ? `${String(g.litros).replace('.', ',')} L` : null, g.nota].filter(Boolean).join(' · ');
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${textoCategoria(g.categoria)}${conPlaca ? ` de ${g.placa}` : ''}: ${formatearMonto(g.monto)}`} className="py-[10px]">
      <View className="flex-row items-center gap-[12px]">
        <Miniatura catalogo="categoria" clave={g.categoria} tamano={46} />
        <View className="flex-1 min-w-[0px]">
          <View className="flex-row items-center gap-[6px]">
            <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta shrink" numberOfLines={1}>
              {textoCategoria(g.categoria)}
            </Text>
            {g.comprobante ? <Ionicons name="attach" size={15} color={colores.secundario} accessibilityLabel="Con comprobante" /> : null}
          </View>
          {detalle ? (
            <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
              {detalle}
            </Text>
          ) : null}
        </View>
        <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{formatearMonto(g.monto)}</Text>
      </View>
    </Pulsa>
  );
}
