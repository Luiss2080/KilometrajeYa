import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { CampoFecha, FilaAlerta, Restringido, SelectorComprobante, SelectorImagen, SelectorVehiculo } from '../../src/components/flota';
import { Aparece, Aviso, BotonDegradado, Campo, EncabezadoApp, FilaCampos, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { registrarServicio } from '../../src/db/planes';
import { resumenFlota } from '../../src/db/resumen';
import { useDatos } from '../../src/hooks/useDatos';
import { useVehiculos } from '../../src/hooks/useVehiculos';
import { TAREAS, textoTarea, type TareaServicio } from '../../src/lib/catalogo';
import { hoyISO } from '../../src/lib/fechas';
import { miles } from '../../src/lib/mantenimiento';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { usePermiso, useSesion } from '../../src/lib/sesion';
import { leerKm, leerNumero, validarServicio, type Errores, type FormServicio } from '../../src/lib/validacion';
import { servicios as imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Registrar un servicio hecho (HU-02). RP-02: reinicia el contador de ese servicio en el plan. */
export default function FormServicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const verCostos = usePermiso('verCostos');
  const params = useLocalSearchParams<{ vehiculo?: string; tarea?: string }>();
  const { datos: vehiculos } = useVehiculos();
  const [vehiculoId, setVehiculoId] = useState(params.vehiculo ?? '');
  const [f, setF] = useState<FormServicio>({ tarea: params.tarea ?? '', km: '', fecha: hoyISO(), costo: '', taller: '', nota: '' });
  const [comprobante, setComprobante] = useState<string | null>(null);
  const [errores, setErrores] = useState<Errores<FormServicio> & { vehiculo?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!vehiculoId && vehiculos?.length === 1) setVehiculoId(String(vehiculos[0].id));
  }, [vehiculos, vehiculoId]);
  const vehiculo = vehiculos?.find((v) => v.id === Number(vehiculoId)) ?? null;
  // El km sugerido es el actual del vehículo.
  useEffect(() => {
    if (vehiculo) setF((x) => (x.km ? x : { ...x, km: String(vehiculo.km_actual) }));
  }, [vehiculo]);
  const { datos: resumen } = useDatos(() => (vehiculo ? resumenFlota(db, hoyISO(), vehiculo.id) : Promise.resolve(null)), [db, vehiculo?.id]);
  const alerta = resumen?.alertas.find((a) => a.tarea === f.tarea);

  const cambiar = (campo: keyof FormServicio) => (valor: string) => {
    setF((x) => ({ ...x, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  async function guardar() {
    if (!vehiculo) return setErrores({ vehiculo: 'Elige el vehículo' });
    const e = validarServicio(f, hoyISO(), vehiculo.km_actual);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      const r = await registrarServicio(db, {
        vehiculo_id: vehiculo.id,
        tarea: f.tarea,
        km: leerKm(f.km) ?? vehiculo.km_actual,
        fecha: f.fecha,
        costo: leerNumero(f.costo) ?? 0,
        taller: f.taller.trim() || null,
        nota: f.nota.trim() || null,
        comprobante,
        por: sesion?.nombre ?? '',
      });
      reprogramarAvisos(db).catch(() => undefined);
      dialogos.toast(r.reinicio ? 'Guardado correctamente. Registrar el servicio reinicia el contador.' : 'Guardado correctamente. Era un servicio anterior: el contador sigue desde el último.');
      volver(router);
    } catch (err) {
      console.error(err);
      await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Restringido accion="registrarServicio" titulo="Registrar servicio">
      <Pantalla
        encabezado={<EncabezadoApp titulo="Registrar servicio" subtitulo={vehiculo ? `${vehiculo.placa} · ${miles(vehiculo.km_actual)} km` : 'Aceite, frenos, llantas, filtros y más'} onAtras={() => volver(router)} />}
        pie={<BotonDegradado texto="Guardar servicio" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
      >
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            {vehiculos && vehiculos.length > 1 ? <SelectorVehiculo vehiculos={vehiculos} valor={vehiculoId} onCambiar={(v) => { setVehiculoId(v); setF((x) => ({ ...x, km: '' })); setErrores({}); }} error={errores.vehiculo} /> : null}
            <SelectorImagen etiqueta="Servicio" opciones={TAREAS.map((t) => ({ valor: t.valor, texto: t.texto, imagen: imagenes[t.valor] }))} valor={f.tarea as TareaServicio} onCambiar={cambiar('tarea')} error={errores.tarea} tamano={96} />
            {alerta ? (
              <Hoja relleno={espacios.m} className="bg-marca-suave dark:bg-noche-suave">
                <FilaAlerta a={alerta} conPlaca={false} />
                <Aviso plano icono="refresh-circle-outline" mensaje={`Registrar el servicio reinicia el contador: el próximo ${textoTarea(f.tarea).toLowerCase()} se cuenta desde este km y esta fecha.`} />
              </Hoja>
            ) : null}
            <FilaCampos>
              <Campo etiqueta="Km del servicio" icono="speedometer-outline" value={f.km} onChangeText={cambiar('km')} keyboardType="number-pad" error={errores.km} ayuda="Si es mayor que el actual, también queda como lectura" />
              <CampoFecha etiqueta="Fecha" valor={f.fecha} onCambiar={cambiar('fecha')} maximo={hoyISO()} error={errores.fecha} />
            </FilaCampos>
            <FilaCampos>
              {verCostos || sesion?.rol === 'mecanico' ? <Campo etiqueta="Costo (Bs)" icono="cash-outline" value={f.costo} onChangeText={cambiar('costo')} keyboardType="decimal-pad" placeholder="0" error={errores.costo} ayuda="Mano de obra y repuestos" /> : null}
              <Campo etiqueta="Taller" icono="business-outline" value={f.taller} onChangeText={cambiar('taller')} placeholder="Taller propio" error={errores.taller} />
            </FilaCampos>
            <Campo etiqueta="Nota" icono="chatbox-ellipses-outline" value={f.nota} onChangeText={cambiar('nota')} multiline placeholder="Repuestos usados, observaciones del mecánico…" error={errores.nota} />
            <SelectorComprobante valor={comprobante} onCambiar={setComprobante} />
          </Hoja>
        </Aparece>
      </Pantalla>
    </Restringido>
  );
}
