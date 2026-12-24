import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { VehiculoLista } from '../../db/tipos';
import { textoTipoVehiculo } from '../../lib/catalogo';
import { hoyISO, relativo } from '../../lib/fechas';
import type { EstadoAlerta } from '../../lib/mantenimiento';
import { miles } from '../../lib/mantenimiento';
import { colores } from '../../ui/tokens';
import { useTema } from '../../ui/tema';
import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';
import { ChipAlerta } from './ChipAlerta';
import { Miniatura } from './Miniatura';

type Props = { v: VehiculoLista; estado?: EstadoAlerta; pendientes?: number; onPress: () => void; onLongPress?: () => void; favorito?: boolean };

/** Fila de un vehículo: ilustración del tipo (o su foto), placa, modelo, km y el peor estado de sus alertas. */
export function FilaVehiculo({ v, estado, pendientes = 0, onPress, onLongPress, favorito }: Props) {
  const { c } = useTema();
  const hoy = hoyISO();
  return (
    <Pulsa onPress={onPress} onLongPress={onLongPress} delayLongPress={350} accessibilityLabel={`${v.placa}, ${v.modelo ?? textoTipoVehiculo(v.tipo)}, ${miles(v.km_actual)} kilómetros`} className="py-[12px]">
      <View className="flex-row items-center gap-[12px]">
        <Miniatura clave={v.tipo} foto={v.foto} tamano={56} />
        <View className="flex-1 min-w-[0px] gap-[3px]">
          <View className="flex-row items-center gap-[6px]">
            <Text className="shrink text-[16px] font-extrabold text-tinta dark:text-noche-tinta tracking-[0.5px]" numberOfLines={1}>
              {v.placa}
            </Text>
            {favorito ? <Ionicons name="star" size={15} color={colores.acento} accessibilityLabel="Favorito" /> : null}
            {v.alias ? (
              <Text className="shrink text-[12.5px] font-bold text-oscuro dark:text-noche-marca" numberOfLines={1}>
                {v.alias}
              </Text>
            ) : null}
          </View>
          <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
            {[v.modelo ?? textoTipoVehiculo(v.tipo), v.anio, v.conductor].filter(Boolean).join(' · ')}
          </Text>
          <View className="flex-row items-center gap-[6px] flex-wrap mt-[2px]">
            {estado ? <ChipAlerta estado={estado} texto={estado !== 'al-dia' && pendientes > 1 ? `${pendientes} pendientes` : undefined} /> : null}
            <Text className="text-[12px] text-gris dark:text-noche-gris shrink" numberOfLines={1}>
              {miles(v.km_actual)} km{v.ultima_lectura ? ` · ${relativo(v.ultima_lectura, hoy).toLowerCase()}` : ''}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.gris} />
      </View>
    </Pulsa>
  );
}
