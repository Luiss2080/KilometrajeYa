import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaAlerta } from '../../../src/components/flota';
import { Aparece, Aviso, BotonRedondo, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Rejilla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { SeccionDocumentos } from '../../../src/components/vehiculo/SeccionDocumentos';
import { resumenFlota } from '../../../src/db/resumen';
import type { Alerta } from '../../../src/db/tipos';
import { useAccionesDocumento } from '../../../src/hooks/useAccionesDocumento';
import { useDatos } from '../../../src/hooks/useDatos';
import { textoTarea } from '../../../src/lib/catalogo';
import { compartirTexto } from '../../../src/lib/compartir';
import { hoyISO } from '../../../src/lib/fechas';
import { textoFaltante, urgencia } from '../../../src/lib/mantenimiento';
import { armarMensaje } from '../../../src/lib/mensajes';
import { filtroVehiculo, usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

type Filtro = 'pendientes' | 'vencido' | 'proximo' | 'todos';

/** HU-02 y HU-03: servicios y documentos próximos o vencidos de la flota, lo más urgente primero. */
export default function Alertas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const registra = usePermiso('registrarServicio');
  const [filtro, setFiltro] = useState<Filtro>('pendientes');
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => resumenFlota(db, hoyISO(), filtroVehiculo(sesion)), [db, sesion]);
  const accionesDocumento = useAccionesDocumento(recargar);
  const pasa = (estado: string) => (filtro === 'todos' ? true : filtro === 'pendientes' ? estado !== 'al-dia' : estado === filtro);
  const alertas = [...(datos?.alertas ?? [])].filter((a) => pasa(a.e.estado)).sort((x, y) => urgencia(x.e) - urgencia(y.e));
  const documentos = (datos?.documentos ?? []).filter((d) => pasa(d.estado));

  async function compartir(a: Alerta) {
    const texto = armarMensaje(datos?.flota.plantilla ?? '', { conductor: a.conductor ?? '', placa: a.placa, servicio: textoTarea(a.tarea), cuando: textoFaltante(a.e).toLowerCase() });
    const r = await compartirTexto(texto, `Aviso para ${a.placa}`);
    if (r === 'copiado') dialogos.toast('Mensaje copiado para pegar en WhatsApp', { tipo: 'info' });
  }

  function acciones(a: Alerta) {
    dialogos.opciones(`${textoTarea(a.tarea)} · ${a.placa}`, [
      ...(registra ? [{ icono: 'construct' as const, texto: 'Registrar el servicio', detalle: 'Reinicia el contador', variante: 'exito' as const, onPress: () => router.push({ pathname: '/servicio-form', params: { vehiculo: a.vehiculo_id, tarea: a.tarea } }) }] : []),
      { icono: 'speedometer', texto: 'Cargar kilometraje', onPress: () => router.push({ pathname: '/lectura', params: { vehiculo: a.vehiculo_id } }) },
      { icono: 'logo-whatsapp', texto: 'Avisar al conductor', detalle: 'Comparte el mensaje por WhatsApp u otra app', onPress: () => compartir(a) },
      { icono: 'car', texto: `Ver ${a.placa}`, onPress: () => router.push({ pathname: '/vehiculo/[id]', params: { id: a.vehiculo_id } }) },
    ]);
  }

  return (
    <Pantalla
      conBarraInferior
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => { setRefrescando(true); await recargar(); setRefrescando(false); }} />}
      encabezado={
        <EncabezadoApp
          titulo="Alertas"
          subtitulo={datos ? `${datos.vencidos} vencidas · ${datos.proximos} próximas` : 'Cargando…'}
          acciones={<BotonRedondo icono="notifications-outline" etiqueta="Notificaciones" onPress={() => router.push('/notificaciones')} />}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Mostrar"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'pendientes', texto: `Pendientes · ${(datos?.vencidos ?? 0) + (datos?.proximos ?? 0)}`, icono: 'flash' },
              { valor: 'vencido', texto: `Vencidas · ${datos?.vencidos ?? 0}`, icono: 'alert-circle' },
              { valor: 'proximo', texto: `Próximas · ${datos?.proximos ?? 0}`, icono: 'time' },
              { valor: 'todos', texto: 'Todo el plan', icono: 'list' },
            ]}
          />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Hoja><EsqueletoLista filas={5} /></Hoja>
      ) : alertas.length === 0 && documentos.length === 0 ? (
        <Aviso imagen={vacios.alDia} titulo="Todo al día" mensaje="Ningún servicio ni documento está próximo ni vencido. Sigue cargando el kilometraje para que las alertas lleguen a tiempo." accion={filtro !== 'todos' ? 'Ver todo el plan' : undefined} onAccion={() => setFiltro('todos')} />
      ) : (
        <Rejilla maximo={2}>
          <View style={{ gap: espacios.s }}>
            <Aparece indice={1}>
              <TituloSeccion titulo="Mantenimiento" subtitulo={`${alertas.length} ${alertas.length === 1 ? 'servicio' : 'servicios'}`} icono="construct" />
            </Aparece>
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {alertas.length === 0 ? (
                  <Aviso plano imagen={vacios.alDia} mensaje="Ningún servicio en este filtro." />
                ) : (
                  alertas.map((a, i) => (
                    <View key={a.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaAlerta a={a} conPlaca={!filtroVehiculo(sesion)} onPress={() => acciones(a)} />
                    </View>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>
          <View style={{ gap: espacios.s }}>
            <Aparece indice={3}>
              <TituloSeccion titulo="Documentos" subtitulo={`${documentos.length} ${documentos.length === 1 ? 'documento' : 'documentos'}`} icono="shield-checkmark" accion="Ver todos" onAccion={() => router.push('/documentos')} />
            </Aparece>
            <Aparece indice={4}>
              <SeccionDocumentos documentos={documentos} onPress={accionesDocumento} conPlaca={!filtroVehiculo(sesion)} />
            </Aparece>
          </View>
        </Rejilla>
      )}
    </Pantalla>
  );
}
