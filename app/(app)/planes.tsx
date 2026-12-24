import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Miniatura, Restringido } from '../../src/components/flota';
import { Aparece, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { EditorPlan } from '../../src/components/vehiculo/EditorPlan';
import { guardarPlan, listarPlanes, pausarPlan } from '../../src/db/planes';
import { obtenerVehiculo } from '../../src/db/vehiculos';
import { useDatos } from '../../src/hooks/useDatos';
import { TAREAS, textoTarea } from '../../src/lib/catalogo';
import { hoyISO } from '../../src/lib/fechas';
import { miles } from '../../src/lib/mantenimiento';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { useTema } from '../../src/ui/tema';
import { espacios } from '../../src/ui/tokens';

/** Plan de mantenimiento de un vehículo: cada servicio con su intervalo en km y/o meses. */
export default function Planes() {
  const { vehiculo: param } = useLocalSearchParams<{ vehiculo: string }>();
  const id = Number(param);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { c } = useTema();
  const [editando, setEditando] = useState<string | null>(null);
  const { datos, recargar } = useDatos(async () => ({ v: await obtenerVehiculo(db, id), planes: await listarPlanes(db, id) }), [db, id]);
  const plan = datos?.planes.find((p) => p.tarea === editando) ?? null;

  async function guardar(d: { cada_km: number | null; cada_meses: number | null }) {
    if (!datos?.v || !editando) return;
    await guardarPlan(db, { vehiculo_id: id, tarea: editando, ...d, ultimo_km: plan?.ultimo_km ?? datos.v.km_actual, ultima_fecha: plan?.ultima_fecha ?? hoyISO() }, plan?.id);
    setEditando(null);
    reprogramarAvisos(db).catch(() => undefined);
    dialogos.toast('Guardado correctamente.');
    recargar();
  }

  async function pausar(activo: boolean) {
    if (!plan) return;
    await pausarPlan(db, plan.id, activo);
    setEditando(null);
    dialogos.toast(activo ? 'Servicio activado' : 'Servicio pausado: no genera alertas');
    recargar();
  }

  return (
    <Restringido accion="gestionarPlanes" titulo="Plan de mantenimiento">
      <Pantalla encabezado={<EncabezadoApp titulo="Plan de mantenimiento" subtitulo={datos?.v ? `${datos.v.placa} · ${miles(datos.v.km_actual)} km` : undefined} onAtras={() => volver(router)} />}>
        {!datos ? (
          <Cargando />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.l}>
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">Toca un servicio para cambiar su intervalo. Los vehículos nuevos empiezan con los intervalos sugeridos; ajústalos según el manual o el uso.</Text>
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <TituloSeccion titulo="Servicios" icono="construct" />
            </Aparece>
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {TAREAS.map((t, i) => {
                  const p = datos.planes.find((x) => x.tarea === t.valor);
                  const intervalo = p ? [p.cada_km ? `cada ${miles(p.cada_km)} km` : null, p.cada_meses ? `cada ${p.cada_meses} meses` : null].filter(Boolean).join(' o ') : 'Sin programar';
                  return (
                    <View key={t.valor}>
                      {i > 0 ? <Separador /> : null}
                      <Pulsa onPress={() => setEditando(t.valor)} accessibilityLabel={`${t.texto}: ${intervalo}`} className="py-[10px]">
                        <View className="flex-row items-center gap-[12px]" style={p && !p.activo ? { opacity: 0.55 } : null}>
                          <Miniatura catalogo="servicio" clave={t.valor} tamano={46} />
                          <View className="flex-1 min-w-[0px]">
                            <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{textoTarea(t.valor)}</Text>
                            <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                              {p && !p.activo ? 'Pausado · ' : ''}
                              {intervalo}
                              {p?.ultimo_km != null ? ` · último a los ${miles(p.ultimo_km)} km` : ''}
                            </Text>
                          </View>
                          <Ionicons name={p ? 'create-outline' : 'add-circle-outline'} size={22} color={c.marca} />
                        </View>
                      </Pulsa>
                    </View>
                  );
                })}
              </Hoja>
            </Aparece>
          </>
        )}
        <EditorPlan tarea={editando} plan={plan} onCerrar={() => setEditando(null)} onGuardar={guardar} onPausar={pausar} />
      </Pantalla>
    </Restringido>
  );
}
