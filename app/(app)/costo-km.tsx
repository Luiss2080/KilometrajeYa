import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Miniatura, Restringido } from '../../src/components/flota';
import { GraficoBarras } from '../../src/components/graficos';
import { Aparece, Aviso, BotonContorno, BotonRedondo, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { datosFlota } from '../../src/db/ajustes';
import { compararFlota, type FilaComparacion } from '../../src/db/reportes';
import { useDatos } from '../../src/hooks/useDatos';
import { useReporte } from '../../src/hooks/useReporte';
import { compartirTexto } from '../../src/lib/archivos';
import { MENSAJE_RP05 } from '../../src/lib/costos';
import { aCSV } from '../../src/lib/csv';
import { hoyISO } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { miles } from '../../src/lib/mantenimiento';
import { volver } from '../../src/lib/navegacion';
import { PERIODOS, rangoPeriodo, type ClavePeriodo } from '../../src/lib/periodos';
import { filasCsvFlota, htmlReporteFlota } from '../../src/lib/reportePdf';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** HU-05: costo por kilómetro de cada vehículo y comparación de la flota en el período. */
export default function CostoKm() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { generando, generar } = useReporte();
  const [periodo, setPeriodo] = useState<ClavePeriodo>('90');
  const hoy = hoyISO();
  const rango = rangoPeriodo(periodo, hoy);
  const { datos, error, recargar } = useDatos(async () => ({ filas: await compararFlota(db, rango.desde, rango.hasta), flota: await datosFlota(db) }), [db, rango.desde, rango.hasta]);
  const filas = datos?.filas ?? [];
  const conDato = filas.filter((f): f is FilaComparacion & { costo: { ok: true; porKm: number } } => f.costo.ok);
  const gasto = filas.reduce((s, f) => s + f.costo.gasto, 0);
  const recorrido = filas.reduce((s, f) => s + f.costo.recorrido, 0);
  const promedio = recorrido > 0 ? gasto / recorrido : null;

  async function exportarCsv() {
    try {
      await compartirTexto(`costo-por-km-${rango.desde}.csv`, aCSV(['Placa', 'Modelo', 'Km recorridos', 'Gasto (Bs)', 'Costo por km (Bs)'], filasCsvFlota(filas)), 'text/csv');
    } catch (e) {
      await dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Restringido accion="verCostos" titulo="Costo por km">
      <Pantalla
        encabezado={
          <EncabezadoApp
            titulo="Costo por kilómetro"
            subtitulo={rango.texto}
            onAtras={() => volver(router)}
            acciones={filas.length ? <BotonRedondo icono="download-outline" etiqueta="Exportar CSV" onPress={exportarCsv} /> : null}
          />
        }
      >
        <Aparece>
          <Hoja>
            <Chips etiqueta="Período" valor={periodo} onCambiar={setPeriodo} opciones={PERIODOS} />
          </Hoja>
        </Aparece>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
        ) : !datos ? (
          <Hoja><EsqueletoLista filas={4} /></Hoja>
        ) : filas.length === 0 ? (
          <Aviso imagen={vacios.reporte} titulo="Sin vehículos" mensaje="Agrega vehículos y carga su kilometraje para comparar costos." />
        ) : (
          <>
            <Aparece indice={1}>
              <Hoja acento style={{ gap: espacios.s }}>
                <Text className="text-[12px] font-extrabold text-oscuro dark:text-noche-marca uppercase tracking-[0.5px]">Promedio de la flota</Text>
                <Text className="text-[32px] font-black text-tinta dark:text-noche-tinta">{promedio != null ? `${formatearMonto(promedio)} por km` : 'Faltan datos'}</Text>
                <Text className="text-[13px] text-gris dark:text-noche-gris">{formatearMonto(gasto)} gastados en {miles(recorrido)} km recorridos</Text>
              </Hoja>
            </Aparece>
            {conDato.length > 1 ? (
              <Aparece indice={2}>
                <TituloSeccion titulo="Comparación" subtitulo="Bs por km, de mayor a menor" icono="bar-chart" />
                <Hoja>
                  <GraficoBarras datos={conDato.map((f) => ({ clave: String(f.id), etiqueta: f.placa.slice(0, 4), valor: Math.round(f.costo.porKm * 100) / 100 }))} descripcion="Costo por kilómetro de cada vehículo" />
                </Hoja>
              </Aparece>
            ) : null}
            <Aparece indice={3}>
              <TituloSeccion titulo="Por vehículo" icono="car" />
              <Hoja relleno={espacios.m}>
                {filas.map((f, i) => (
                  <View key={f.id}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa onPress={() => router.push({ pathname: '/vehiculo/[id]', params: { id: f.id } })} accessibilityLabel={`${f.placa}: ${f.costo.ok ? `${formatearMonto(f.costo.porKm)} por km` : 'faltan datos'}`} className="py-[10px]">
                      <View className="flex-row items-center gap-[12px]">
                        <Miniatura clave={f.tipo} tamano={46} />
                        <View className="flex-1 min-w-[0px]">
                          <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
                            {f.placa}
                          </Text>
                          <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                            {formatearMonto(f.costo.gasto)} · {miles(f.costo.recorrido)} km
                          </Text>
                        </View>
                        <Text className={`text-[15px] font-extrabold ${f.costo.ok ? 'text-oscuro dark:text-noche-marca' : 'text-gris dark:text-noche-gris'}`}>{f.costo.ok ? `${formatearMonto(f.costo.porKm)}/km` : 'Faltan datos'}</Text>
                      </View>
                    </Pulsa>
                  </View>
                ))}
              </Hoja>
            </Aparece>
            {filas.some((f) => !f.costo.ok) ? <Aviso plano icono="information-circle-outline" mensaje={`${MENSAJE_RP05} Carga el kilometraje al menos dos veces en el período.`} /> : null}
            <Aparece indice={4}>
              <BotonContorno
                texto="Reporte de la flota en PDF"
                icono="document-text-outline"
                deshabilitado={generando}
                onPress={() => generar(async () => htmlReporteFlota(datos.flota.nombre, rango.texto, filas, hoy), 'Costo por kilómetro')}
              />
            </Aparece>
          </>
        )}
      </Pantalla>
    </Restringido>
  );
}
