import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Restringido } from '../../src/components/flota';
import { Aparece, Aviso, BotonRedondo, Chips, EncabezadoApp, EsqueletoLista, FilaDato, Hoja, Pantalla, Separador, TituloSeccion } from '../../src/components/ui';
import { SeccionDocumentos } from '../../src/components/vehiculo/SeccionDocumentos';
import { historialDocumento } from '../../src/db/documentos';
import { resumenFlota } from '../../src/db/resumen';
import { useAccionesDocumento } from '../../src/hooks/useAccionesDocumento';
import { useDatos } from '../../src/hooks/useDatos';
import { textoDocumento } from '../../src/lib/catalogo';
import { fechaCorta, hoyISO } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { filtroVehiculo, usePermiso, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'todos' | 'vencido' | 'proximo' | 'al-dia';

/** HU-03: documentos de la flota con su vencimiento (y el historial de renovaciones de uno). */
export default function Documentos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const sesion = useSesion();
  const gestiona = usePermiso('gestionarDocumentos');
  const p = useLocalSearchParams<{ vehiculo?: string; tipo?: string }>();
  const vehiculo = filtroVehiculo(sesion) ?? (p.vehiculo ? Number(p.vehiculo) : null);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const { datos, error, recargar } = useDatos(async () => {
    const resumen = await resumenFlota(db, hoyISO(), vehiculo);
    const historial = p.tipo && vehiculo ? await historialDocumento(db, vehiculo, p.tipo) : null;
    return { resumen, historial };
  }, [db, vehiculo, p.tipo]);
  const acciones = useAccionesDocumento(recargar);
  const docs = datos?.resumen.documentos ?? [];
  const cuenta = (e: Filtro) => docs.filter((d) => d.estado === e).length;
  const visibles = docs.filter((d) => filtro === 'todos' || d.estado === filtro);

  return (
    <Restringido accion="verAlertas" titulo="Documentos">
      <Pantalla
        encabezado={
          <EncabezadoApp
            titulo={p.tipo ? textoDocumento(p.tipo) : 'Documentos'}
            subtitulo={p.tipo ? 'Renovaciones anteriores' : `${cuenta('vencido')} vencidos · ${cuenta('proximo')} por vencer`}
            onAtras={() => volver(router)}
            acciones={gestiona && !p.tipo ? <BotonRedondo icono="add" etiqueta="Nuevo documento" onPress={() => router.push({ pathname: '/documento-form', params: vehiculo ? { vehiculo } : {} })} /> : null}
          />
        }
      >
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
        ) : !datos ? (
          <Hoja><EsqueletoLista filas={4} /></Hoja>
        ) : datos.historial ? (
          <Aparece>
            <Hoja relleno={espacios.l}>
              {datos.historial.map((d, i) => (
                <View key={d.id}>
                  {i > 0 ? <Separador /> : null}
                  <TituloSeccion titulo={d.renovado_por ? `Vencía el ${fechaCorta(d.vence)}` : `Vigente hasta el ${fechaCorta(d.vence)}`} subtitulo={d.renovado_por ? 'Renovado' : 'Actual'} icono={d.renovado_por ? 'archive' : 'shield-checkmark'} />
                  <FilaDato etiqueta="Número" valor={d.numero || '—'} />
                  <FilaDato etiqueta="Costo" valor={d.costo != null ? formatearMonto(d.costo) : '—'} separador={false} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ) : (
          <>
            <Aparece>
              <Hoja>
                <Chips
                  etiqueta="Estado"
                  valor={filtro}
                  onCambiar={setFiltro}
                  opciones={[
                    { valor: 'todos', texto: `Todos · ${docs.length}` },
                    { valor: 'vencido', texto: `Vencidos · ${cuenta('vencido')}`, icono: 'alert-circle' },
                    { valor: 'proximo', texto: `Por vencer · ${cuenta('proximo')}`, icono: 'time' },
                    { valor: 'al-dia', texto: `Al día · ${cuenta('al-dia')}`, icono: 'checkmark-circle' },
                  ]}
                />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              {visibles.length === 0 && docs.length > 0 ? (
                <Aviso imagen={vacios.alDia} titulo="Nada en este filtro" mensaje="No hay documentos con ese estado." accion="Ver todos" onAccion={() => setFiltro('todos')} />
              ) : (
                <SeccionDocumentos documentos={visibles} onPress={acciones} conPlaca={!vehiculo} />
              )}
            </Aparece>
          </>
        )}
      </Pantalla>
    </Restringido>
  );
}
