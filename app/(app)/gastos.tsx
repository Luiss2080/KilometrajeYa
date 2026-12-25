import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Restringido, SelectorVehiculo, VisorComprobante } from '../../src/components/flota';
import { FilaGasto } from '../../src/components/gastos/FilaGasto';
import { Aparece, Aviso, BotonRedondo, Buscador, Chips, Contador, Deslizable, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Separador, TituloSeccion, useDialogos, VerMas } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { borrarGasto, listarGastos, restaurarGasto } from '../../src/db/gastos';
import type { GastoLista } from '../../src/db/tipos';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { useVehiculos } from '../../src/hooks/useVehiculos';
import { CATEGORIAS, textoCategoria } from '../../src/lib/catalogo';
import { compartirTexto } from '../../src/lib/archivos';
import { aCSV } from '../../src/lib/csv';
import { fechaCorta, hoyISO, sumarDias } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { agruparPorFecha } from '../../src/lib/historial';
import { volver } from '../../src/lib/navegacion';
import { PERIODOS, rangoPeriodo, type ClavePeriodo } from '../../src/lib/periodos';
import { filtroVehiculo, usePermiso, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { useTema } from '../../src/ui/tema';
import { colores, espacios } from '../../src/ui/tokens';

/** HU-04: gastos con filtros por vehículo, categoría, período y búsqueda; total del filtro y exportar CSV. */
export default function Gastos() {
  const db = useSQLiteContext();
  const { c } = useTema();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const borra = usePermiso('borrar');
  const p = useLocalSearchParams<{ vehiculo?: string }>();
  const { datos: vehiculos } = useVehiculos();
  const fijo = filtroVehiculo(sesion);
  const [vehiculo, setVehiculo] = useState(p.vehiculo ?? '');
  const [categoria, setCategoria] = useState<string>('todas');
  const [periodo, setPeriodo] = useState<ClavePeriodo>('mes');
  const [busqueda, setBusqueda] = useState('');
  const [foto, setFoto] = useState<GastoLista | null>(null);
  const hoy = hoyISO();
  const rango = rangoPeriodo(periodo, hoy);
  const vehiculoId = fijo ?? (vehiculo ? Number(vehiculo) : null);
  const { datos, error, recargar } = useDatos(
    () => listarGastos(db, { vehiculoId, categoria: categoria === 'todas' ? null : categoria, desde: rango.desde, hasta: rango.hasta, texto: busqueda }),
    [db, vehiculoId, categoria, rango.desde, rango.hasta, busqueda],
  );
  const lista = datos ?? [];
  const total = lista.reduce((s, g) => s + g.monto, 0);
  const { visibles, quedan, verMas } = useTanda(lista, `${vehiculoId}|${categoria}|${periodo}|${busqueda}`);
  const grupos = agruparPorFecha(visibles, hoy, sumarDias(hoy, -1));

  async function borrar(g: GastoLista) {
    await borrarGasto(db, g.id);
    recargar();
    dialogos.toast(`Gasto de ${formatearMonto(g.monto)} borrado`, { accion: 'Deshacer', onAccion: async () => { await restaurarGasto(db, g); recargar(); } });
  }

  function opciones(g: GastoLista) {
    dialogos.opciones(`${textoCategoria(g.categoria)} · ${formatearMonto(g.monto)}`, [
      { icono: 'create', texto: 'Editar', onPress: () => router.push({ pathname: '/gasto-form', params: { id: g.id } }) },
      ...(g.comprobante ? [{ icono: 'image' as const, texto: 'Ver comprobante', onPress: () => setFoto(g) }] : []),
      { icono: 'car', texto: `Ver ${g.placa}`, onPress: () => router.push({ pathname: '/vehiculo/[id]', params: { id: g.vehiculo_id } }) },
      ...(borra ? [{ icono: 'trash' as const, texto: 'Borrar', peligro: true, onPress: () => borrar(g) }] : []),
    ]);
  }

  async function exportar() {
    const csv = aCSV(['Fecha', 'Placa', 'Categoría', 'Monto (Bs)', 'Litros', 'Km', 'Nota'], lista.map((g) => [g.fecha, g.placa, textoCategoria(g.categoria), g.monto.toFixed(2), g.litros, g.km, g.nota]));
    try {
      await compartirTexto(`gastos-${rango.desde}-${rango.hasta}.csv`, csv, 'text/csv');
    } catch (e) {
      await dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Restringido accion="registrarGasto" titulo="Gastos">
      <Pantalla
        encabezado={
          <EncabezadoApp
            titulo="Gastos"
            subtitulo={rango.texto}
            onAtras={() => volver(router)}
            acciones={
              <>
                {lista.length ? <BotonRedondo icono="download-outline" etiqueta="Exportar CSV" onPress={exportar} /> : null}
                <BotonRedondo icono="add" etiqueta="Nuevo gasto" onPress={() => router.push({ pathname: '/gasto-form', params: vehiculoId ? { vehiculo: vehiculoId } : {} })} />
              </>
            }
          />
        }
      >
        <Aparece>
          <Hoja acento style={{ gap: espacios.s }}>
            <Text className="text-[12px] font-extrabold text-oscuro dark:text-noche-marca uppercase tracking-[0.5px]">Total del filtro</Text>
            <Contador valor={total} formato={formatearMonto} style={{ fontSize: 32, fontWeight: '900', color: c.marca }} accessibilityLabel={`Total ${formatearMonto(total)}`} />
            <Text className="text-[13px] text-gris dark:text-noche-gris">{lista.length} {lista.length === 1 ? 'gasto' : 'gastos'} · {fechaCorta(rango.desde === '1900-01-01' ? lista[lista.length - 1]?.fecha : rango.desde)} al {fechaCorta(rango.hasta)}</Text>
          </Hoja>
        </Aparece>
        <Aparece indice={1}>
          <Hoja style={{ gap: espacios.m }}>
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar en las notas o por placa" />
            <Chips etiqueta="Período" valor={periodo} onCambiar={setPeriodo} opciones={PERIODOS} />
            <Chips etiqueta="Categoría" valor={categoria} onCambiar={setCategoria} opciones={[{ valor: 'todas', texto: 'Todas' }, ...CATEGORIAS.map((c) => ({ valor: c.valor, texto: c.texto, icono: c.icono }))]} />
            {!fijo && vehiculos && vehiculos.length > 1 ? (
              <View className="flex-row flex-wrap items-center gap-[8px]">
                <SelectorVehiculo etiqueta="Vehículo" vehiculos={vehiculos} valor={vehiculo} onCambiar={(v) => setVehiculo(v === vehiculo ? '' : v)} />
              </View>
            ) : null}
          </Hoja>
        </Aparece>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
        ) : !datos ? (
          <Hoja><EsqueletoLista filas={5} /></Hoja>
        ) : lista.length === 0 ? (
          <Aviso imagen={vacios.gastos} titulo="Sin gastos" mensaje="No hay gastos con estos filtros. Registra el combustible o una reparación para empezar." accion="Registrar gasto" iconoAccion="add-circle-outline" onAccion={() => router.push('/gasto-form')} />
        ) : (
          <>
            {grupos.map((g, gi) => (
              <Aparece key={g.fecha} indice={gi + 2}>
                <TituloSeccion titulo={g.titulo} subtitulo={formatearMonto(g.items.reduce((s, x) => s + x.monto, 0))} />
                <Hoja relleno={espacios.m}>
                  {g.items.map((x, i) => (
                    <View key={x.id}>
                      {i > 0 ? <Separador /> : null}
                      {borra ? (
                        <Deslizable derecha={{ icono: 'trash', texto: 'Borrar', color: colores.peligro, onPress: () => borrar(x) }}>
                          <FilaGasto g={x} conPlaca={!vehiculoId} onPress={() => opciones(x)} />
                        </Deslizable>
                      ) : (
                        <FilaGasto g={x} conPlaca={!vehiculoId} onPress={() => opciones(x)} />
                      )}
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            ))}
            <VerMas quedan={quedan} onPress={verMas} cosa="gastos" />
          </>
        )}
        <VisorComprobante foto={foto?.comprobante ?? null} titulo={foto ? `${textoCategoria(foto.categoria)} · ${fechaCorta(foto.fecha)}` : ''} onCerrar={() => setFoto(null)} />
      </Pantalla>
    </Restringido>
  );
}
