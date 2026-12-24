/** Validación de los formularios (RB-01, RB-02, RB-03): devuelve un error por campo. */
import { leerMonto } from './costos';
import { diasEntre, fechaValida } from './fechas';
import { telefonoWhatsApp } from './mensajes';

export const FALTA = 'Completa este campo';

export type Errores<T> = Partial<Record<keyof T, string>>;

/** «12,5» o «12.5» → 12.5; vacío → null; texto inválido → NaN. */
export function leerNumero(texto: string): number | null {
  const t = texto.trim().replace(',', '.');
  if (!t) return null;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

/** Kilometraje escrito con o sin puntos de miles: «45.300» → 45300. */
export function leerKm(texto: string): number | null {
  const t = texto.replace(/[.\s]/g, '').trim();
  if (!t) return null;
  return /^\d+$/.test(t) ? Number(t) : NaN;
}

function texto(valor: string, max: number, obligatorio = true): string | undefined {
  const v = valor.trim();
  if (!v) return obligatorio ? FALTA : undefined;
  if (v.length > max) return `Máximo ${max} caracteres`;
  return undefined;
}

function fecha(valor: string, hoy: string, { obligatoria = false, futura = false } = {}): string | undefined {
  const v = valor.trim();
  if (!v) return obligatoria ? FALTA : undefined;
  if (!fechaValida(v)) return 'Usa una fecha como 2026-03-15';
  if (!futura && diasEntre(hoy, v) > 0) return 'No puede ser una fecha futura';
  return undefined;
}

/** Placa en mayúsculas y sin espacios ni guiones: «2345 kpt» → «2345KPT». */
export function normalizarPlaca(placa: string): string {
  return placa.toUpperCase().replace(/[\s-]/g, '');
}

export type FormVehiculo = { placa: string; modelo: string; anio: string; km: string; tipo: string; alias: string; color: string; conductor: string; notas: string };

export function validarVehiculo(f: FormVehiculo, anioActual: number, editando = false): Errores<FormVehiculo> {
  const e: Errores<FormVehiculo> = {};
  const placa = normalizarPlaca(f.placa);
  if (!placa) e.placa = FALTA;
  else if (!/^[0-9]{3,4}[A-Z]{2,3}$/.test(placa) && !/^[A-Z0-9]{5,8}$/.test(placa)) e.placa = 'Escribe la placa como 2345KPT';
  const m = texto(f.modelo, 40);
  if (m) e.modelo = m;
  const a = leerNumero(f.anio);
  if (a !== null && (Number.isNaN(a) || !Number.isInteger(a) || a < 1950 || a > anioActual + 1)) e.anio = `Año entre 1950 y ${anioActual + 1}`;
  if (!editando) {
    const k = leerKm(f.km);
    if (k === null) e.km = FALTA;
    else if (Number.isNaN(k) || k > 3_000_000) e.km = 'Escribe el km del tablero, solo números';
  }
  if (!f.tipo) e.tipo = 'Elige el tipo';
  for (const [campo, max] of [['alias', 30], ['color', 20], ['conductor', 50], ['notas', 300]] as const) {
    const err = texto(f[campo], max, false);
    if (err) e[campo] = err;
  }
  return e;
}

export type FormServicio = { tarea: string; km: string; fecha: string; costo: string; taller: string; nota: string };

/** RB-02: el costo del servicio puede ser 0 (garantía, lo hizo el propio mecánico), nunca negativo. */
export function validarServicio(f: FormServicio, hoy: string, kmActual: number): Errores<FormServicio> {
  const e: Errores<FormServicio> = {};
  if (!f.tarea) e.tarea = 'Elige el servicio';
  const k = leerKm(f.km);
  if (k === null) e.km = FALTA;
  else if (Number.isNaN(k)) e.km = 'Solo números';
  else if (k > kmActual + 50000) e.km = 'Está muy por encima del km actual: revisa';
  const fa = fecha(f.fecha, hoy, { obligatoria: true });
  if (fa) e.fecha = fa;
  const c = leerNumero(f.costo);
  if (c !== null && (Number.isNaN(c) || c > 1_000_000)) e.costo = 'Monto en Bs mayor o igual a 0';
  const t = texto(f.taller, 50, false);
  if (t) e.taller = t;
  const n = texto(f.nota, 300, false);
  if (n) e.nota = n;
  return e;
}

export type FormGasto = { vehiculoId: string; categoria: string; monto: string; fecha: string; km: string; litros: string; nota: string };

/** RP-04: el monto del gasto debe ser mayor a cero. */
export function validarGasto(f: FormGasto, hoy: string): Errores<FormGasto> {
  const e: Errores<FormGasto> = {};
  if (!f.vehiculoId) e.vehiculoId = 'Elige el vehículo';
  if (!f.categoria) e.categoria = 'Elige la categoría';
  const m = leerMonto(f.monto);
  if (!m.ok) e.monto = m.error;
  const fa = fecha(f.fecha, hoy, { obligatoria: true });
  if (fa) e.fecha = fa;
  const k = leerKm(f.km);
  if (k !== null && Number.isNaN(k)) e.km = 'Solo números';
  const l = leerNumero(f.litros);
  if (l !== null && (Number.isNaN(l) || l <= 0 || l > 1000)) e.litros = 'Litros entre 0,1 y 1000';
  const n = texto(f.nota, 200, false);
  if (n) e.nota = n;
  return e;
}

export type FormFlota = { nombre: string; telefono: string; diasAviso: string; margenKm: string };

export function validarFlota(f: FormFlota): Errores<FormFlota> {
  const e: Errores<FormFlota> = {};
  const n = texto(f.nombre, 60);
  if (n) e.nombre = n;
  if (f.telefono.trim() && !telefonoWhatsApp(f.telefono)) e.telefono = 'Escribe 8 dígitos (o el número con código de país)';
  const d = leerNumero(f.diasAviso);
  if (d === null || Number.isNaN(d) || !Number.isInteger(d) || d < 1 || d > 90) e.diasAviso = 'Días enteros entre 1 y 90';
  const k = leerNumero(f.margenKm);
  if (k === null || Number.isNaN(k) || !Number.isInteger(k) || k < 50 || k > 5000) e.margenKm = 'Km enteros entre 50 y 5000';
  return e;
}
