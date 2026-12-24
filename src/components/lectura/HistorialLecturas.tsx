import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Lectura } from '../../db/tipos';
import { fechaCorta, hoyISO, relativo } from '../../lib/fechas';
import { miles } from '../../lib/mantenimiento';
import { colores, espacios } from '../../ui/tokens';
import { Aparece, Aviso, Hoja, Pulsa, Separador, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { vacios } from '../../ui/imagenes';

type Props = { lecturas: Lectura[]; onOpciones?: (l: Lectura) => void };

/** Historial de lecturas de un vehículo con la diferencia contra la anterior (HU-01: «Carga rápida e historial»). */
export function HistorialLecturas({ lecturas, onOpciones }: Props) {
  const hoy = hoyISO();
  return (
    <>
      <Aparece indice={2}>
        <TituloSeccion titulo="Historial de lecturas" subtitulo={`${lecturas.length} ${lecturas.length === 1 ? 'lectura' : 'lecturas'}${onOpciones ? ' · mantén presionada una para corregirla' : ''}`} icono="list" />
      </Aparece>
      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          {lecturas.length === 0 ? (
            <Aviso plano imagen={vacios.lecturas} titulo="Sin lecturas" mensaje="Carga el km del tablero para empezar el historial." />
          ) : (
            lecturas.map((l, i) => {
              const previa = lecturas[i + 1];
              const diferencia = previa ? l.km - previa.km : null;
              return (
                <View key={l.id}>
                  {i > 0 ? <Separador /> : null}
                  <Pulsa
                    onLongPress={onOpciones ? () => onOpciones(l) : undefined}
                    onPress={onOpciones ? () => onOpciones(l) : undefined}
                    disabled={!onOpciones}
                    accessibilityLabel={`${miles(l.km)} kilómetros el ${fechaCorta(l.fecha)}`}
                    className="py-[10px]"
                  >
                    <View className="flex-row items-center gap-[12px]">
                      <View className="w-[42px] h-[42px] rounded-icono bg-marca-claro dark:bg-noche-tenue items-center justify-center">
                        <Ionicons name={l.foto_uri ? 'camera' : 'speedometer'} size={20} color={colores.secundario} />
                      </View>
                      <View className="flex-1 min-w-[0px]">
                        <Text className="text-[16px] font-extrabold text-tinta dark:text-noche-tinta">{miles(l.km)} km</Text>
                        <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                          {fechaCorta(l.fecha)} · {relativo(l.fecha, hoy).toLowerCase()}
                          {l.registrada_por ? ` · ${l.registrada_por}` : ''}
                          {l.nota ? ` · ${l.nota}` : ''}
                        </Text>
                      </View>
                      {diferencia != null ? (
                        <Text className={`text-[13px] font-extrabold ${diferencia > 0 ? 'text-oscuro dark:text-noche-marca' : 'text-gris dark:text-noche-gris'}`}>+{miles(diferencia)}</Text>
                      ) : null}
                    </View>
                  </Pulsa>
                </View>
              );
            })
          )}
        </Hoja>
      </Aparece>
    </>
  );
}
