/** Períodos para filtrar gastos y calcular el costo por km (HU-04 y HU-05). */
import { fechaCorta, nombreMes, sumarDias } from './fechas';

export type ClavePeriodo = 'mes' | 'mes-anterior' | '90' | '180' | 'anio' | 'todo';

export const PERIODOS: { valor: ClavePeriodo; texto: string }[] = [
  { valor: 'mes', texto: 'Este mes' },
  { valor: 'mes-anterior', texto: 'Mes pasado' },
  { valor: '90', texto: '3 meses' },
  { valor: '180', texto: '6 meses' },
  { valor: 'anio', texto: 'Este año' },
  { valor: 'todo', texto: 'Todo' },
];

export type Rango = { desde: string; hasta: string; texto: string };

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function rangoPeriodo(clave: ClavePeriodo, hoy: string): Rango {
  const [a, m] = hoy.split('-').map(Number);
  const mm = (n: number) => String(n).padStart(2, '0');
  if (clave === 'mes') return { desde: `${a}-${mm(m)}-01`, hasta: hoy, texto: `${capital(nombreMes(m - 1))} ${a}` };
  if (clave === 'mes-anterior') {
    const fin = sumarDias(`${a}-${mm(m)}-01`, -1);
    const [pa, pm] = fin.split('-').map(Number);
    return { desde: `${pa}-${mm(pm)}-01`, hasta: fin, texto: `${capital(nombreMes(pm - 1))} ${pa}` };
  }
  if (clave === 'anio') return { desde: `${a}-01-01`, hasta: hoy, texto: `Año ${a}` };
  if (clave === 'todo') return { desde: '1900-01-01', hasta: hoy, texto: 'Todo el historial' };
  const dias = Number(clave);
  const desde = sumarDias(hoy, -dias + 1);
  return { desde, hasta: hoy, texto: `Del ${fechaCorta(desde)} al ${fechaCorta(hoy)}` };
}
