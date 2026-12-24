import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Aparece, Avatar, BotonContorno, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { datosFlota } from '../../../src/db/ajustes';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';

export default function Ajustes() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const equipo = usePermiso('gestionarEquipo');
  const flota = usePermiso('datosFlota');
  const respaldo = usePermiso('respaldo');
  const costos = usePermiso('verCostos');
  const gestiona = usePermiso('gestionarVehiculos');
  const { datos } = useDatos(() => datosFlota(db), [db]);
  const foto = useFotoPerfil();

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await cerrarSesion();
  }

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          izquierda={<Avatar nombre={sesion?.nombre ?? '?'} foto={foto} tamano={52} claro />}
          antetitulo="Ajustes"
          titulo={sesion?.nombre ?? ''}
          subtitulo={sesion ? `@${sesion.usuario} · ${etiquetaRol(sesion.rol)}` : undefined}
        />
      }
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: 4 }}>
          <Text className="text-[12px] text-gris dark:text-noche-gris font-extrabold uppercase tracking-[0.5px]">Flota</Text>
          <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">{datos?.nombre ?? '…'}</Text>
          <Text className="text-[13.5px] text-gris dark:text-noche-gris">{[datos?.telefono && `Tel. ${datos.telefono}`, datos ? `Aviso ${datos.margenKm} km o ${datos.diasAviso} días antes` : null].filter(Boolean).join(' · ')}</Text>
          {sesion && sesion.rol !== 'encargado' ? <Text className="text-[13.5px] text-gris dark:text-noche-gris">Titular: {sesion.titular}</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Cuenta" icono="person-circle" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="person-circle" texto="Mi perfil" detalle="Foto, nombre y seguridad" onPress={() => router.push('/perfil')} />
          <Separador />
          <OpcionHoja icono="options" texto="Preferencias" detalle="Tema claro u oscuro, tamaño del texto y avisos" onPress={() => router.push('/preferencias')} />
          <Separador />
          <OpcionHoja icono="key" texto="Cambiar contraseña" detalle="Pide la actual por seguridad" onPress={() => router.push('/cambiar-clave')} />
          {equipo ? (
            <>
              <Separador />
              <OpcionHoja icono="people" texto="Equipo y accesos" detalle="Mecánicos y conductores que entran a la flota" onPress={() => router.push('/equipo')} />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
        <TituloSeccion titulo="Flota" icono="car" />
      </Aparece>
      <Aparece indice={4}>
        <Hoja relleno={espacios.m}>
          {flota ? (
            <>
              <OpcionHoja icono="business" texto="Datos de la flota" detalle="Nombre, teléfono, mensaje de aviso y anticipación" onPress={() => router.push('/flota')} />
              <Separador />
            </>
          ) : null}
          <OpcionHoja icono="shield-checkmark" texto="Documentos" detalle="Seguro, revisión técnica y permisos" onPress={() => router.push('/documentos')} />
          <Separador />
          <OpcionHoja icono="wallet" texto="Gastos" detalle="Combustible, reparaciones y comprobantes" onPress={() => router.push('/gastos')} />
          {costos ? (
            <>
              <Separador />
              <OpcionHoja icono="cash" texto="Costo por kilómetro" detalle="Comparación de la flota, PDF y CSV" onPress={() => router.push('/costo-km')} />
            </>
          ) : null}
          {gestiona ? (
            <>
              <Separador />
              <OpcionHoja icono="add-circle" texto="Agregar vehículo" detalle="Con su plan de mantenimiento sugerido" onPress={() => router.push('/vehiculo-form')} />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      {respaldo ? (
        <>
          <Aparece indice={5}>
            <TituloSeccion titulo="Datos" icono="server" />
          </Aparece>
          <Aparece indice={6}>
            <Hoja relleno={espacios.m}>
              <OpcionHoja icono="cloud-download" texto="Respaldo y restauración" detalle="Guardar toda la flota en un archivo o recuperarla" onPress={() => router.push('/respaldo')} />
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={7}>
        <TituloSeccion titulo="Más" icono="apps" />
      </Aparece>
      <Aparece indice={8}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="notifications-circle" texto="Avisos" detalle="Servicios, documentos y respuestas dentro de la app" onPress={() => router.push('/notificaciones')} />
          {costos ? (
            <>
              <Separador />
              <OpcionHoja icono="bar-chart" texto="Estadísticas" detalle="Gasto por mes, por categoría y kilometraje" onPress={() => router.push('/estadisticas')} />
            </>
          ) : null}
          <Separador />
          <OpcionHoja icono="time" texto="Historial" detalle="Lecturas, servicios, gastos y documentos" onPress={() => router.push('/historial')} />
          <Separador />
          <OpcionHoja icono="star" texto="Favoritos" detalle="Vehículos marcados con estrella" variante="acento" onPress={() => router.push('/favoritos')} />
          <Separador />
          <OpcionHoja icono="help-buoy" texto="Ayuda y reclamos" detalle="Preguntas frecuentes, contacto y seguimiento" onPress={() => router.push('/ayuda')} />
          <Separador />
          <OpcionHoja icono="information-circle" texto="Acerca de KilometrajeYa" detalle="Versión, términos y privacidad" variante="oscuro" onPress={() => router.push('/acerca')} />
        </Hoja>
      </Aparece>

      <Aparece indice={9}>
        <View style={{ gap: espacios.s }}>
          <BotonContorno texto="Cerrar sesión" icono="log-out-outline" peligro onPress={salir} />
          <Text className="text-center text-[12px] text-gris dark:text-noche-gris">KilometrajeYa 1.0 · funciona sin internet</Text>
        </View>
      </Aparece>
    </Pantalla>
  );
}
