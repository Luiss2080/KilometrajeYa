import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Restringido } from '../../src/components/flota';
import { Anillo, DatoGrafico, GraficoBarras, GraficoDona, TarjetaNumero, type Porcion } from '../../src/components/graficos';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Rejilla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { gastoPorCategoria, resumenMensual } from '../../src/db/reportes';
import { resumenFlota } from '../../src/db/resumen';
import { useDatos } from '../../src/hooks/useDatos';
import { textoCategoria } from '../../src/lib/catalogo';
import { compartirTexto } from '../../src/lib/compartir';
import { serieMensual } from '../../src/lib/costos';
import { hoyISO, nombreMes, sumarMeses } from '../../src/lib/fechas';
import { formatearMonto, formatearMontoCorto } from '../../src/lib/format';
import { miles } from '../../src/lib/mantenimiento';
import { volver } from '../../src/lib/navegacion';
import { vacios } from '../../src/ui/imagenes';
import { useDisposicion } from '../../src/ui/responsivo';
import { colores, espacios } from '../../src/ui/tokens';

const COLOR_CATEGORIA: Record<string, string> = {
  combustible: colores.primario,
  mantenimiento: colores.oscuro,
  reparacion: colores.peligro,
  repuestos: colores.aviso,
  documentos: colores.profundo,
  lavado: '#38BDF8',
  peaje: '#A78BFA',
  parqueo: '#F472B6',
  multa: '#B91C1C',
  otros: '#94A3B8',
};
type Meses = '3' | '6' | '12';
const etiquetaMes = (mes: string) => nombreMes(Number(mes.slice(5, 7)) - 1).slice(0, 3);

