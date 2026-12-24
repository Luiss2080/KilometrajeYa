/** Reportes en PDF (HU-05 y F4): historial y costos de un vehículo, y comparación de la flota. */
import { textoCategoria, textoDocumento, textoTarea, textoTipoVehiculo } from './catalogo';
import type { CostoKm } from './costos';
import { MENSAJE_RP05 } from './costos';
import { fechaCorta, fechaLarga } from './fechas';
import { formatearMonto } from './format';
import { miles, textoFaltante, type EstadoAlerta, type EstadoPlan } from './mantenimiento';

const escapar = (t: string | number | null | undefined) =>
  String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TEXTO_ESTADO: Record<EstadoAlerta, string> = { vencido: 'Vencido', proximo: 'Próximo', 'al-dia': 'Al día' };
const chip = (e: EstadoAlerta) => `<span class="estado ${e}">${TEXTO_ESTADO[e]}</span>`;
const tabla = (cabecera: string[], filas: string[][], vacio = 'Sin registros') =>
  `<table><thead><tr>${cabecera.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${
    filas.length ? filas.map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cabecera.length}" class="vacio">${vacio}</td></tr>`
  }</tbody></table>`;

const ESTILOS = `*{box-sizing:border-box}body{font-family:-apple-system,Roboto,Helvetica,Arial,sans-serif;color:#0F172A;margin:0;padding:28px}
.cabecera{background:linear-gradient(110deg,#064E3B,#059669 60%,#10B981);color:#fff;border-radius:20px;padding:22px 26px;display:flex;justify-content:space-between;align-items:center}
.cabecera h1{margin:0;font-size:23px}.cabecera p{margin:4px 0 0;opacity:.92;font-size:13px}.marca{font-weight:900;font-size:20px}.marca i{font-style:normal;color:#FDBA74}
.cinta{height:5px;border-radius:3px;background:#F97316;margin:10px 0 18px;width:120px}
.ficha{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;background:#F0FDF7;border-radius:16px;padding:14px 16px;margin-bottom:8px}
.dato span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#64748B;font-weight:700}.dato b{font-size:14px}
h2{font-size:16px;margin:20px 0 8px;border-left:4px solid #F97316;padding-left:8px}
table{width:100%;border-collapse:collapse;font-size:12px}th{background:#ECFDF5;color:#064E3B;text-align:left;padding:7px 8px;font-size:10.5px;text-transform:uppercase}
td{padding:7px 8px;border-bottom:1px solid #E2E8F0;vertical-align:top}.vacio{text-align:center;color:#64748B}.num{text-align:right;white-space:nowrap}
.estado{padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:700}.vencido{background:#FEE2E2;color:#B91C1C}.proximo{background:#FEF3C7;color:#92400E}.al-dia{background:#D1FAE5;color:#047857}
.total td{font-weight:800;background:#F8FAFC}.pie{margin-top:24px;font-size:11px;color:#64748B;display:flex;justify-content:space-between}`;

const marco = (titulo: string, subtitulo: string, cuerpo: string, hoy: string) => `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILOS}</style></head><body>
<div class="cabecera"><div><h1>${escapar(titulo)}</h1><p>${escapar(subtitulo)}</p></div><div class="marca">Kilometraje<i>Ya</i></div></div><div class="cinta"></div>
${cuerpo}<div class="pie"><span>Emitido el ${fechaLarga(hoy)}</span><span>Reporte generado con KilometrajeYa</span></div></body></html>`;

const textoCosto = (c: CostoKm) => (c.ok ? `${formatearMonto(c.porKm)} por km` : c.motivo === 'faltan-lecturas' ? MENSAJE_RP05 : 'Sin recorrido en el período');

export type DatosReporteVehiculo = {
  flota: string;
  hoy: string;
  periodo: { desde: string; hasta: string; texto: string };
  vehiculo: { placa: string; modelo: string | null; anio: number | null; tipo: string; km_actual: number; conductor: string | null; alias: string | null };
  costo: CostoKm;
  alertas: { tarea: string; e: EstadoPlan }[];
  documentos: { tipo: string; vence: string; numero: string | null; estado: EstadoAlerta }[];
  servicios: { tipo: string; fecha: string; km: number | null; costo: number; taller: string | null; comprobante: string | null }[];
  gastos: { categoria: string; fecha: string; monto: number; nota: string | null; litros: number | null; comprobante: string | null }[];
};

/** Historial, costos y estado de mantenimiento de un vehículo. */
export function htmlReporteVehiculo(d: DatosReporteVehiculo): string {
  const v = d.vehiculo;
  const dato = (e: string, x: string) => `<div class="dato"><span>${e}</span><b>${escapar(x)}</b></div>`;
  const totalServicios = d.servicios.reduce((s, x) => s + x.costo, 0);
  const totalGastos = d.gastos.reduce((s, x) => s + x.monto, 0);
  const marcaFoto = (c: string | null) => (c ? ' · con comprobante' : '');
  const cuerpo = `<div class="ficha">${dato('Placa', v.placa)}${dato('Modelo', v.modelo || textoTipoVehiculo(v.tipo))}${dato('Año', v.anio ? String(v.anio) : 'Sin dato')}${dato('Kilometraje', `${miles(v.km_actual)} km`)}
${dato('Conductor', v.conductor || 'Sin asignar')}${dato('Período', d.periodo.texto)}${dato('Recorrido', `${miles(d.costo.recorrido)} km`)}${dato('Costo por km', textoCosto(d.costo))}</div>
<h2>Mantenimiento</h2>${tabla(['Servicio', 'Cuándo toca', 'Estado'], d.alertas.map((a) => [escapar(textoTarea(a.tarea)), escapar(textoFaltante(a.e)), chip(a.e.estado)]))}
<h2>Documentos</h2>${tabla(['Documento', 'Número', 'Vence', 'Estado'], d.documentos.map((x) => [escapar(textoDocumento(x.tipo)), escapar(x.numero || '—'), fechaCorta(x.vence), chip(x.estado)]))}
<h2>Servicios del período</h2>${tabla(['Fecha', 'Servicio', 'Km', 'Taller', 'Costo'], [
    ...d.servicios.map((s) => [fechaCorta(s.fecha), escapar(textoTarea(s.tipo)) + marcaFoto(s.comprobante), s.km != null ? miles(s.km) : '—', escapar(s.taller || '—'), `<span class="num">${formatearMonto(s.costo)}</span>`]),
    ...(d.servicios.length ? [['', '<b>Total servicios</b>', '', '', `<b class="num">${formatearMonto(totalServicios)}</b>`]] : []),
  ])}
<h2>Gastos del período</h2>${tabla(['Fecha', 'Categoría', 'Detalle', 'Monto'], [
    ...d.gastos.map((g) => [fechaCorta(g.fecha), escapar(textoCategoria(g.categoria)) + marcaFoto(g.comprobante), escapar([g.nota, g.litros ? `${String(g.litros).replace('.', ',')} L` : null].filter(Boolean).join(' · ') || '—'), `<span class="num">${formatearMonto(g.monto)}</span>`]),
    ...(d.gastos.length ? [['', '<b>Total gastos</b>', '', `<b class="num">${formatearMonto(totalGastos)}</b>`]] : []),
  ])}`;
  return marco(`Reporte de ${v.placa}`, `${d.flota} · ${d.periodo.texto}`, cuerpo, d.hoy);
}

export type FilaReporteFlota = { placa: string; modelo: string | null; costo: CostoKm };

/** Comparación de la flota: gasto, km recorridos y costo por km de cada vehículo (HU-05). */
export function htmlReporteFlota(flota: string, periodo: string, filas: FilaReporteFlota[], hoy: string): string {
  const gasto = filas.reduce((s, f) => s + f.costo.gasto, 0);
  const km = filas.reduce((s, f) => s + f.costo.recorrido, 0);
  const cuerpo = `<h2>Costo por kilómetro</h2>${tabla(['Vehículo', 'Km recorridos', 'Gasto', 'Costo por km'], [
    ...filas.map((f) => [`<b>${escapar(f.placa)}</b><br>${escapar(f.modelo || '')}`, `<span class="num">${miles(f.costo.recorrido)}</span>`, `<span class="num">${formatearMonto(f.costo.gasto)}</span>`, escapar(textoCosto(f.costo))]),
    ['<b>Flota</b>', `<b class="num">${miles(km)}</b>`, `<b class="num">${formatearMonto(gasto)}</b>`, km > 0 ? `<b>${formatearMonto(Math.round((gasto / km) * 100) / 100)} por km</b>` : '—'],
  ])}`;
  return marco('Comparación de la flota', `${flota} · ${periodo}`, cuerpo, hoy);
}

/** CSV de la comparación (para abrir en una planilla). */
export function filasCsvFlota(filas: FilaReporteFlota[]): (string | number)[][] {
  return filas.map((f) => [f.placa, f.modelo ?? '', f.costo.recorrido, f.costo.gasto.toFixed(2), f.costo.ok ? f.costo.porKm.toFixed(2) : f.costo.motivo === 'faltan-lecturas' ? 'Faltan datos' : 'Sin recorrido']);
}
