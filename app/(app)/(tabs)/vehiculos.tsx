import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, RefreshControl, View } from 'react-native';

import { FilaVehiculo } from '../../../src/components/flota';
import { Aparece, Aviso, BotonRedondo, Buscador, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Rejilla, Separador, TituloSeccion, useDialogos, VerMas } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { alternarFavorito, idsFavoritos } from '../../../src/db/favoritos';
import { resumenFlota } from '../../../src/db/resumen';
import { listarVehiculos } from '../../../src/db/vehiculos';
import { useDatos } from '../../../src/hooks/useDatos';
import { useTanda } from '../../../src/hooks/useTanda';
import { TIPOS_VEHICULO, type TipoVehiculo } from '../../../src/lib/catalogo';
import { hoyISO } from '../../../src/lib/fechas';
import { filtroVehiculo, usePermiso, useSesion } from '../../../src/lib/sesion';
import { coincide } from '../../../src/lib/texto';
import { tiposVehiculo, vacios } from '../../../src/ui/imagenes';
import { useDisposicion } from '../../../src/ui/responsivo';
import { useTema } from '../../../src/ui/tema';
import { colores, espacios } from '../../../src/ui/tokens';

type Filtro = 'todos' | 'vencido' | 'proximo' | 'favoritos';
type Orden = 'placa' | 'urgencia' | 'km';

