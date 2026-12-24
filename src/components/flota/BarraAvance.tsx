import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

import type { EstadoAlerta } from '../../lib/mantenimiento';
import { colores } from '../../ui/tokens';
import { useReducirMovimiento } from '../ui';

const COLOR: Record<EstadoAlerta, string> = { vencido: colores.peligro, proximo: colores.aviso, 'al-dia': colores.primario };

/** Cuánto del intervalo ya se usó (km o tiempo); crece al aparecer salvo que se pida reducir el movimiento. */
export function BarraAvance({ avance, estado }: { avance: number; estado: EstadoAlerta }) {
  const reducir = useReducirMovimiento();
  const valor = useRef(new Animated.Value(reducir ? avance : 0)).current;
  useEffect(() => {
    if (reducir) {
      valor.setValue(avance);
      return;
    }
    Animated.timing(valor, { toValue: avance, duration: 700, useNativeDriver: false }).start();
  }, [avance, reducir, valor]);
  const ancho = valor.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View className="h-[8px] rounded-pildora bg-linea dark:bg-noche-linea overflow-hidden" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(avance * 100) }}>
      <Animated.View style={{ width: ancho, height: '100%', borderRadius: 999, backgroundColor: COLOR[estado] }} />
    </View>
  );
}
