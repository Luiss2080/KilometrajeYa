import { useState } from 'react';

import { useDialogos } from '../components/ui';
import { compartirPdf } from '../lib/pdf';

/** Genera un PDF y avisa si salió mal; `generando` sirve para el estado del botón. */
export function useReporte() {
  const dialogos = useDialogos();
  const [generando, setGenerando] = useState(false);
  async function generar(armar: () => Promise<string | null>, titulo: string) {
    setGenerando(true);
    try {
      const html = await armar();
      if (!html) return;
      const r = await compartirPdf(html, titulo);
      if (r === 'guardado') await dialogos.avisar({ titulo: 'PDF listo', mensaje: 'Este teléfono no permite compartir archivos; el PDF quedó guardado en la app.', tipo: 'info' });
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo generar el PDF', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGenerando(false);
    }
  }
  return { generando, generar };
}
