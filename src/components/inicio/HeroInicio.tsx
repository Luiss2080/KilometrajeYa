import { useRouter } from 'expo-router';
import { Image, View } from 'react-native';

import { fechaConDia } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { miles } from '../../lib/mantenimiento';
import { marca } from '../../ui/imagenes';
import { colores, espacios } from '../../ui/tokens';
import { Contador, Hoja } from '../ui';
import { Text } from '../ui/Texto';
import type { DatosInicio } from './cargarInicio';
import { estilosInicio as estilos } from './estilos';
import { Pastilla } from './Pastilla';

/** Tarjeta principal del inicio: flota, cuántas cosas pide atención y el gasto del mes. */
export function HeroInicio({ datos, hoy, verCostos }: { datos: DatosInicio; hoy: string; verCostos: boolean }) {
  const router = useRouter();
  const { resumen } = datos;
  const atencion = resumen.vencidos + resumen.proximos;
  return (
    <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
      <View className="flex-row items-center gap-[12px]">
        <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
        <View className="flex-1">
          <Text className="text-[20px] font-black text-tinta dark:text-noche-tinta" numberOfLines={1}>
            {resumen.flota.nombre}
          </Text>
          <Text className="text-[13.5px] text-gris dark:text-noche-gris">{fechaConDia(hoy).replace(/^./, (c) => c.toUpperCase())}</Text>
        </View>
      </View>
      <View className="flex-row items-center gap-[12px]">
        <Contador valor={atencion} style={estilos.numero} accessibilityLabel={`${atencion} servicios y documentos piden atención`} />
        <Text className="text-[15px] font-bold text-gris dark:text-noche-gris leading-[20px]">
          {atencion === 1 ? 'cosa pide' : 'cosas piden'}
          {'\n'}atención
        </Text>
      </View>
      <View className="flex-row gap-[8px] flex-wrap">
        <Pastilla icono="alert-circle" color={colores.peligro} etiqueta="Vencidas" valor={resumen.vencidos} onPress={() => router.push('/alertas')} />
        <Pastilla icono="time" color={colores.aviso} etiqueta="Próximas" valor={resumen.proximos} onPress={() => router.push('/alertas')} />
        <Pastilla icono="car" color={colores.secundario} etiqueta="Vehículos" valor={datos.vehiculos.length} onPress={() => router.push('/vehiculos')} />
      </View>
      {verCostos ? (
        <View className="flex-row items-center justify-between bg-fondo dark:bg-noche-fondo rounded-boton px-[14px] py-[10px]">
          <Text className="text-[13px] text-gris dark:text-noche-gris">Este mes: {miles(datos.kmMes)} km</Text>
          <Text className="text-[15px] font-extrabold text-oscuro dark:text-noche-marca">{formatearMonto(datos.gastoMes)}</Text>
        </View>
      ) : null}
    </Hoja>
  );
}
