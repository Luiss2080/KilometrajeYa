import { Chip, type TonoChip } from '../ui';
import type { EstadoAlerta } from '../../lib/mantenimiento';

const TONO: Record<EstadoAlerta, TonoChip> = { vencido: 'peligro', proximo: 'aviso', 'al-dia': 'exito' };
const ICONO = { vencido: 'alert-circle', proximo: 'time', 'al-dia': 'checkmark-circle' } as const;
export const TEXTO_ALERTA: Record<EstadoAlerta, string> = { vencido: 'Vencido', proximo: 'Próximo', 'al-dia': 'Al día' };

/** Estado de un servicio o documento en píldora (texto + color + ícono). */
export function ChipAlerta({ estado, texto }: { estado: EstadoAlerta; texto?: string }) {
  return <Chip tono={TONO[estado]} icono={ICONO[estado]} texto={texto ?? TEXTO_ALERTA[estado]} />;
}
