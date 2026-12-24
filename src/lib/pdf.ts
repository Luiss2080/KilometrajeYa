import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

/**
 * Genera el PDF con la impresión del sistema y abre «Compartir» (WhatsApp, correo, Drive).
 * En el navegador abre el diálogo de imprimir, donde se elige «Guardar como PDF».
 * Devuelve 'guardado' si el teléfono no permite compartir archivos.
 */
export async function compartirPdf(html: string, titulo: string): Promise<'compartido' | 'guardado'> {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return 'compartido';
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) return 'guardado';
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: titulo, UTI: 'com.adobe.pdf' });
  return 'compartido';
}
