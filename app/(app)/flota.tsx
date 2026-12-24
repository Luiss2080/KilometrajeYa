import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Switch, View } from 'react-native';

import { Restringido } from '../../src/components/flota';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { datosFlota, guardarDatosFlota } from '../../src/db/ajustes';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { armarMensaje } from '../../src/lib/mensajes';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { leerNumero, validarFlota, type Errores, type FormFlota } from '../../src/lib/validacion';
import { colores, espacios } from '../../src/ui/tokens';

type Form = FormFlota & { plantilla: string; avisos: boolean };

export default function PantallaFlota() {
  return (
    <Restringido accion="datosFlota" titulo="Datos de la flota">
      <Flota />
    </Restringido>
  );
}

function Flota() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [f, setF] = useState<Form | null>(null);
  const [inicial, setInicial] = useState('');
  const [errores, setErrores] = useState<Errores<FormFlota>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    datosFlota(db).then((d) => {
      const form = { ...d, diasAviso: String(d.diasAviso), margenKm: String(d.margenKm) };
      setF(form);
      setInicial(JSON.stringify(form));
    });
  }, [db]);

  const { permitirSalida } = useAvisoCambios(!!f && JSON.stringify(f) !== inicial && !guardando);
  const set = (k: keyof Form) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => (p ? { ...p, [k]: v } : p));
  };

  async function guardar() {
    if (!f) return;
    const e = validarFlota(f);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await guardarDatosFlota(db, { ...f, diasAviso: leerNumero(f.diasAviso) ?? 30, margenKm: leerNumero(f.margenKm) ?? 500 });
      await reprogramarAvisos(db);
      permitirSalida();
      setInicial(JSON.stringify(f));
      dialogos.toast('Guardado correctamente.');
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const vista = f ? armarMensaje(f.plantilla, { conductor: 'Marcos Arteaga', placa: '4521KPT', servicio: 'Cambio de aceite', cuando: 'faltan 300 km' }) : '';

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Datos de la flota" subtitulo="Nombre, avisos y mensaje al conductor" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!f ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Flota" />
              <FilaCampos>
                <Campo etiqueta="Nombre" icono="business-outline" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" ayuda="Sale en el inicio y en los reportes PDF" />
                <Campo etiqueta="Teléfono" icono="call-outline" value={f.telefono} onChangeText={set('telefono')} error={errores.telefono} keyboardType="phone-pad" placeholder="Opcional" />
              </FilaCampos>
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Cuándo avisar" subtitulo="Lo que llegue primero: los km o la fecha" />
              <FilaCampos>
                <Campo etiqueta="Km antes del servicio" icono="speedometer-outline" value={f.margenKm} onChangeText={set('margenKm')} error={errores.margenKm} keyboardType="number-pad" ayuda="Pasa a «próximo» con este margen" />
                <Campo etiqueta="Días antes del vencimiento" icono="calendar-outline" value={f.diasAviso} onChangeText={set('diasAviso')} error={errores.diasAviso} keyboardType="number-pad" ayuda="Para el seguro y los demás documentos" />
              </FilaCampos>
              <View className="flex-row items-center gap-[12px]">
                <View className="flex-1">
                  <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta">Notificaciones en el teléfono</Text>
                  <Text className="text-[13px] text-gris dark:text-noche-gris">A las 9:00 del día del aviso; por km, apenas se carga la lectura</Text>
                </View>
                <Switch value={f.avisos} onValueChange={(v) => setF((p) => (p ? { ...p, avisos: v } : p))} accessibilityLabel="Notificaciones en el teléfono" trackColor={{ true: colores.secundario, false: colores.linea }} thumbColor={colores.blanco} />
              </View>
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Mensaje al conductor" subtitulo="Usa {conductor}, {placa}, {servicio} y {cuando}" />
              <Campo etiqueta="Plantilla" icono="chatbubble-ellipses-outline" value={f.plantilla} onChangeText={set('plantilla')} multiline />
              <View className="bg-[#DCFCE7] dark:bg-noche-exito rounded-campo p-[12px] gap-[4px]">
                <Text className="text-[11.5px] font-extrabold text-exito-oscuro dark:text-noche-exito-texto uppercase tracking-[0.4px]">Así lo recibe el conductor</Text>
                <Text className="text-[14px] text-tinta dark:text-noche-tinta leading-[20px]">{vista}</Text>
              </View>
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
