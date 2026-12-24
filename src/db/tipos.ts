import type { EstadoPlan } from '../lib/mantenimiento';

export interface Vehiculo {
  id: number;
  placa: string;
  modelo: string | null;
  anio: number | null;
  km_actual: number;
  tipo: string;
  alias: string | null;
  color: string | null;
  conductor: string | null;
  /** Foto propia (data URI); si falta se muestra la ilustración del tipo. */
  foto: string | null;
  notas: string | null;
  creado: string | null;
}

/** Vehículo de una lista, con la fecha de su última lectura. */
export interface VehiculoLista extends Vehiculo {
  ultima_lectura: string | null;
  lecturas: number;
}

export interface Lectura {
  id: number;
  vehiculo_id: number;
  km: number;
  fecha: string;
  foto_uri: string | null;
  nota: string | null;
  registrada_por: string | null;
}

export interface PlanFila {
  id: number;
  vehiculo_id: number;
  tarea: string;
  cada_km: number | null;
  cada_meses: number | null;
  ultimo_km: number | null;
  ultima_fecha: string | null;
  aviso_id: string | null;
  avisado: string | null;
  activo: number;
}

/** Plan con el estado calculado y los datos del vehículo (para listas de alertas). */
export interface Alerta extends PlanFila {
  placa: string;
  modelo: string | null;
  tipo_vehiculo: string;
  km_actual: number;
  conductor: string | null;
  e: EstadoPlan;
}

export interface Servicio {
  id: number;
  vehiculo_id: number;
  tipo: string;
  km: number | null;
  fecha: string;
  costo: number;
  proximo_km: number | null;
  proxima_fecha: string | null;
  plan_id: number | null;
  taller: string | null;
  nota: string | null;
  comprobante: string | null;
  registrado_por: string | null;
}

export interface Documento {
  id: number;
  vehiculo_id: number;
  tipo: string;
  vencimiento: string;
  vence: string;
  numero: string | null;
  costo: number | null;
  comprobante: string | null;
  renovado_por: number | null;
  aviso_id: string | null;
  creado: string | null;
}

/** Documento vigente con los datos del vehículo. */
export interface DocumentoLista extends Documento {
  placa: string;
  modelo: string | null;
}

export interface Gasto {
  id: number;
  vehiculo_id: number;
  categoria: string;
  monto: number;
  fecha: string;
  km: number | null;
  litros: number | null;
  nota: string | null;
  comprobante: string | null;
  registrado_por: string | null;
}

export interface GastoLista extends Gasto {
  placa: string;
  modelo: string | null;
}
