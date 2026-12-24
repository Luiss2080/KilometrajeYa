import { View } from 'react-native';

import type { DocumentoEstado } from '../../db/resumen';
import { textoDocumento } from '../../lib/catalogo';
import { fechaCorta } from '../../lib/fechas';
import { espacios } from '../../ui/tokens';
import { vacios } from '../../ui/imagenes';
import { ChipAlerta } from '../flota/ChipAlerta';
import { Miniatura } from '../flota/Miniatura';
import { Aviso, Hoja, Pulsa, Separador } from '../ui';
import { Text } from '../ui/Texto';

const cuando = (d: DocumentoEstado) =>
  d.faltanDias < 0 ? `Venció hace ${-d.faltanDias} ${-d.faltanDias === 1 ? 'día' : 'días'}` : d.faltanDias === 0 ? 'Vence hoy' : `Vence en ${d.faltanDias} ${d.faltanDias === 1 ? 'día' : 'días'}`;

/** Documentos vigentes con su estado (HU-03). Tocar uno abre sus acciones (renovar, editar, borrar). */
export function SeccionDocumentos({ documentos, onPress, conPlaca = false }: { documentos: DocumentoEstado[]; onPress?: (d: DocumentoEstado) => void; conPlaca?: boolean }) {
  return (
    <Hoja relleno={espacios.m}>
      {documentos.length === 0 ? (
        <Aviso plano imagen={vacios.documentos} titulo="Sin documentos" mensaje="Carga el seguro y la revisión técnica para recibir el aviso antes del vencimiento." />
      ) : (
        documentos.map((d, i) => (
          <View key={d.id}>
            {i > 0 ? <Separador /> : null}
            <Pulsa onPress={onPress ? () => onPress(d) : undefined} disabled={!onPress} accessibilityLabel={`${textoDocumento(d.tipo)}${conPlaca ? ` de ${d.placa}` : ''}: ${cuando(d)}`} className="py-[10px]">
              <View className="flex-row items-center gap-[12px]">
                <Miniatura catalogo="documento" clave={d.tipo} tamano={48} />
                <View className="flex-1 min-w-[0px]">
                  <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
                    {conPlaca ? `${d.placa} · ` : ''}
                    {textoDocumento(d.tipo)}
                  </Text>
                  <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                    {cuando(d)} · {fechaCorta(d.vence)}
                    {d.numero ? ` · N.º ${d.numero}` : ''}
                  </Text>
                </View>
                <ChipAlerta estado={d.estado} />
              </View>
            </Pulsa>
          </View>
        ))
      )}
    </Hoja>
  );
}
