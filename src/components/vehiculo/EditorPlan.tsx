import { useEffect, useState } from 'react';
import { View } from 'react-native';

import type { PlanFila } from '../../db/tipos';
import { TAREAS, textoTarea } from '../../lib/catalogo';
import { validarPlan } from '../../lib/mantenimiento';
import { leerKm, leerNumero } from '../../lib/validacion';
import { BotonContorno, BotonDegradado, Campo, HojaBase } from '../ui';
import { Text } from '../ui/Texto';

type Props = {
  tarea: string | null;
  plan: PlanFila | null;
  onCerrar: () => void;
  onGuardar: (datos: { cada_km: number | null; cada_meses: number | null }) => Promise<void>;
  onPausar?: (activo: boolean) => void;
};

/** Hoja para cambiar cada cuántos km y/o meses toca un servicio (lo que llegue primero manda). */
export function EditorPlan({ tarea, plan, onCerrar, onGuardar, onPausar }: Props) {
  const sugerida = TAREAS.find((t) => t.valor === tarea);
  const [km, setKm] = useState('');
  const [meses, setMeses] = useState('');
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!tarea) return;
    setKm(String(plan?.cada_km ?? sugerida?.cadaKm ?? ''));
    setMeses(String(plan?.cada_meses ?? sugerida?.cadaMeses ?? ''));
    setError(undefined);
  }, [tarea, plan, sugerida]);

  async function guardar() {
    const cada_km = leerKm(km);
    const cada_meses = leerNumero(meses);
    if ((cada_km != null && Number.isNaN(cada_km)) || (cada_meses != null && Number.isNaN(cada_meses))) return setError('Usa solo números');
    const err = validarPlan({ cada_km, cada_meses });
    if (err) return setError(err);
    setGuardando(true);
    try {
      await onGuardar({ cada_km, cada_meses });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaBase visible={!!tarea} titulo={tarea ? textoTarea(tarea) : ''} onCerrar={onCerrar}>
      <View style={{ gap: 14 }}>
        <Text className="text-[13.5px] text-gris dark:text-noche-gris">Deja vacío lo que no aplique. Lo que llegue primero, los km o los meses, marca el servicio como próximo o vencido.</Text>
        <Campo etiqueta="Cada cuántos km" icono="speedometer-outline" value={km} onChangeText={(t) => { setKm(t); setError(undefined); }} keyboardType="number-pad" placeholder="5000" />
        <Campo etiqueta="Cada cuántos meses" icono="calendar-outline" value={meses} onChangeText={(t) => { setMeses(t); setError(undefined); }} keyboardType="number-pad" placeholder="6" error={error} />
        <BotonDegradado texto="Guardar intervalo" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
        {plan && onPausar ? <BotonContorno texto={plan.activo ? 'Pausar este servicio' : 'Volver a activarlo'} icono={plan.activo ? 'pause-circle-outline' : 'play-circle-outline'} onPress={() => onPausar(!plan.activo)} /> : null}
      </View>
    </HojaBase>
  );
}
