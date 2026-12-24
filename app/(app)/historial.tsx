import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Miniatura, SelectorVehiculo, VisorComprobante } from '../../src/components/flota';
import { Aparece, Aviso, BotonRedondo, Buscador, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Rejilla, Separador, TituloSeccion, useDialogos, VerMas } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { comprobanteDe, listarHistorial, type Evento, type TipoEvento } from '../../src/db/historial';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { useVehiculos } from '../../src/hooks/useVehiculos';
import { compartirTexto } from '../../src/lib/compartir';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { agruparPorFecha, filtrarEventos, textoHistorial, tituloEvento } from '../../src/lib/historial';
import { miles } from '../../src/lib/mantenimiento';
import { volver } from '../../src/lib/navegacion';
import { filtroVehiculo, usePermiso, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Filtro = 'todo' | TipoEvento;
const CATALOGO = { lectura: 'vehiculo', servicio: 'servicio', gasto: 'categoria', documento: 'documento' } as const;

/** Historial del vehículo o de la flota: lecturas, servicios, gastos y documentos, con costos y comprobantes. */
export default function Historial() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const verCostos = usePermiso('verCostos');
  const p = useLocalSearchParams<{ vehiculo?: string; tipo?: TipoEvento }>();
  const { datos: vehiculos } = useVehiculos();
  const fijo = filtroVehiculo(sesion);
  const [vehiculo, setVehiculo] = useState(p.vehiculo ?? '');
  const [filtro, setFiltro] = useState<Filtro>(p.tipo ?? 'todo');
  const [busqueda, setBusqueda] = useState('');
  const [visor, setVisor] = useState<{ foto: string; titulo: string } | null>(null);
  const hoy = hoyISO();
  const vehiculoId = fijo ?? (vehiculo ? Number(vehiculo) : null);
  const { datos, error, recargar } = useDatos(() => listarHistorial(db, vehiculoId), [db, vehiculoId]);

  const porTexto = useMemo(() => filtrarEventos(datos ?? [], busqueda), [datos, busqueda]);
  const lista = filtro === 'todo' ? porTexto : porTexto.filter((e) => e.tipo === filtro);
  const { visibles, quedan, verMas } = useTanda(lista, `${filtro}|${busqueda}|${vehiculoId}`);
  const grupos = agruparPorFecha(visibles, hoy, sumarDias(hoy, -1));
  const cuenta = (t: Filtro) => (t === 'todo' ? porTexto.length : porTexto.filter((e) => e.tipo === t).length);
  const placa = vehiculos?.find((v) => v.id === vehiculoId)?.placa;
  const total = lista.reduce((s, e) => s + (e.monto ?? 0), 0);

  async function compartir() {
    const r = await compartirTexto(textoHistorial(lista, placa ? `Historial de ${placa} (KilometrajeYa)` : 'Historial de la flota (KilometrajeYa)'), 'Historial');
    if (r === 'copiado') dialogos.toast('Historial copiado para pegar donde quieras', { tipo: 'info' });
  }

  async function abrir(e: Evento) {
    if (e.comprobante) {
      const foto = await comprobanteDe(db, e.tipo, e.id);
      if (foto) return setVisor({ foto, titulo: `${tituloEvento(e)} · ${e.placa}` });
    }
    router.push({ pathname: '/vehiculo/[id]', params: { id: e.vehiculo_id } });
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={placa ? `Historial de ${placa}` : 'Historial'}
          subtitulo={datos ? `${lista.length} registros${verCostos && total ? ` · ${formatearMonto(total)}` : ''}` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={lista.length ? <BotonRedondo icono="share-social-outline" etiqueta="Compartir historial" onPress={compartir} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por servicio, taller, nota o placa" />
          <Chips<Filtro>
            etiqueta="Tipo de registro"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todo', texto: `Todo · ${cuenta('todo')}`, icono: 'albums' },
              { valor: 'servicio', texto: `Servicios · ${cuenta('servicio')}`, icono: 'construct' },
              { valor: 'gasto', texto: `Gastos · ${cuenta('gasto')}`, icono: 'receipt' },
              { valor: 'lectura', texto: `Lecturas · ${cuenta('lectura')}`, icono: 'speedometer' },
              { valor: 'documento', texto: `Documentos · ${cuenta('documento')}`, icono: 'shield-checkmark' },
            ]}
          />
          {!fijo && vehiculos && vehiculos.length > 1 ? <SelectorVehiculo etiqueta="Vehículo" vehiculos={vehiculos} valor={vehiculo} onCambiar={(v) => setVehiculo(v === vehiculo ? '' : v)} /> : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Hoja><EsqueletoLista filas={6} /></Hoja>
      ) : datos.length === 0 ? (
        <Aviso imagen={vacios.servicios} titulo="Sin registros" mensaje="Las lecturas, servicios, gastos y documentos aparecen aquí, ordenados por fecha." />
      ) : lista.length === 0 ? (
        <Aviso imagen={vacios.busqueda} titulo="Sin resultados" mensaje="Ningún registro coincide con la búsqueda o el filtro." accion="Quitar filtros" iconoAccion="close-circle-outline" onAccion={() => { setBusqueda(''); setFiltro('todo'); }} />
      ) : (
        <Rejilla maximo={2}>
          {grupos.map((g, gi) => (
            <View key={g.fecha} style={{ gap: espacios.s }}>
              <Aparece indice={Math.min(gi + 1, 8)}>
                <TituloSeccion titulo={g.titulo} subtitulo={`${g.items.length} ${g.items.length === 1 ? 'registro' : 'registros'}`} />
              </Aparece>
              <Hoja relleno={espacios.m}>
                {g.items.map((e, i) => (
                  <View key={`${e.tipo}-${e.id}`}>
                    {i > 0 ? <Separador /> : null}
                    <FilaEvento e={e} conPlaca={!vehiculoId} conMonto={verCostos || e.tipo === 'gasto'} onPress={() => abrir(e)} />
                  </View>
                ))}
              </Hoja>
            </View>
          ))}
        </Rejilla>
      )}
      {datos && lista.length > 0 ? <VerMas quedan={quedan} onPress={verMas} cosa="registros" /> : null}
      <VisorComprobante foto={visor?.foto ?? null} titulo={visor?.titulo ?? ''} onCerrar={() => setVisor(null)} />
    </Pantalla>
  );
}

