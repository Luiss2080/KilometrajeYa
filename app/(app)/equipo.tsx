import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, Campo, Cargando, Chip, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Restringido } from '../../src/components/flota';
import { crearCuentaEquipo, eliminarCuentaEquipo, ERROR_USUARIO_TOMADO, listarEquipo, restablecerClaveEquipo, type Cuenta } from '../../src/db/cuentas';
import { listarVehiculos } from '../../src/db/vehiculos';
import { useDatos } from '../../src/hooks/useDatos';
import { validarRegistro, type ErroresRegistro, type FormRegistro } from '../../src/lib/cuenta';
import { cantidad } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { etiquetaRol } from '../../src/lib/roles';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

type RolEquipo = 'mecanico' | 'conductor';
const VACIO: FormRegistro = { nombre: '', usuario: '', clave: '', confirmar: '' };

export default function PantallaEquipo() {
  return (
    <Restringido accion="gestionarEquipo" titulo="Equipo">
      <Equipo />
    </Restringido>
  );
}

function Equipo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [creando, setCreando] = useState(false);
  const [rol, setRol] = useState<RolEquipo>('mecanico');
  const [ficha, setFicha] = useState<{ id: number; nombre: string } | null>(null);
  const [f, setF] = useState<FormRegistro>(VACIO);
  const [errores, setErrores] = useState<ErroresRegistro & { ficha?: string }>({});
  const [restablecer, setRestablecer] = useState<Cuenta | null>(null);
  const [clave, setClave] = useState('');
  const [errorClave, setErrorClave] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  const { datos, error, recargar } = useDatos(async () => {
    const [cuentas, vehiculos] = await Promise.all([listarEquipo(sesion!.cuentaId), listarVehiculos(db)]);
    return { cuentas, vehiculos };
  }, [db, sesion?.cuentaId]);

  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormRegistro) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };
  const nombreFicha = (id: number | null) => datos?.vehiculos.find((v) => v.id === id)?.placa;

  function elegirFicha() {
    const conAcceso = new Set(datos?.cuentas.filter((c) => c.rol === 'conductor').map((c) => c.vehiculo_id));
    dialogos.opciones(
      'Vehículo del conductor',
      (datos?.vehiculos ?? []).map((v) => ({
        icono: 'car' as const,
        texto: v.placa,
        detalle: conAcceso.has(v.id) ? 'Ya tiene un conductor con acceso' : [v.modelo, v.conductor].filter(Boolean).join(' · '),
        marcada: ficha?.id === v.id,
        onPress: () => {
          setFicha({ id: v.id, nombre: v.placa });
          setF((p) => ({ ...p, nombre: p.nombre || v.conductor || '' }));
        },
      })),
    );
  }

  async function crear() {
    const e: ErroresRegistro & { ficha?: string } = validarRegistro(f);
    if (rol === 'conductor' && !ficha) e.ficha = 'Elige el vehículo que maneja';
    setErrores(e);
    if (Object.keys(e).length || !sesion) return;
    setGuardando(true);
    try {
      await crearCuentaEquipo(sesion.cuentaId, { usuario: f.usuario, nombre: f.nombre, clave: f.clave, rol, vehiculo_id: ficha?.id });
      setCreando(false);
      setF(VACIO);
      setFicha(null);
      await recargar();
      dialogos.avisar({
        titulo: 'Acceso creado',
        mensaje: `Entrega el usuario «${f.usuario.trim()}» y la contraseña a ${f.nombre.trim()}. ${rol === 'conductor' ? 'Va a ver solo su vehículo y podrá cargar el kilometraje y sus gastos.' : 'Va a poder registrar servicios, lecturas y gastos de toda la flota.'}`,
        tipo: 'exito',
      });
    } catch (err) {
      if (err instanceof Error && err.message === ERROR_USUARIO_TOMADO) setErrores({ usuario: ERROR_USUARIO_TOMADO });
      else dialogos.avisar({ titulo: 'No se pudo crear', mensaje: err instanceof Error ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function guardarClave() {
    if (!restablecer || !sesion) return;
    if (clave.length < 6) return setErrorClave(clave ? 'Mínimo 6 caracteres' : 'Completa este campo');
    await restablecerClaveEquipo(sesion.cuentaId, restablecer.id, clave);
    setRestablecer(null);
    setClave('');
    dialogos.avisar({ titulo: 'Contraseña cambiada', mensaje: `Avísale a ${restablecer.nombre} su contraseña nueva.`, tipo: 'exito' });
  }

  async function quitar(c: Cuenta) {
    const ok = await dialogos.confirmar({ titulo: `¿Quitar el acceso de ${c.nombre}?`, mensaje: 'Ya no va a poder entrar. Los datos de la flota no se borran.', tipo: 'aviso', peligro: true, textoAceptar: 'Quitar acceso' });
    if (!ok || !sesion) return;
    await eliminarCuentaEquipo(sesion.cuentaId, c.id);
    recargar();
  }

  function opciones(c: Cuenta) {
    dialogos.opciones(c.nombre, [
      { icono: 'key', texto: 'Poner contraseña nueva', detalle: 'Si la olvidó', onPress: () => setRestablecer(c) },
      { icono: 'person-remove', texto: 'Quitar acceso', peligro: true, onPress: () => quitar(c) },
    ]);
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Equipo y accesos"
          subtitulo={!datos ? 'Cargando…' : datos.cuentas.length ? `${cantidad(datos.cuentas.length, 'cuenta')} además de la tuya` : 'Solo tu cuenta por ahora'}
          onAtras={() => volver(router)}
          acciones={!creando ? <BotonRedondo icono="person-add" etiqueta="Dar acceso" onPress={() => setCreando(true)} /> : null}
        />
      }
    >
      {restablecer ? (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Contraseña nueva" subtitulo={`Para @${restablecer.usuario}`} />
            <Campo etiqueta="Contraseña nueva" icono="lock-closed-outline" value={clave} onChangeText={setClave} secreto error={errorClave} />
            <BotonDegradado texto="Guardar contraseña" icono="key-outline" onPress={guardarClave} />
            <BotonContorno texto="Cancelar" onPress={() => setRestablecer(null)} />
          </Hoja>
        </Aparece>
      ) : null}

      {creando ? (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Nuevo acceso" subtitulo="Cada persona entra con su usuario en este teléfono" />
            <Chips<RolEquipo>
              etiqueta="Rol"
              valor={rol}
              onCambiar={(r) => {
                setRol(r);
                setFicha(null);
              }}
              opciones={[
                { valor: 'mecanico', texto: 'Mecánico', icono: 'construct' },
                { valor: 'conductor', texto: 'Conductor', icono: 'car' },
              ]}
            />
            {rol === 'conductor' ? (
              <View style={{ gap: 6 }}>
                <View className="border-[1.5px] border-linea dark:border-noche-linea rounded-boton px-[8px]" style={errores.ficha ? { borderColor: colores.peligro } : null}>
                  <OpcionHoja icono="person" texto={ficha ? ficha.nombre : 'Elegir el vehículo'} detalle="Solo verá este vehículo" onPress={elegirFicha} />
                </View>
                {errores.ficha ? <Text className="text-peligro dark:text-noche-peligro text-[12.5px] font-semibold ml-[12px]">{errores.ficha}</Text> : null}
              </View>
            ) : null}
            <Campo etiqueta="Nombre" icono="happy-outline" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" />
            <Campo etiqueta="Usuario" icono="person-outline" value={f.usuario} onChangeText={set('usuario')} error={errores.usuario} autoCapitalize="none" autoCorrect={false} />
            <Campo etiqueta="Contraseña" icono="lock-closed-outline" value={f.clave} onChangeText={set('clave')} error={errores.clave} secreto />
            <Campo etiqueta="Repite la contraseña" icono="shield-checkmark-outline" value={f.confirmar} onChangeText={set('confirmar')} error={errores.confirmar} secreto />
            <BotonDegradado texto="Crear acceso" icono="person-add-outline" onPress={crear} cargando={guardando} />
            <BotonContorno texto="Cancelar" onPress={() => setCreando(false)} />
          </Hoja>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : datos.cuentas.length === 0 ? (
        !creando ? (
          <Aviso imagen={vacios.equipo} titulo="Solo tú por ahora" mensaje="Da acceso a tu mecánico y a los conductores, para que carguen el kilometraje, los servicios y los gastos." accion="Dar acceso" iconoAccion="person-add-outline" onAccion={() => setCreando(true)} />
        ) : null
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {datos.cuentas.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono={c.rol === 'conductor' ? 'car' : 'construct'}
                  variante={c.rol === 'conductor' ? 'acento' : 'marca'}
                  texto={c.nombre}
                  detalle={`@${c.usuario}${c.rol === 'conductor' ? ` · ${nombreFicha(c.vehiculo_id) ?? 'vehículo borrado'}` : ''}`}
                  onPress={() => opciones(c)}
                  derecha={<Chip tono={c.rol === 'conductor' ? 'aviso' : 'info'} texto={etiquetaRol(c.rol)} />}
                />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
