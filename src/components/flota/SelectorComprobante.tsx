import { Ionicons } from '@expo/vector-icons';
import { Image, Platform, View } from 'react-native';

import { elegirFoto, type OrigenFoto } from '../../lib/foto';
import { colores } from '../../ui/tokens';
import { useTema } from '../../ui/tema';
import { Pulsa, useDialogos } from '../ui';
import { Text } from '../ui/Texto';

type Props = { valor: string | null; onCambiar: (foto: string | null) => void; etiqueta?: string; ayuda?: string };

/** Foto del comprobante (factura, recibo) o del tablero: galería o cámara, con vista previa y opción de quitarla. */
export function SelectorComprobante({ valor, onCambiar, etiqueta = 'Comprobante', ayuda = 'Foto de la factura o del recibo (opcional)' }: Props) {
  const dialogos = useDialogos();
  const { c } = useTema();

  async function poner(origen: OrigenFoto) {
    const r = await elegirFoto(origen, { recortar: false });
    if (r === 'sin-permiso') {
      await dialogos.avisar({ titulo: 'Sin permiso para la cámara', mensaje: 'Actívalo en los ajustes del teléfono o elige la foto de la galería.', tipo: 'aviso' });
      return;
    }
    if (r) onCambiar(r);
  }

  function abrir() {
    dialogos.opciones(etiqueta, [
      { icono: 'images', texto: 'Elegir de la galería', onPress: () => poner('galeria') },
      ...(Platform.OS !== 'web' ? [{ icono: 'camera' as const, texto: 'Sacar una foto', onPress: () => poner('camara') }] : []),
      ...(valor ? [{ icono: 'trash' as const, texto: 'Quitar la foto', peligro: true, onPress: () => onCambiar(null) }] : []),
    ]);
  }

  return (
    <View style={{ gap: 6 }}>
      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta ml-[4px]">{etiqueta}</Text>
      <Pulsa onPress={abrir} accessibilityLabel={valor ? `Cambiar ${etiqueta.toLowerCase()}` : `Agregar ${etiqueta.toLowerCase()}`}>
        <View className="flex-row items-center gap-[12px] rounded-boton border-[1.5px] border-dashed border-borde-marca dark:border-noche-borde bg-marca-suave dark:bg-noche-suave p-[10px]">
          {valor ? (
            <Image source={{ uri: valor }} style={{ width: 64, height: 64, borderRadius: 12 }} resizeMode="cover" accessibilityIgnoresInvertColors />
          ) : (
            <View className="w-[64px] h-[64px] rounded-[12px] items-center justify-center" style={{ backgroundColor: c.superficie }}>
              <Ionicons name="receipt-outline" size={28} color={colores.secundario} />
            </View>
          )}
          <View className="flex-1">
            <Text className="text-[14px] font-extrabold text-tinta dark:text-noche-tinta">{valor ? 'Foto adjunta' : 'Adjuntar foto'}</Text>
            <Text className="text-[12.5px] text-gris dark:text-noche-gris">{valor ? 'Toca para cambiarla o quitarla' : ayuda}</Text>
          </View>
          <Ionicons name={valor ? 'create-outline' : 'add-circle'} size={24} color={colores.secundario} />
        </View>
      </Pulsa>
    </View>
  );
}