export default function Vehiculos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { c } = useTema();
  const { tablet } = useDisposicion();
  const sesion = useSesion();
  const gestiona = usePermiso('gestionarVehiculos');
  const filtro = filtroVehiculo(sesion);
  const cuenta = sesion?.cuentaId ?? 0;
  const [busqueda, setBusqueda] = useState('');
  const [tipo, setTipo] = useState<TipoVehiculo | null>(null);
  const [estado, setEstado] = useState<Filtro>('todos');
  const [orden, setOrden] = useState<Orden>('urgencia');
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(async () => {
    const [lista, resumen, favoritos] = await Promise.all([listarVehiculos(db, filtro), resumenFlota(db, hoyISO(), filtro), idsFavoritos(db, cuenta)]);
    return { lista, resumen, favoritos };
  }, [db, filtro, cuenta]);

  const lista = datos?.lista ?? [];
  const estadoDe = (id: number) => datos?.resumen.porVehiculo.get(id) ?? { estado: 'al-dia' as const, pendientes: 0 };
  const rango = (id: number) => ({ vencido: 0, proximo: 1, 'al-dia': 2 })[estadoDe(id).estado];
  const visibles = lista
    .filter(
      (v) =>
        (!tipo || v.tipo === tipo) &&
        (estado === 'todos' || (estado === 'favoritos' ? datos?.favoritos.has(v.id) : estadoDe(v.id).estado === estado)) &&
        coincide(busqueda, v.placa, v.modelo, v.alias, v.conductor),
    )
    .sort((a, b) => (orden === 'km' ? b.km_actual - a.km_actual : orden === 'urgencia' ? rango(a.id) - rango(b.id) || a.placa.localeCompare(b.placa) : a.placa.localeCompare(b.placa)));
  const { visibles: enPantalla, quedan, verMas } = useTanda(visibles, `${busqueda}|${tipo}|${estado}|${orden}`);
  const cuenta_ = (e: 'vencido' | 'proximo') => lista.filter((v) => estadoDe(v.id).estado === e).length;
  const presentes = TIPOS_VEHICULO.filter((t) => lista.some((v) => v.tipo === t.valor));

  function ordenar() {
    dialogos.opciones('Ordenar vehículos', [
      { icono: 'alert-circle', texto: 'Por urgencia', detalle: 'Vencidos primero', marcada: orden === 'urgencia', onPress: () => setOrden('urgencia') },
      { icono: 'text', texto: 'Por placa', marcada: orden === 'placa', onPress: () => setOrden('placa') },
      { icono: 'speedometer', texto: 'Por kilometraje', detalle: 'El más usado primero', marcada: orden === 'km', onPress: () => setOrden('km') },
    ]);
  }

  function acciones(id: number, placa: string) {
    const fav = datos?.favoritos.has(id);
    const alternar = async () => {
      await alternarFavorito(db, cuenta, id);
      recargar();
    };
    dialogos.opciones(placa, [
      { icono: fav ? 'star' : 'star-outline', texto: fav ? 'Quitar de favoritos' : 'Marcar como favorito', variante: 'acento', onPress: async () => { await alternar(); dialogos.toast(fav ? `${placa} salió de favoritos` : `${placa} quedó en favoritos`, { accion: 'Deshacer', onAccion: alternar }); } },
      { icono: 'speedometer', texto: 'Cargar kilometraje', onPress: () => router.push({ pathname: '/lectura', params: { vehiculo: id } }) },
      { icono: 'receipt', texto: 'Registrar gasto', onPress: () => router.push({ pathname: '/gasto-form', params: { vehiculo: id } }) },
      { icono: 'time', texto: 'Historial', onPress: () => router.push({ pathname: '/historial', params: { vehiculo: id } }) },
    ]);
  }

  const fila = (v: (typeof lista)[number]) => (
    <FilaVehiculo v={v} estado={estadoDe(v.id).estado} pendientes={estadoDe(v.id).pendientes} favorito={datos?.favoritos.has(v.id)} onLongPress={() => acciones(v.id, v.placa)} onPress={() => router.push({ pathname: '/vehiculo/[id]', params: { id: v.id } })} />
  );

  return (
    <Pantalla
      conBarraInferior
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => { setRefrescando(true); await recargar(); setRefrescando(false); }} />}
      encabezado={
        <EncabezadoApp
          titulo={sesion?.rol === 'conductor' ? 'Mi vehículo' : 'Flota'}
          subtitulo={datos ? `${lista.length} ${lista.length === 1 ? 'vehículo' : 'vehículos'} · ${cuenta_('vencido')} con algo vencido` : 'Cargando…'}
          acciones={gestiona ? <BotonRedondo icono="add" etiqueta="Nuevo vehículo" onPress={() => router.push('/vehiculo-form')} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por placa, modelo o conductor" />
          <Chips
            etiqueta="Estado"
            valor={estado}
            onCambiar={setEstado}
            opciones={[
              { valor: 'todos', texto: `Todos · ${lista.length}` },
              { valor: 'vencido', texto: `Vencidos · ${cuenta_('vencido')}`, icono: 'alert-circle' },
              { valor: 'proximo', texto: `Próximos · ${cuenta_('proximo')}`, icono: 'time' },
              { valor: 'favoritos', texto: `Favoritos · ${datos?.favoritos.size ?? 0}`, icono: 'star' },
            ]}
          />
          {presentes.length > 1 ? (
            <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel="Tipo de vehículo">
              {presentes.map((t) => {
                const activo = tipo === t.valor;
                return (
                  <Pulsa key={t.valor} accessibilityRole="radio" accessibilityState={{ selected: activo }} accessibilityLabel={t.plural} onPress={() => setTipo(activo ? null : t.valor)} className={`rounded-pildora border-[1.5px] py-[4px] pl-[4px] pr-[12px] ${activo ? 'border-secundario bg-marca-suave dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}>
                    <View className="flex-row items-center gap-[6px]">
                      <Image source={tiposVehiculo[t.valor]} style={{ width: 30, height: 30 }} resizeMode="contain" />
                      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta" style={activo && { color: c.marca }}>{t.plural}</Text>
                    </View>
                  </Pulsa>
                );
              })}
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Hoja><EsqueletoLista filas={5} /></Hoja>
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.vehiculos}
            titulo="Todavía no hay vehículos"
            mensaje={gestiona ? 'Agrega el primero con su placa y el km del tablero: la app arma su plan de mantenimiento.' : 'Cuando el encargado te asigne un vehículo, lo vas a ver aquí.'}
            accion={gestiona ? 'Agregar vehículo' : undefined}
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/vehiculo-form')}
          />
        </Aparece>
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={vacios.busqueda} titulo="Sin resultados" mensaje="Ningún vehículo coincide con la búsqueda o el filtro." accion="Quitar filtros" iconoAccion="close-circle-outline" onAccion={() => { setBusqueda(''); setTipo(null); setEstado('todos'); }} />
        </Aparece>
      ) : (
        <>
          <Aparece indice={1}>
            <TituloSeccion titulo={`${visibles.length} ${visibles.length === 1 ? 'vehículo' : 'vehículos'}`} subtitulo={orden === 'urgencia' ? 'Por urgencia' : orden === 'km' ? 'Por kilometraje' : 'Por placa'} accion="Ordenar" onAccion={ordenar} />
          </Aparece>
          {tablet ? (
            <Rejilla maximo={2} separacion={espacios.m}>
              {enPantalla.map((v, i) => (
                <Aparece key={v.id} indice={i + 2}>
                  <Hoja relleno={espacios.s} style={{ paddingHorizontal: espacios.l }}>{fila(v)}</Hoja>
                </Aparece>
              ))}
            </Rejilla>
          ) : (
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {enPantalla.map((v, i) => (
                  <Aparece key={v.id} indice={i}>
                    {i > 0 ? <Separador /> : null}
                    {fila(v)}
                  </Aparece>
                ))}
              </Hoja>
            </Aparece>
          )}
          <VerMas quedan={quedan} onPress={verMas} cosa="vehículos" />
        </>
      )}
    </Pantalla>
  );
}
