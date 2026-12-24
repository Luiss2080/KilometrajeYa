import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { FilaAlerta } from '../../../src/components/flota';
import { Aparece, AccesoRapido, Aviso, BotonContorno, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { FichaVehiculo } from '../../../src/components/vehiculo/FichaVehiculo';
import { SeccionDocumentos } from '../../../src/components/vehiculo/SeccionDocumentos';
import { quitarAccesosDeVehiculo } from '../../../src/db/cuentas';
import { cargarDetalleVehiculo } from '../../../src/db/detalleVehiculo';
import { alternarFavorito } from '../../../src/db/favoritos';
import { datosReporteVehiculo } from '../../../src/db/reporteVehiculo';
import { borrarVehiculo, contarRelacionados } from '../../../src/db/vehiculos';
import { useAccionesDocumento } from '../../../src/hooks/useAccionesDocumento';
import { useDatos } from '../../../src/hooks/useDatos';
import { useReporte } from '../../../src/hooks/useReporte';
import { textoTarea } from '../../../src/lib/catalogo';
import { MENSAJE_RP05 } from '../../../src/lib/costos';
import { fechaCorta, hoyISO } from '../../../src/lib/fechas';
import { formatearMonto } from '../../../src/lib/format';
import { miles } from '../../../src/lib/mantenimiento';
import { volver } from '../../../src/lib/navegacion';
import { reprogramarAvisos } from '../../../src/lib/notificaciones';
import { htmlReporteVehiculo } from '../../../src/lib/reportePdf';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

export default function DetalleVehiculo() {
  const { id: param } = useLocalSearchParams<{ id: string }>();
  const id = Number(param);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const gestiona = usePermiso('gestionarVehiculos');
  const registraServicio = usePermiso('registrarServicio');
  const planes = usePermiso('gestionarPlanes');
  const costos = usePermiso('verCostos');
  const { generando, generar } = useReporte();
  const { datos, error, recargar } = useDatos(() => cargarDetalleVehiculo(db, id, sesion?.cuentaId ?? 0, hoyISO()), [db, id, sesion?.cuentaId]);
  const accionesDocumento = useAccionesDocumento(recargar);

  if (error || datos === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Vehículo" onAtras={() => volver(router)} />}>
        {error ? <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} /> : <Cargando />}
      </Pantalla>
    );
  }
  const { vehiculo: v, resumen, servicios, favorito, costo, rango } = datos;
  const estado = resumen.porVehiculo.get(v.id) ?? { estado: 'al-dia' as const, pendientes: 0 };
  const ir = (pathname: '/lectura' | '/servicio-form' | '/gasto-form' | '/documento-form' | '/planes' | '/historial' | '/gastos', extra: Record<string, string | number> = {}) => router.push({ pathname, params: { vehiculo: v.id, ...extra } });

  async function favoritoAlternar() {
    const ahora = await alternarFavorito(db, sesion?.cuentaId ?? 0, v.id);
    dialogos.toast(ahora ? `${v.placa} quedó en favoritos` : `${v.placa} salió de favoritos`);
    recargar();
  }

  async function borrar() {
    const n = await contarRelacionados(db, v.id);
    const ok = await dialogos.confirmar({
      titulo: `¿Borrar ${v.placa}?`,
      mensaje: `Se borran también ${n.lecturas} lecturas, ${n.servicios} servicios, ${n.gastos} gastos y ${n.documentos} documentos, con sus fotos. Esta acción no se puede deshacer.`,
      peligro: true,
      textoAceptar: 'Borrar vehículo',
    });
    if (!ok) return;
    await borrarVehiculo(db, v.id);
    if (sesion) await quitarAccesosDeVehiculo(sesion.base, v.id).catch(() => 0);
    reprogramarAvisos(db).catch(() => undefined);
    dialogos.toast('Vehículo borrado');
    router.replace('/vehiculos');
  }

  function masOpciones() {
    dialogos.opciones(v.placa, [
      { icono: favorito ? 'star' : 'star-outline', texto: favorito ? 'Quitar de favoritos' : 'Marcar como favorito', variante: 'acento', onPress: favoritoAlternar },
      ...(gestiona ? [{ icono: 'create' as const, texto: 'Editar datos', onPress: () => router.push({ pathname: '/vehiculo-form', params: { id: v.id } }) }] : []),
      ...(costos ? [{ icono: 'document-text' as const, texto: 'Reporte en PDF', detalle: 'Últimos 3 meses', onPress: reporte }] : []),
      ...(gestiona ? [{ icono: 'trash' as const, texto: 'Borrar vehículo', peligro: true, onPress: borrar }] : []),
    ]);
  }

  function reporte() {
    generar(async () => {
      const d = await datosReporteVehiculo(db, v.id, rango, hoyISO());
      return d ? htmlReporteVehiculo(d) : null;
    }, `Reporte de ${v.placa}`);
  }

  function accionesAlerta(a: (typeof resumen.alertas)[number]) {
    dialogos.opciones(`${textoTarea(a.tarea)} · ${v.placa}`, [
      ...(registraServicio ? [{ icono: 'construct' as const, texto: 'Registrar el servicio', detalle: 'Reinicia el contador', variante: 'exito' as const, onPress: () => ir('/servicio-form', { tarea: a.tarea }) }] : []),
      ...(planes ? [{ icono: 'options' as const, texto: 'Cambiar el intervalo', onPress: () => ir('/planes') }] : []),
      { icono: 'time' as const, texto: 'Servicios anteriores', onPress: () => ir('/historial', { tipo: 'servicio' }) },
    ]);
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={v.placa}
          subtitulo={v.alias ?? v.modelo ?? undefined}
          onAtras={() => volver(router, '/vehiculos')}
          acciones={<BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={masOpciones} />}
        />
      }
    >
      <Aparece>
        <FichaVehiculo v={v} estado={estado} />
      </Aparece>
      <Aparece indice={1} className="flex-row gap-[12px]">
        <AccesoRapido icono="speedometer" titulo="Km" subtitulo="cargar lectura" onPress={() => ir('/lectura')} />
        {registraServicio ? <AccesoRapido icono="construct" titulo="Servicio" subtitulo="registrar" variante="oscuro" onPress={() => ir('/servicio-form')} /> : null}
        <AccesoRapido icono="receipt" titulo="Gasto" subtitulo="combustible y más" variante="acento" onPress={() => ir('/gasto-form')} />
      </Aparece>

      <Aparece indice={2}>
        <TituloSeccion titulo="Mantenimiento" subtitulo={`${resumen.alertas.filter((a) => a.e.estado !== 'al-dia').length} pendientes`} icono="construct" accion={planes ? 'Intervalos' : undefined} onAccion={() => ir('/planes')} />
      </Aparece>
      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          {resumen.alertas.length === 0 ? (
            <Aviso plano imagen={vacios.servicios} mensaje="Este vehículo no tiene servicios programados." accion={planes ? 'Programar servicios' : undefined} onAccion={() => ir('/planes')} />
          ) : (
            resumen.alertas.map((a, i) => (
              <View key={a.id}>
                {i > 0 ? <Separador /> : null}
                <FilaAlerta a={a} conPlaca={false} onPress={() => accionesAlerta(a)} />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>

      <Aparece indice={4}>
        <TituloSeccion titulo="Documentos" subtitulo="Seguro, revisión técnica y permisos" icono="shield-checkmark" accion={accionesDocumento ? 'Agregar' : undefined} onAccion={() => ir('/documento-form')} />
      </Aparece>
      <Aparece indice={5}>
        <SeccionDocumentos documentos={resumen.documentos} onPress={accionesDocumento} />
      </Aparece>

      {costos ? (
        <>
          <Aparece indice={6}>
            <TituloSeccion titulo="Costos" subtitulo={rango.texto} icono="cash" accion="Ver gastos" onAccion={() => ir('/gastos')} />
          </Aparece>
          <Aparece indice={7}>
            <Hoja relleno={espacios.l}>
              <FilaDato etiqueta="Gasto total" valor={formatearMonto(costo.gasto)} />
              <FilaDato etiqueta="Km recorridos" valor={`${miles(costo.recorrido)} km`} />
              <FilaDato etiqueta="Costo por kilómetro" valor={costo.ok ? formatearMonto(costo.porKm) : costo.motivo === 'faltan-lecturas' ? 'Faltan datos' : 'Sin recorrido'} destacado separador={false} />
              {!costo.ok && costo.motivo === 'faltan-lecturas' ? <Aviso plano icono="information-circle-outline" mensaje={MENSAJE_RP05} /> : null}
              <BotonContorno texto="Reporte en PDF" icono="document-text-outline" onPress={reporte} deshabilitado={generando} className="mt-[12px]" />
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={8}>
        <TituloSeccion titulo="Últimos servicios" icono="time" accion="Historial" onAccion={() => ir('/historial')} />
      </Aparece>
      <Aparece indice={9}>
        <Hoja relleno={espacios.m}>
          {servicios.length === 0 ? (
            <Aviso plano imagen={vacios.servicios} mensaje="Todavía no se registró ningún servicio." />
          ) : (
            servicios.slice(0, 4).map((s, i) => (
              <View key={s.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja icono="construct" texto={textoTarea(s.tipo)} detalle={`${fechaCorta(s.fecha)}${s.km != null ? ` · ${miles(s.km)} km` : ''}${s.taller ? ` · ${s.taller}` : ''}${costos ? ` · ${formatearMonto(s.costo)}` : ''}`} onPress={() => router.push({ pathname: '/historial', params: { vehiculo: v.id, tipo: 'servicio' } })} />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
