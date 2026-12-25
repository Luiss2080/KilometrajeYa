import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { espacios } from '../../ui/tokens';
import { Contador, Hoja, IconoMarca } from '../ui';
import { Text } from '../ui/Texto';

type Variante = 'marca' | 'acento' | 'oscuro' | 'exito';

/** Tarjeta de un número grande con ícono (cabecera de Estadísticas). */
export function TarjetaNumero({ icono, titulo, valor, formato, detalle, variante = 'marca' }: { icono: keyof typeof Ionicons.glyphMap; titulo: string; valor: number; formato?: (n: number) => string; detalle?: string; variante?: Variante }) {
  return (
    <Hoja relleno={espacios.l} style={estilos.tarjeta}>
      <IconoMarca icono={icono} tamano={40} variante={variante} />
      <Contador valor={valor} formato={formato} style={[estilos.numero, (formato ? formato(valor) : String(valor)).length > 10 && estilos.numeroLargo]} accessibilityLabel={`${titulo}: ${formato ? formato(valor) : valor}`} />
      <Text className="text-[13.5px] text-gris dark:text-noche-gris">{titulo}</Text>
      {detalle ? <Text className="text-[12.5px] font-extrabold text-exito-oscuro dark:text-noche-exito-texto">{detalle}</Text> : null}
    </Hoja>
  );
}

/** Fila «ícono · texto · número» al lado de un gráfico. */
export function DatoGrafico({ icono, color, texto, valor }: { icono: keyof typeof Ionicons.glyphMap; color: string; texto: string; valor: number }) {
  return (
    <View className="flex-row items-center gap-[8px]">
      <Ionicons name={icono} size={20} color={color} />
      <Text className="text-[13.5px] text-gris dark:text-noche-gris flex-1">{texto}</Text>
      <Contador valor={valor} style={estilos.valor} />
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { gap: 4, minHeight: 130 },
  numero: { fontSize: 26, fontWeight: '900', marginTop: 6 },
  // Montos largos («Bs 53.111,08») bajan de tamaño para quedar en una línea en celular.
  numeroLargo: { fontSize: 20 },
  valor: { fontSize: 16, fontWeight: '900' },
});
