/** Mensajes por WhatsApp al conductor o al taller. */
import { fechaLarga } from './fechas';

export const PLANTILLA_BASE = 'Hola {conductor}, el vehículo {placa} necesita {servicio} ({cuando}). Avísame cuándo lo llevas al taller. ¡Gracias!';

export type DatosMensaje = { conductor: string; placa: string; servicio: string; cuando: string };

/** Reemplaza {conductor}, {placa}, {servicio} y {cuando} en la plantilla. */
export function armarMensaje(plantilla: string, d: DatosMensaje): string {
  const valores: Record<string, string> = {
    conductor: d.conductor.split(' ')[0] || 'equipo',
    placa: d.placa,
    servicio: d.servicio.toLowerCase(),
    cuando: /^\d{4}-\d{2}-\d{2}$/.test(d.cuando) ? fechaLarga(d.cuando) : d.cuando,
  };
  return (plantilla || PLANTILLA_BASE).replace(/\{(conductor|placa|servicio|cuando)\}/g, (_, k: string) => valores[k]);
}

/** Teléfono para WhatsApp: solo dígitos; 8 dígitos de Bolivia → con 591 delante. */
export function telefonoWhatsApp(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (digitos.length === 8) return `591${digitos}`;
  if (digitos.length >= 10 && digitos.length <= 15) return digitos;
  return null;
}

export function enlaceWhatsApp(telefono: string | null | undefined, texto: string): string | null {
  const numero = telefonoWhatsApp(telefono);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : null;
}
