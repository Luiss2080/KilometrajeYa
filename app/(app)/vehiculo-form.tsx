import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, Platform, View } from 'react-native';

import { Restringido, SelectorImagen } from '../../src/components/flota';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, FilaCampos, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { crearVehiculo, editarVehiculo, ERROR_PLACA_REPETIDA, obtenerVehiculo } from '../../src/db/vehiculos';
import { TIPOS_VEHICULO, type TipoVehiculo } from '../../src/lib/catalogo';
import { elegirFoto } from '../../src/lib/foto';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { useSesion } from '../../src/lib/sesion';
import { leerKm, leerNumero, normalizarPlaca, validarVehiculo, type Errores, type FormVehiculo } from '../../src/lib/validacion';
import { tiposVehiculo } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

const VACIO: FormVehiculo = { placa: '', modelo: '', anio: '', km: '', tipo: 'furgoneta', alias: '', color: '', conductor: '', notas: '' };

/** Alta y edición de un vehículo (F1-T4). Al crear, la app arma el plan de mantenimiento sugerido. */
export default function FormVehiculo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = !!id;
  const [f, setF] = useState<FormVehiculo>(VACIO);
  const [foto, setFoto] = useState<string | null>(null);
  const [errores, setErrores] = useState<Errores<FormVehiculo>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!id) return;
    obtenerVehiculo(db, Number(id)).then((v) => {
      if (!v) return;
      setF({ placa: v.placa, modelo: v.modelo ?? '', anio: v.anio ? String(v.anio) : '', km: String(v.km_actual), tipo: v.tipo, alias: v.alias ?? '', color: v.color ?? '', conductor: v.conductor ?? '', notas: v.notas ?? '' });
      setFoto(v.foto);
    });
  }, [db, id]);

  const cambiar = (campo: keyof FormVehiculo) => (valor: string) => {
    setF((x) => ({ ...x, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  async function ponerFoto() {
    const opciones = [
      { icono: 'images' as const, texto: 'Elegir de la galería', onPress: () => tomar('galeria') },
      ...(Platform.OS !== 'web' ? [{ icono: 'camera' as const, texto: 'Sacar una foto', onPress: () => tomar('camara') }] : []),
      ...(foto ? [{ icono: 'trash' as const, texto: 'Quitar la foto', peligro: true, onPress: () => setFoto(null) }] : []),
    ];
    dialogos.opciones('Foto del vehículo', opciones);
  }

  async function tomar(origen: 'galeria' | 'camara') {
    const r = await elegirFoto(origen);
    if (r === 'sin-permiso') return dialogos.avisar({ titulo: 'Sin permiso para la cámara', mensaje: 'Actívalo en los ajustes del teléfono.', tipo: 'aviso' });
    if (r) setFoto(r);
  }

  async function guardar() {
    const e = validarVehiculo(f, new Date().getFullYear(), editando);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    const datos = {
      placa: normalizarPlaca(f.placa),
      modelo: f.modelo.trim(),
      anio: leerNumero(f.anio),
      tipo: f.tipo,
      alias: f.alias.trim() || null,
      color: f.color.trim() || null,
      conductor: f.conductor.trim() || null,
      foto,
      notas: f.notas.trim() || null,
      km_inicial: leerKm(f.km) ?? 0,
    };
    try {
      if (editando) {
        await editarVehiculo(db, Number(id), datos);
        dialogos.toast('Guardado correctamente.');
        volver(router);
      } else {
        const nuevo = await crearVehiculo(db, datos, sesion?.nombre ?? '');
        reprogramarAvisos(db).catch(() => undefined);
        dialogos.toast('Vehículo agregado con su plan de mantenimiento');
        router.replace({ pathname: '/vehiculo/[id]', params: { id: nuevo } });
      }
    } catch (err) {
      if (err instanceof Error && err.message === ERROR_PLACA_REPETIDA) setErrores({ placa: ERROR_PLACA_REPETIDA });
      else {
        console.error(err);
        await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Intenta de nuevo.', tipo: 'error' });
      }
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Restringido accion="gestionarVehiculos" titulo="Vehículo">
      <Pantalla
        encabezado={<EncabezadoApp titulo={editando ? 'Editar vehículo' : 'Nuevo vehículo'} subtitulo={editando ? f.placa : 'Placa, modelo y el km del tablero'} onAtras={() => volver(router)} />}
        pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Agregar vehículo'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
      >
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <View className="flex-row items-center gap-[14px]">
              <Pulsa onPress={ponerFoto} accessibilityLabel="Foto del vehículo">
                <View className="w-[84px] h-[84px] rounded-tarjeta bg-marca-suave dark:bg-noche-suave border border-borde-marca dark:border-noche-borde items-center justify-center overflow-hidden">
                  <Image source={foto ? { uri: foto } : tiposVehiculo[(f.tipo as TipoVehiculo) || 'furgoneta']} style={foto ? { width: 84, height: 84 } : { width: 68, height: 68 }} resizeMode={foto ? 'cover' : 'contain'} />
                </View>
              </Pulsa>
              <View className="flex-1">
                <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{foto ? 'Foto del vehículo' : 'Agrega una foto (opcional)'}</Text>
                <Text className="text-[12.5px] text-gris dark:text-noche-gris">Si no pones una, se muestra la ilustración del tipo.</Text>
              </View>
            </View>
            <SelectorImagen etiqueta="Tipo de vehículo" opciones={TIPOS_VEHICULO.map((t) => ({ valor: t.valor, texto: t.texto, imagen: tiposVehiculo[t.valor] }))} valor={f.tipo as TipoVehiculo} onCambiar={cambiar('tipo')} error={errores.tipo} tamano={86} />
            <FilaCampos>
              <Campo etiqueta="Placa" icono="card-outline" value={f.placa} onChangeText={(t) => cambiar('placa')(t.toUpperCase())} placeholder="2345KPT" autoCapitalize="characters" maxLength={10} error={errores.placa} />
              <Campo etiqueta="Modelo" icono="car-outline" value={f.modelo} onChangeText={cambiar('modelo')} placeholder="Furgoneta mediana 2.5" error={errores.modelo} />
            </FilaCampos>
            <FilaCampos>
              <Campo etiqueta="Año" icono="calendar-outline" value={f.anio} onChangeText={cambiar('anio')} keyboardType="number-pad" maxLength={4} placeholder="2021" error={errores.anio} />
              {editando ? (
                <Campo etiqueta="Kilometraje actual" icono="speedometer-outline" value={f.km} editable={false} ayuda="Cambia con cada lectura del tablero" />
              ) : (
                <Campo etiqueta="Kilometraje del tablero" icono="speedometer-outline" value={f.km} onChangeText={cambiar('km')} keyboardType="number-pad" placeholder="45300" error={errores.km} />
              )}
            </FilaCampos>
          </Hoja>
        </Aparece>
        <Aparece indice={1}>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Uso y conductor" icono="person" />
            <FilaCampos>
              <Campo etiqueta="Nombre corto" icono="pricetag-outline" value={f.alias} onChangeText={cambiar('alias')} placeholder="Reparto norte" error={errores.alias} />
              <Campo etiqueta="Color" icono="color-palette-outline" value={f.color} onChangeText={cambiar('color')} placeholder="Blanco" error={errores.color} />
            </FilaCampos>
            <Campo etiqueta="Conductor habitual" icono="person-outline" value={f.conductor} onChangeText={cambiar('conductor')} placeholder="Nombre y apellido" autoCapitalize="words" error={errores.conductor} />
            <Campo etiqueta="Notas" icono="document-text-outline" value={f.notas} onChangeText={cambiar('notas')} multiline placeholder="Ruta, detalles de la carrocería, llaves de repuesto…" error={errores.notas} />
          </Hoja>
        </Aparece>
      </Pantalla>
    </Restringido>
  );
}