function FilaEvento({ e, conPlaca, conMonto, onPress }: { e: Evento; conPlaca: boolean; conMonto: boolean; onPress: () => void }) {
  const detalle = [conPlaca ? e.placa : null, e.km != null ? `${miles(e.km)} km` : null, e.detalle].filter(Boolean).join(' · ');
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${tituloEvento(e)}, ${detalle}`} className="py-[8px]">
      <View className="flex-row items-center gap-[12px]">
        {e.tipo === 'lectura' ? (
          <View className="w-[46px] h-[46px] rounded-[23px] bg-secundario items-center justify-center">
            <Ionicons name="speedometer" size={22} color={colores.blanco} />
          </View>
        ) : (
          <Miniatura catalogo={CATALOGO[e.tipo]} clave={e.clave} tamano={46} />
        )}
        <View className="flex-1 min-w-[0px]">
          <View className="flex-row items-center gap-[6px]">
            <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta shrink" numberOfLines={1}>
              {tituloEvento(e)}
            </Text>
            {e.comprobante ? <Ionicons name="attach" size={15} color={colores.secundario} accessibilityLabel="Con comprobante" /> : null}
          </View>
          <Text className="text-[13px] text-gris dark:text-noche-gris mt-[2px]" numberOfLines={1}>
            {detalle}
          </Text>
        </View>
        {conMonto && e.monto ? <Text className="text-[14px] font-extrabold text-exito-oscuro dark:text-noche-exito-texto">{formatearMonto(e.monto)}</Text> : null}
      </View>
    </Pulsa>
  );
}
