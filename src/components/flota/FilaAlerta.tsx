import { View } from 'react-native';

import type { Alerta } from '../../db/tipos';
import { textoTarea } from '../../lib/catalogo';
import { fechaCorta } from '../../lib/fechas';
import { miles, textoFaltante } from '../../lib/mantenimiento';
import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';
import { BarraAvance } from './BarraAvance';
import { ChipAlerta } from './ChipAlerta';
import { Miniatura } from './Miniatura';

/** Fila de un servicio del plan: tarea, vehículo, cuánto falta (km y/o tiempo) y barra del intervalo usado. */
export function FilaAlerta({ a, onPress, conPlaca = true }: { a: Alerta; onPress?: () => void; conPlaca?: boolean }) {
  const intervalo = [a.cada_km ? `cada ${miles(a.cada_km)} km` : null, a.cada_meses ? `cada ${a.cada_meses} ${a.cada_meses === 1 ? 'mes' : 'meses'}` : null].filter(Boolean).join(' o ');
  const proximo = [a.e.proximoKm ? `${miles(a.e.proximoKm)} km` : null, a.e.proximaFecha ? fechaCorta(a.e.proximaFecha) : null].filter(Boolean).join(' · ');
  return (
    <Pulsa onPress={onPress} disabled={!onPress} accessibilityLabel={`${textoTarea(a.tarea)}${conPlaca ? ` de ${a.placa}` : ''}: ${textoFaltante(a.e)}`} className="py-[12px]">
      <View className="flex-row items-center gap-[12px]">
        <Miniatura catalogo="servicio" clave={a.tarea} tamano={50} />
        <View className="flex-1 min-w-[0px] gap-[4px]">
          <View className="flex-row items-center justify-between gap-[8px]">
            <Text className="shrink text-[15px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
              {conPlaca ? `${a.placa} · ` : ''}
              {textoTarea(a.tarea)}
            </Text>
            <ChipAlerta estado={a.e.estado} />
          </View>
          <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
            {textoFaltante(a.e)}
            {proximo ? ` · toca a los ${proximo}` : ''}
          </Text>
          <BarraAvance avance={a.e.avance} estado={a.e.estado} />
          <Text className="text-[11.5px] text-gris dark:text-noche-gris">{intervalo || 'Sin intervalo'}</Text>
        </View>
      </View>
    </Pulsa>
  );
}
