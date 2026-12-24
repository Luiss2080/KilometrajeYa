import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { useDialogos } from '../components/ui';
import { borrarDocumento } from '../db/documentos';
import type { DocumentoEstado } from '../db/resumen';
import { textoDocumento } from '../lib/catalogo';
import { MENSAJE_RP03 } from '../lib/documentos';
import { cancelarAviso, reprogramarAvisos } from '../lib/notificaciones';
import { usePermiso } from '../lib/sesion';

/** Hoja de acciones de un documento: renovar (RP-03), editar, ver historial y borrar. */
export function useAccionesDocumento(recargar: () => void) {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const gestiona = usePermiso('gestionarDocumentos');
  if (!gestiona) return undefined;
  return (d: DocumentoEstado) =>
    dialogos.opciones(`${textoDocumento(d.tipo)} · ${d.placa}`, [
      { icono: 'refresh-circle', texto: 'Renovar', detalle: MENSAJE_RP03, variante: 'exito', onPress: () => router.push({ pathname: '/documento-form', params: { renovar: d.id } }) },
      { icono: 'create', texto: 'Corregir datos', detalle: 'Fecha, número, costo o foto', onPress: () => router.push({ pathname: '/documento-form', params: { id: d.id } }) },
      { icono: 'time', texto: 'Ver renovaciones anteriores', onPress: () => router.push({ pathname: '/documentos', params: { vehiculo: d.vehiculo_id, tipo: d.tipo } }) },
      {
        icono: 'trash',
        texto: 'Borrar',
        peligro: true,
        onPress: async () => {
          const ok = await dialogos.confirmar({ titulo: '¿Borrar el documento?', mensaje: 'Esta acción no se puede deshacer. Si tenía una versión anterior, esa vuelve a quedar vigente.', peligro: true, textoAceptar: 'Borrar' });
          if (!ok) return;
          await cancelarAviso(await borrarDocumento(db, d.id));
          reprogramarAvisos(db).catch(() => undefined);
          dialogos.toast('Documento borrado');
          recargar();
        },
      },
    ]);
}
