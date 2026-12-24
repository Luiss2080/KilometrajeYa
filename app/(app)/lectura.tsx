import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { CampoFecha, Restringido, SelectorComprobante, SelectorVehiculo } from '../../src/components/flota';
import { HistorialLecturas } from '../../src/components/lectura/HistorialLecturas';
import { Aparece, Aviso, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { borrarLectura, editarLectura, listarLecturas, registrarLectura } from '../../src/db/lecturas';
import { resumenFlota } from '../../src/db/resumen';
import type { Lectura } from '../../src/db/tipos';
import { useDatos } from '../../src/hooks/useDatos';
import { useVehiculos } from '../../src/hooks/useVehiculos';
import { textoTarea } from '../../src/lib/catalogo';
import { fechaCorta, hoyISO, relativo } from '../../src/lib/fechas';
import { miles } from '../../src/lib/mantenimiento';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { usePermiso, useSesion } from '../../src/lib/sesion';
import { leerKm } from '../../src/lib/validacion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** HU-01: carga rápida del km del tablero e historial del vehículo. */
export default function CargarLectura() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const corrige = usePermiso('gestionarVehiculos');
  const params = useLocalSearchParams<{ vehiculo?: string }>();
  const { datos: vehiculos } = useVehiculos();
  const [vehiculoId, setVehiculoId] = useState(params.vehiculo ?? '');
  const [km, setKm] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [foto, setFoto] = useState<string | null>(null);
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string>();
  const [editando, setEditando] = useState<Lectura | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Con un solo vehículo (el conductor), queda elegido solo.
  useEffect(() => {
    if (!vehiculoId && vehiculos?.length === 1) setVehiculoId(String(vehiculos[0].id));
  }, [vehiculos, vehiculoId]);

  const id = Number(vehiculoId) || 0;
  const vehiculo = vehiculos?.find((v) => v.id === id) ?? null;
  const { datos: lecturas, recargar } = useDatos(() => (id ? listarLecturas(db, id, 60) : Promise.resolve([])), [db, id]);
  const ultima = lecturas?.[0];
  const escrito = leerKm(km);
  const diferencia = !editando && ultima && escrito != null && !Number.isNaN(escrito) ? escrito - ultima.km : null;

  function limpiar() {
    setKm('');
    setNota('');
    setFoto(null);
    setFecha(hoyISO());
    setEditando(null);
    setError(undefined);
  }

  async function guardar() {
    if (!id) return setError('Elige el vehículo');
    setGuardando(true);
    try {
      const r = editando
        ? await editarLectura(db, editando.id, km, fecha, nota.trim() || null)
        : await registrarLectura(db, { vehiculo_id: id, km, fecha, foto_uri: foto, nota: nota.trim() || null, por: sesion?.nombre ?? '' });
      if (!r.ok) return setError(r.error);
      limpiar();
      await recargar();
      dialogos.toast(r.aviso ? `Guardado correctamente. ${r.aviso}` : 'Guardado correctamente.');
      reprogramarAvisos(db).catch(() => undefined);
      // Si con este km algún servicio pasó a próximo o vencido, se avisa en el momento (HU-02).
      const resumen = await resumenFlota(db, hoyISO(), id);
      const pendientes = resumen.alertas.filter((a) => a.e.estado !== 'al-dia');
      if (pendientes.length) {
        const ok = await dialogos.confirmar({
          titulo: `${vehiculo?.placa ?? 'El vehículo'} necesita mantenimiento`,
          mensaje: pendientes.slice(0, 4).map((a) => `${textoTarea(a.tarea)}: ${a.e.estado === 'vencido' ? 'vencido' : 'próximo'}`).join('\n'),
          tipo: 'aviso',
          textoAceptar: 'Ver el vehículo',
          textoCancelar: 'Seguir',
        });
        if (ok) router.push({ pathname: '/vehiculo/[id]', params: { id } });
      }
    } catch (e) {
      console.error(e);
      setError('No se pudo guardar. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  function opciones(l: Lectura) {
    dialogos.opciones(`${miles(l.km)} km · ${fechaCorta(l.fecha)}`, [
      { icono: 'create', texto: 'Corregir esta lectura', detalle: 'Cambia el km, la fecha o la nota', onPress: () => { setEditando(l); setKm(String(l.km)); setFecha(l.fecha); setNota(l.nota ?? ''); setError(undefined); } },
      {
        icono: 'trash',
        texto: 'Borrar lectura',
        peligro: true,
        onPress: async () => {
          const ok = await dialogos.confirmar({ titulo: '¿Borrar la lectura?', mensaje: 'Esta acción no se puede deshacer. El km del vehículo se recalcula con las demás.', peligro: true, textoAceptar: 'Borrar' });
          if (!ok) return;
          try {
            await borrarLectura(db, l.id);
            await recargar();
            dialogos.toast('Lectura borrada');
          } catch (e) {
            await dialogos.avisar({ titulo: 'No se pudo borrar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
          }
        },
      },
    ]);
  }

  return (
    <Restringido accion="registrarLectura" titulo="Cargar kilometraje">
      <Pantalla
        encabezado={<EncabezadoApp titulo={editando ? 'Corregir lectura' : 'Cargar kilometraje'} subtitulo={vehiculo ? `${vehiculo.placa} · ${miles(vehiculo.km_actual)} km` : 'Elige el vehículo y escribe el km del tablero'} onAtras={() => volver(router)} />}
        pie={<BotonDegradado texto={editando ? 'Guardar corrección' : 'Guardar lectura'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} deshabilitado={!vehiculos?.length} />}
      >
        {vehiculos && vehiculos.length === 0 ? (
          <Aviso imagen={vacios.vehiculos} titulo="No hay vehículos" mensaje="Primero agrega un vehículo a la flota." />
        ) : (
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              {vehiculos && vehiculos.length > 1 && !editando ? <SelectorVehiculo vehiculos={vehiculos} valor={vehiculoId} onCambiar={(v) => { setVehiculoId(v); setError(undefined); }} /> : null}
              <Campo
                etiqueta="Kilometraje del tablero"
                icono="speedometer-outline"
                value={km}
                onChangeText={(t) => { setKm(t.replace(/[^0-9.]/g, '')); setError(undefined); }}
                keyboardType="number-pad"
                placeholder={ultima ? `Más de ${miles(ultima.km)}` : 'Por ejemplo 45300'}
                error={error}
                ayuda={ultima ? `Última: ${miles(ultima.km)} km, ${relativo(ultima.fecha, hoyISO()).toLowerCase()}` : undefined}
                style={{ fontSize: 22, fontWeight: '800' }}
                autoFocus={!!id}
              />
              {diferencia != null && diferencia >= 0 ? (
                <View className="flex-row items-center gap-[8px] bg-marca-suave dark:bg-noche-suave rounded-boton px-[14px] py-[10px]">
                  <Text className="text-[13.5px] font-bold text-oscuro dark:text-noche-marca">+{miles(diferencia)} km desde la última lectura</Text>
                </View>
              ) : null}
              <CampoFecha etiqueta="Fecha de la lectura" valor={fecha} onCambiar={setFecha} maximo={hoyISO()} />
              {!editando ? <SelectorComprobante etiqueta="Foto del tablero" ayuda="Sirve de respaldo de la lectura (opcional)" valor={foto} onCambiar={setFoto} /> : null}
              <Campo etiqueta="Nota" icono="chatbox-ellipses-outline" value={nota} onChangeText={setNota} placeholder="Opcional: por ejemplo «después del viaje a Montero»" maxLength={120} />
              {editando ? <BotonDegradado texto="Cancelar la corrección" variante="acento" icono="close-circle-outline" onPress={limpiar} /> : null}
            </Hoja>
          </Aparece>
        )}
        {id ? <HistorialLecturas lecturas={lecturas ?? []} onOpciones={corrige ? opciones : undefined} /> : null}
      </Pantalla>
    </Restringido>
  );
}
