import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';

import { FilaAlerta, FilaVehiculo } from '../../../src/components/flota';
import { cargarInicio } from '../../../src/components/inicio/cargarInicio';
import { HeroInicio } from '../../../src/components/inicio/HeroInicio';
import { AccesoRapido, Aparece, Avatar, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, Rejilla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { SeccionDocumentos } from '../../../src/components/vehiculo/SeccionDocumentos';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { hoyISO } from '../../../src/lib/fechas';
import { saludoPorHora } from '../../../src/lib/format';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, filtroVehiculo, usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const filtro = filtroVehiculo(sesion);
  const verCostos = usePermiso('verCostos');
  const gestiona = usePermiso('gestionarVehiculos');
  const registraServicio = usePermiso('registrarServicio');
  const hoy = hoyISO();
  const foto = useFotoPerfil();
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => cargarInicio(db, filtro, hoy, sesion), [db, filtro, hoy, sesion]);

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await cerrarSesion();
  }

  const nombre = sesion?.nombre ?? '';
  const sinVehiculos = datos !== null && datos.vehiculos.length === 0;

  return (
    <Pantalla
      conBarraInferior
      solape={36}
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => { setRefrescando(true); await recargar(); setRefrescando(false); }} />}
      encabezado={
        <EncabezadoApp
          solape={36}
          izquierda={
            <Pressable onPress={() => router.push('/perfil')} accessibilityRole="button" accessibilityLabel="Mi perfil">
              <Avatar nombre={nombre || '?'} foto={foto} tamano={52} claro />
            </Pressable>
          }
          antetitulo={`${saludoPorHora(new Date().getHours())} · @${sesion?.usuario ?? ''}`}
          titulo={nombre}
          subtitulo={sesion ? `${etiquetaRol(sesion.rol)} · ${datos?.resumen.flota.nombre ?? ''}` : undefined}
          acciones={
            <>
              <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={datos?.noLeidos} onPress={() => router.push('/notificaciones')} />
              <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={salir} />
            </>
          }
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Revisa el espacio del teléfono e inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <HeroInicio datos={datos} hoy={hoy} verCostos={verCostos} />
          </Aparece>
          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="speedometer" titulo="Km" subtitulo="cargar lectura" onPress={() => router.push('/lectura')} />
            {registraServicio ? <AccesoRapido icono="construct" titulo="Servicio" subtitulo="registrar" onPress={() => router.push('/servicio-form')} /> : null}
            <AccesoRapido icono="receipt" titulo="Gasto" subtitulo="combustible y más" variante="acento" onPress={() => router.push('/gasto-form')} />
          </Aparece>
          <Aparece indice={2} className="flex-row gap-[12px]">
            {verCostos ? <AccesoRapido icono="cash" titulo="Costo/km" subtitulo="comparar flota" variante="oscuro" onPress={() => router.push('/costo-km')} /> : null}
            <AccesoRapido icono="shield-checkmark" titulo="Documentos" subtitulo="vencimientos" variante="oscuro" onPress={() => router.push('/documentos')} />
            <AccesoRapido icono="time" titulo="Historial" subtitulo="con costos" variante="oscuro" onPress={() => router.push('/historial')} />
          </Aparece>
          <Aparece indice={2} className="flex-row gap-[12px]">
            {verCostos ? <AccesoRapido icono="bar-chart" titulo="Estadísticas" subtitulo="con gráficos" onPress={() => router.push('/estadisticas')} /> : null}
            <AccesoRapido icono="wallet" titulo="Gastos" subtitulo="del mes" onPress={() => router.push('/gastos')} />
            <AccesoRapido icono="help-buoy" titulo="Ayuda" subtitulo="y reclamos" variante="acento" onPress={() => router.push('/ayuda')} />
          </Aparece>

          {sinVehiculos ? (
            <Aparece indice={3}>
              <Aviso
                imagen={vacios.vehiculos}
                titulo="¡Bienvenido a KilometrajeYa!"
                mensaje={gestiona ? 'Agrega tu primer vehículo con su kilometraje; la app arma el plan de mantenimiento y te avisa cuándo toca cada servicio.' : 'Todavía no hay vehículos en la flota. Pídele al encargado que los agregue.'}
                accion={gestiona ? 'Agregar mi primer vehículo' : undefined}
                iconoAccion="add-circle-outline"
                onAccion={() => router.push('/vehiculo-form')}
              />
            </Aparece>
          ) : (
            <Rejilla maximo={2}>
              <View style={{ gap: espacios.s }}>
                <Aparece indice={3}>
                  <TituloSeccion titulo="Lo más urgente" subtitulo="Servicios vencidos y próximos" icono="flash" accion="Ver alertas" onAccion={() => router.push('/alertas')} />
                </Aparece>
                <Aparece indice={4}>
                  <Hoja relleno={espacios.m}>
                    {datos.urgentes.length === 0 ? (
                      <Aviso plano imagen={vacios.alDia} titulo="Todo al día" mensaje="Ningún servicio está próximo ni vencido." />
                    ) : (
                      datos.urgentes.slice(0, 4).map((a, i) => (
                        <View key={a.id}>
                          {i > 0 ? <Separador /> : null}
                          <FilaAlerta a={a} conPlaca={!filtro} onPress={() => router.push({ pathname: '/vehiculo/[id]', params: { id: a.vehiculo_id } })} />
                        </View>
                      ))
                    )}
                  </Hoja>
                </Aparece>
              </View>
              <View style={{ gap: espacios.s }}>
                {datos.documentos.length ? (
                  <>
                    <Aparece indice={5}>
                      <TituloSeccion titulo="Documentos por vencer" icono="shield-checkmark" accion="Ver todos" onAccion={() => router.push('/documentos')} />
                    </Aparece>
                    <Aparece indice={6}>
                      <SeccionDocumentos documentos={datos.documentos.slice(0, 3)} conPlaca={!filtro} onPress={(d) => router.push({ pathname: '/vehiculo/[id]', params: { id: d.vehiculo_id } })} />
                    </Aparece>
                  </>
                ) : null}
                <Aparece indice={7}>
                  <TituloSeccion titulo={datos.favoritos.length ? 'Favoritos' : filtro ? 'Mi vehículo' : 'Vehículos'} icono={datos.favoritos.length ? 'star' : 'car'} accion="Ver todos" onAccion={() => router.push(datos.favoritos.length ? '/favoritos' : '/vehiculos')} />
                </Aparece>
                <Aparece indice={8}>
                  <Hoja relleno={espacios.m}>
                    {(datos.favoritos.length ? datos.favoritos : datos.vehiculos).slice(0, 3).map((v, i) => (
                      <View key={v.id}>
                        {i > 0 ? <Separador /> : null}
                        <FilaVehiculo v={v} {...(datos.resumen.porVehiculo.get(v.id) ?? { estado: 'al-dia', pendientes: 0 })} favorito={datos.favoritos.some((f) => f.id === v.id)} onPress={() => router.push({ pathname: '/vehiculo/[id]', params: { id: v.id } })} />
                      </View>
                    ))}
                  </Hoja>
                </Aparece>
              </View>
            </Rejilla>
          )}
        </>
      )}
    </Pantalla>
  );
}
