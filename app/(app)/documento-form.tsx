import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { CampoFecha, Restringido, SelectorComprobante, SelectorImagen, SelectorVehiculo } from '../../src/components/flota';
import { Aparece, Aviso, BotonDegradado, Campo, EncabezadoApp, FilaCampos, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { crearDocumento, editarDocumento, obtenerDocumento, renovarDocumento } from '../../src/db/documentos';
import type { DocumentoLista } from '../../src/db/tipos';
import { useVehiculos } from '../../src/hooks/useVehiculos';
import { DOCUMENTOS, mesesDocumento, textoDocumento, type TipoDocumento } from '../../src/lib/catalogo';
import { MENSAJE_RP03, venceSugerido } from '../../src/lib/documentos';
import { fechaCorta, hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { cancelarAviso, reprogramarAvisos } from '../../src/lib/notificaciones';
import { leerNumero } from '../../src/lib/validacion';
import { documentos as imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Documento del vehículo (HU-03): cargar uno nuevo, corregirlo o renovarlo (RP-03). */
export default function FormDocumento() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const p = useLocalSearchParams<{ vehiculo?: string; id?: string; renovar?: string }>();
  const modo = p.renovar ? 'renovar' : p.id ? 'editar' : 'nuevo';
  const { datos: vehiculos } = useVehiculos();
  const [base, setBase] = useState<DocumentoLista | null>(null);
  const [vehiculoId, setVehiculoId] = useState(p.vehiculo ?? '');
  const [tipo, setTipo] = useState<TipoDocumento | ''>('');
  const [vence, setVence] = useState('');
  const [numero, setNumero] = useState('');
  const [costo, setCosto] = useState('');
  const [comprobante, setComprobante] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);
  const hoy = hoyISO();

  useEffect(() => {
    const id = Number(p.renovar ?? p.id);
    if (!id) return;
    obtenerDocumento(db, id).then((d) => {
      if (!d) return;
      setBase(d);
      setVehiculoId(String(d.vehiculo_id));
      setTipo(d.tipo as TipoDocumento);
      if (p.renovar) setVence(venceSugerido(d.vence, hoy, mesesDocumento(d.tipo)));
      else {
        setVence(d.vence);
        setNumero(d.numero ?? '');
        setCosto(d.costo != null ? String(d.costo) : '');
        setComprobante(d.comprobante);
      }
    });
  }, [db, p.renovar, p.id, hoy]);

  useEffect(() => {
    if (!vehiculoId && vehiculos?.length === 1) setVehiculoId(String(vehiculos[0].id));
  }, [vehiculos, vehiculoId]);

  // Al elegir el tipo de un documento nuevo, se sugiere el vencimiento a un año (o el plazo del tipo).
  function elegirTipo(t: TipoDocumento) {
    setTipo(t);
    setError(undefined);
    if (!vence) setVence(venceSugerido(null, hoy, mesesDocumento(t)));
  }

  async function guardar() {
    if (!vehiculoId) return setError('Elige el vehículo');
    if (!tipo) return setError('Elige el tipo de documento');
    const c = leerNumero(costo);
    if (c !== null && Number.isNaN(c)) return setError('El costo debe ser un número');
    const datos = { vence, numero: numero.trim() || null, costo: c, comprobante };
    setGuardando(true);
    try {
      if (modo === 'renovar' && base) {
        const r = await renovarDocumento(db, base.id, datos, hoy);
        await cancelarAviso(r.avisoAnterior);
        dialogos.toast(`Renovado. ${MENSAJE_RP03}`);
      } else if (modo === 'editar' && base) {
        await editarDocumento(db, base.id, datos, hoy);
        dialogos.toast('Guardado correctamente.');
      } else {
        await crearDocumento(db, { vehiculo_id: Number(vehiculoId), tipo, ...datos }, hoy);
        dialogos.toast('Guardado correctamente. Te avisamos antes del vencimiento.');
      }
      reprogramarAvisos(db).catch(() => undefined);
      volver(router);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  const titulo = modo === 'renovar' ? 'Renovar documento' : modo === 'editar' ? 'Corregir documento' : 'Nuevo documento';
  return (
    <Restringido accion="gestionarDocumentos" titulo={titulo}>
      <Pantalla
        encabezado={<EncabezadoApp titulo={titulo} subtitulo={base ? `${textoDocumento(base.tipo)} · ${base.placa}` : 'Seguro, revisión técnica, permisos'} onAtras={() => volver(router)} />}
        pie={<BotonDegradado texto={modo === 'renovar' ? 'Guardar renovación' : 'Guardar documento'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
      >
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            {modo === 'renovar' && base ? <Aviso plano icono="refresh-circle-outline" titulo={MENSAJE_RP03} mensaje={`El documento actual vence el ${fechaCorta(base.vence)}. Al guardar, queda en el historial y el aviso pasa al nuevo vencimiento.`} /> : null}
            {modo === 'nuevo' && vehiculos && vehiculos.length > 1 ? <SelectorVehiculo vehiculos={vehiculos} valor={vehiculoId} onCambiar={(v) => { setVehiculoId(v); setError(undefined); }} /> : null}
            {modo === 'nuevo' ? <SelectorImagen etiqueta="Tipo de documento" opciones={DOCUMENTOS.map((d) => ({ valor: d.valor, texto: d.texto, imagen: imagenes[d.valor] }))} valor={tipo} onCambiar={elegirTipo} tamano={100} /> : null}
            <FilaCampos>
              <CampoFecha etiqueta="Vence el" valor={vence} onCambiar={(v) => { setVence(v); setError(undefined); }} minimo={modo === 'renovar' ? base?.vence : undefined} placeholder="Elegir vencimiento" />
              <Campo etiqueta="Número o póliza" icono="barcode-outline" value={numero} onChangeText={setNumero} placeholder="Opcional" maxLength={30} />
            </FilaCampos>
            <Campo etiqueta="Costo (Bs)" icono="cash-outline" value={costo} onChangeText={(t) => { setCosto(t); setError(undefined); }} keyboardType="decimal-pad" placeholder="Opcional: cuenta en el costo por km" error={error} />
            <SelectorComprobante valor={comprobante} onCambiar={setComprobante} etiqueta="Foto del documento" ayuda="Para tenerlo a mano en un control (opcional)" />
          </Hoja>
        </Aparece>
      </Pantalla>
    </Restringido>
  );
}
