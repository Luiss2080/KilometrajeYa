import { Image, View } from 'react-native';

import type { VehiculoLista } from '../../db/tipos';
import type { EstadoVehiculo } from '../../db/resumen';
import { textoTipoVehiculo } from '../../lib/catalogo';
import { hoyISO, relativo } from '../../lib/fechas';
import { miles } from '../../lib/mantenimiento';
import { tiposVehiculo } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { ChipAlerta } from '../flota/ChipAlerta';
import { Contador, Hoja } from '../ui';
import { Text } from '../ui/Texto';

/** Hoja principal de la ficha: foto o ilustración, placa, modelo, km actual animado y estado general. */
export function FichaVehiculo({ v, estado }: { v: VehiculoLista; estado: EstadoVehiculo }) {
  const fuente = v.foto ? { uri: v.foto } : tiposVehiculo[v.tipo as keyof typeof tiposVehiculo] ?? tiposVehiculo.furgoneta;
  return (
    <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
      <View className="flex-row items-center gap-[14px]">
        <View className="w-[92px] h-[92px] rounded-tarjeta bg-marca-suave dark:bg-noche-suave border border-borde-marca dark:border-noche-borde items-center justify-center overflow-hidden">
          <Image source={fuente} style={v.foto ? { width: 92, height: 92 } : { width: 78, height: 78 }} resizeMode={v.foto ? 'cover' : 'contain'} accessibilityIgnoresInvertColors />
        </View>
        <View className="flex-1 min-w-[0px] gap-[2px]">
          <Text className="text-[24px] font-black text-tinta dark:text-noche-tinta tracking-[1px]" numberOfLines={1}>
            {v.placa}
          </Text>
          <Text className="text-[14px] text-gris dark:text-noche-gris" numberOfLines={2}>
            {[v.modelo ?? textoTipoVehiculo(v.tipo), v.anio, v.color].filter(Boolean).join(' · ')}
          </Text>
          <View className="flex-row mt-[4px]">
            <ChipAlerta estado={estado.estado} texto={estado.pendientes ? `${estado.pendientes} ${estado.pendientes === 1 ? 'pendiente' : 'pendientes'}` : 'Todo al día'} />
          </View>
        </View>
      </View>
      <View className="flex-row items-end gap-[10px] bg-fondo dark:bg-noche-fondo rounded-boton px-[16px] py-[12px]">
        <View className="flex-1">
          <Text className="text-[12px] font-extrabold text-oscuro dark:text-noche-marca uppercase tracking-[0.5px]">Kilometraje</Text>
          <Contador valor={v.km_actual} formato={(n) => `${miles(n)} km`} style={{ fontSize: 30, fontWeight: '900', letterSpacing: -0.5 }} accessibilityLabel={`${miles(v.km_actual)} kilómetros`} />
        </View>
        <Text className="text-[12.5px] text-gris dark:text-noche-gris text-right pb-[6px]">
          {v.ultima_lectura ? `Última lectura\n${relativo(v.ultima_lectura, hoyISO()).toLowerCase()}` : 'Sin lecturas'}
        </Text>
      </View>
      {v.conductor || v.alias ? (
        <Text className="text-[13.5px] text-tinta dark:text-noche-tinta">
          {v.alias ? <Text className="font-extrabold">{v.alias}</Text> : null}
          {v.alias && v.conductor ? ' · ' : ''}
          {v.conductor ? `Conductor: ${v.conductor}` : ''}
        </Text>
      ) : null}
    </Hoja>
  );
}