/** Estadísticas con gráficos: gasto por mes y por categoría, km recorridos y plan al día. */
export default function Estadisticas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { tablet } = useDisposicion();
  const [meses, setMeses] = useState<Meses>('6');
  const hoy = hoyISO();
  const desde = `${sumarMeses(hoy, -(Number(meses) - 1)).slice(0, 7)}-01`;
  const { datos, error, recargar } = useDatos(async () => {
    const [mensual, categorias, resumen] = await Promise.all([resumenMensual(db, desde, hoy), gastoPorCategoria(db, desde, hoy), resumenFlota(db, hoy)]);
    return { mensual: serieMensual(mensual, desde, hoy, (mes) => ({ mes, gasto: 0, km: 0 })), categorias, resumen };
  }, [db, desde, hoy]);

  if (error) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Estadísticas" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      </Pantalla>
    );
  }

  const gasto = datos?.mensual.reduce((s, m) => s + m.gasto, 0) ?? 0;
  const km = datos?.mensual.reduce((s, m) => s + m.km, 0) ?? 0;
  const planes = datos?.resumen.alertas ?? [];
  const alDia = planes.filter((a) => a.e.estado === 'al-dia').length;
  const porcentaje = planes.length ? Math.round((alDia / planes.length) * 100) : 100;
  const porciones: Porcion[] = (datos?.categorias ?? []).map((c) => ({ clave: c.categoria, etiqueta: textoCategoria(c.categoria), valor: c.total, color: COLOR_CATEGORIA[c.categoria] ?? colores.gris }));

  async function compartir() {
    if (!datos) return;
    const texto = [
      `Resumen de ${datos.resumen.flota.nombre} (KilometrajeYa) · últimos ${meses} meses`,
      `Gasto: ${formatearMonto(gasto)}`,
      `Km recorridos: ${miles(km)}`,
      `Costo por km: ${km > 0 ? formatearMonto(gasto / km) : 'faltan datos'}`,
      `Servicios al día: ${porcentaje} %`,
      ...porciones.map((p) => `${p.etiqueta}: ${formatearMonto(p.valor)}`),
    ].join('\n');
    const r = await compartirTexto(texto, 'Resumen de la flota');
    if (r === 'copiado') dialogos.toast('Resumen copiado para pegar donde quieras', { tipo: 'info' });
  }

  return (
    <Restringido accion="verCostos" titulo="Estadísticas">
      <Pantalla
        encabezado={
          <EncabezadoApp
            titulo="Estadísticas"
            subtitulo="La flota en números"
            onAtras={() => volver(router)}
            acciones={<BotonRedondo icono="share-social-outline" etiqueta="Compartir resumen" onPress={compartir} />}
          />
        }
      >
        <Aparece>
          <Hoja>
            <Chips<Meses> etiqueta="Período" valor={meses} onCambiar={setMeses} opciones={(['3', '6', '12'] as Meses[]).map((n) => ({ valor: n, texto: `${n} meses` }))} />
          </Hoja>
        </Aparece>
        {!datos ? (
          <Cargando />
        ) : datos.resumen.porVehiculo.size === 0 && gasto === 0 ? (
          <Aviso imagen={vacios.reporte} titulo="Sin datos todavía" mensaje="Cuando cargues vehículos, lecturas y gastos, aquí vas a ver los gráficos." />
        ) : (
          <>
            <Aparece indice={1}>
              <Rejilla columnas={tablet ? 4 : 2} maximo={4} separacion={espacios.m}>
                <TarjetaNumero icono="cash" titulo="Gasto" valor={gasto} formato={formatearMontoCorto} />
                <TarjetaNumero icono="speedometer" titulo="Km recorridos" valor={km} formato={miles} variante="oscuro" />
                <TarjetaNumero icono="trending-up" titulo="Costo por km" valor={km > 0 ? Math.round((gasto / km) * 100) / 100 : 0} formato={(n) => (km > 0 ? formatearMonto(n) : '—')} variante="acento" />
                <TarjetaNumero icono="alert-circle" titulo="Pendientes" valor={datos.resumen.vencidos + datos.resumen.proximos} detalle={`${datos.resumen.vencidos} vencidas`} variante="exito" />
              </Rejilla>
            </Aparece>
            <Rejilla maximo={2}>
              <Aparece indice={2}>
                <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                  <TituloSeccion titulo="Gasto por mes" subtitulo="Gastos y servicios, en Bs" icono="bar-chart" />
                  <GraficoBarras datos={datos.mensual.map((m) => ({ clave: m.mes, etiqueta: etiquetaMes(m.mes), valor: Math.round(m.gasto) }))} descripcion="Gasto de la flota por mes" />
                </Hoja>
              </Aparece>
              <Aparece indice={3}>
                <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                  <TituloSeccion titulo="Gasto por categoría" subtitulo={`Últimos ${meses} meses`} icono="pie-chart" />
                  {porciones.length === 0 ? <Aviso plano imagen={vacios.gastos} mensaje="Todavía no hay gastos en el período." /> : <GraficoDona datos={porciones} centro={formatearMontoCorto(gasto)} subtitulo="en total" descripcion="Gasto por categoría" formato={formatearMonto} />}
                </Hoja>
              </Aparece>
              <Aparece indice={4}>
                <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                  <TituloSeccion titulo="Km por mes" subtitulo="Según las lecturas del tablero" icono="speedometer" />
                  <GraficoBarras datos={datos.mensual.map((m) => ({ clave: m.mes, etiqueta: etiquetaMes(m.mes), valor: m.km }))} descripcion="Kilómetros recorridos por mes" color={['#34D399', colores.oscuro]} />
                </Hoja>
              </Aparece>
              <Aparece indice={5}>
                <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                  <TituloSeccion titulo="Plan de mantenimiento" subtitulo="Servicios al día" icono="shield-checkmark" accion="Alertas" onAccion={() => router.push('/alertas')} />
                  <View className="flex-row items-center gap-[20px]">
                    <Anillo porcentaje={porcentaje} etiqueta="Servicios al día" />
                    <View className="flex-1 gap-[8px]">
                      <DatoGrafico icono="checkmark-circle" color={colores.exito} texto="Al día" valor={alDia} />
                      <DatoGrafico icono="time" color={colores.aviso} texto="Próximos" valor={planes.filter((a) => a.e.estado === 'proximo').length} />
                      <DatoGrafico icono="alert-circle" color={colores.peligro} texto="Vencidos" valor={planes.filter((a) => a.e.estado === 'vencido').length} />
                    </View>
                  </View>
                </Hoja>
              </Aparece>
            </Rejilla>
          </>
        )}
      </Pantalla>
    </Restringido>
  );
}
