import type { SQLiteDatabase } from 'expo-sqlite';

import { TAREAS } from '../lib/catalogo';
import { hoyISO, sumarDias } from '../lib/fechas';
import { PLANTILLA_BASE } from '../lib/mensajes';

/** Base de la flota de demostración con datos (ver docs/CREDENCIALES.md). */
export const BASE_DEMO_CON_DATOS = 'kilometrajeya-demo-oriente.db';
/** Base de la flota de demostración vacía (estados vacíos). */
export const BASE_DEMO_VACIA = 'kilometrajeya-demo-nueva.db';
/** Vehículo (`vehiculos.id`) del conductor de demostración: es el primero que se siembra. */
export const VEHICULO_DEMO_CONDUCTOR = 1;

const MARCA = 'demo_sembrado';
const MARCA_RECLAMOS = 'demo_reclamos';

/** Vehículos inventados, sin marcas reales. `kmDia` es el uso promedio; `km` el tablero hace 180 días. */
type VehiculoDemo = { placa: string; modelo: string; anio: number; tipo: string; alias: string; color: string; conductor: string; km: number; kmDia: number; notas?: string };
export const VEHICULOS_DEMO: VehiculoDemo[] = [
  { placa: '4521KPT', modelo: 'Furgoneta mediana 2.5', anio: 2021, tipo: 'furgoneta', alias: 'Reparto norte', color: 'Blanco', conductor: 'Marcos Arteaga', km: 61200, kmDia: 118, notas: 'Lleva la ruta Equipetrol y zona norte.' },
  { placa: '3987HSL', modelo: 'Camioneta doble cabina', anio: 2019, tipo: 'camioneta', alias: 'Supervisión', color: 'Gris plata', conductor: 'Carla Rivero', km: 98400, kmDia: 85 },
  { placa: '5102LNB', modelo: 'Moto de reparto 150 cc', anio: 2023, tipo: 'moto', alias: 'Moto centro', color: 'Rojo', conductor: 'Javier Flores', km: 14800, kmDia: 72, notas: 'Caja térmica trasera.' },
  { placa: '2876GTR', modelo: 'Camión liviano 3 t', anio: 2017, tipo: 'camion', alias: 'Carga pesada', color: 'Blanco', conductor: 'Óscar Mamani', km: 182300, kmDia: 140 },
  { placa: '4710KDZ', modelo: 'Furgoneta compacta', anio: 2022, tipo: 'furgoneta', alias: 'Reparto sur', color: 'Blanco', conductor: 'Lucía Pedraza', km: 40500, kmDia: 96 },
  { placa: '3355JPA', modelo: 'Auto sedán 1.6', anio: 2020, tipo: 'auto', alias: 'Administración', color: 'Azul', conductor: 'Rodrigo Saucedo', km: 52100, kmDia: 28 },
];

/** Días desde el último servicio por tarea (vehículo → tarea): define qué queda vencido, próximo o al día. */
const ULTIMO_SERVICIO: Record<number, Partial<Record<string, number>>> = {
  0: { aceite: -40, frenos: -150, llantas: -80, filtro: -120, revision: -60, bateria: -400 },
  1: { aceite: -55, frenos: -30, llantas: -50, filtro: -170, revision: -175, bateria: -700 },
  2: { aceite: -66, frenos: -90, llantas: -100, filtro: -60, revision: -40 },
  3: { aceite: -20, frenos: -140, llantas: -60, filtro: -90, revision: -150, bateria: -300 },
  4: { aceite: -10, frenos: -60, llantas: -30, filtro: -45, revision: -10, bateria: -200 },
  5: { aceite: -170, frenos: -170, llantas: -170, filtro: -170, revision: -170, bateria: -500 },
};

const TALLERES = ['Taller El Pistón', 'Lubricentro Las Américas', 'Taller propio', 'Llantería Cuarto Anillo'];
const COSTO_TAREA: Record<string, number> = { aceite: 320, frenos: 780, llantas: 180, filtro: 260, bateria: 950, revision: 450, otro: 200 };

/** Vencimiento de cada documento en días desde hoy (vehículo → [seguro, revisión técnica, permiso]). */
const DOCS: number[][] = [
  [-5, 120, 200],
  [12, 45, 300],
  [160, 25, 90],
  [70, -20, 150],
  [210, 260, 8],
  [330, 300, 280],
];

/**
 * Siembra la flota «Repartos Oriente»: 6 vehículos, lecturas semanales de 6 meses, servicios hechos,
 * alertas vencidas, próximas y al día, documentos en los tres estados y gastos de todas las categorías.
 */
export async function sembrarDatosDemo(db: SQLiteDatabase): Promise<void> {
  if (await db.getFirstAsync('SELECT valor FROM ajustes WHERE clave = ?', MARCA)) return;
  const hoy = hoyISO();
  const dia = (d: number) => sumarDias(hoy, d);
  const kmEn = (v: VehiculoDemo, d: number) => Math.round(v.km + v.kmDia * (180 + d) * (1 + 0.04 * Math.sin(d / 9)));
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < VEHICULOS_DEMO.length; i++) {
      const v = VEHICULOS_DEMO[i];
      const id = (
        await db.runAsync(
          'INSERT INTO vehiculos (placa, modelo, anio, km_actual, tipo, alias, color, conductor, notas, creado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          v.placa, v.modelo, v.anio, kmEn(v, 0), v.tipo, v.alias, v.color, v.conductor, v.notas ?? null, new Date(Date.now() - 180 * 86_400_000).toISOString(),
        )
      ).lastInsertRowId;
      // Lecturas: una por semana (la última hoy o hace pocos días).
      for (let d = -180; d <= 0; d += 7) {
        const real = Math.min(0, d + (i % 3));
        await db.runAsync('INSERT INTO lecturas (vehiculo_id, km, fecha, registrada_por) VALUES (?, ?, ?, ?)', id, kmEn(v, real), dia(real), i === 0 ? 'Marcos Arteaga' : 'Rodrigo Saucedo');
      }
      await db.runAsync('UPDATE vehiculos SET km_actual = (SELECT MAX(km) FROM lecturas WHERE vehiculo_id = ?1) WHERE id = ?1', id);
      // Planes y el último servicio de cada uno.
      for (const t of TAREAS) {
        const hace = ULTIMO_SERVICIO[i][t.valor];
        if (hace === undefined || (!t.cadaKm && !t.cadaMeses)) continue;
        const km = kmEn(v, Math.max(-180, hace));
        const plan = (
          await db.runAsync('INSERT INTO planes (vehiculo_id, tarea, cada_km, cada_meses, ultimo_km, ultima_fecha) VALUES (?, ?, ?, ?, ?, ?)', id, t.valor, t.cadaKm, t.cadaMeses, km, dia(hace))
        ).lastInsertRowId;
        if (hace >= -180) {
          await db.runAsync(
            'INSERT INTO servicios (vehiculo_id, tipo, km, fecha, costo, plan_id, taller, nota, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            id, t.valor, km, dia(hace), COSTO_TAREA[t.valor] + (i % 3) * 40, plan, TALLERES[(i + t.valor.length) % TALLERES.length], t.valor === 'aceite' ? 'Aceite 15W40 y filtro de aceite' : null, 'Wilson Choque',
          );
        }
      }
      // Documentos vigentes (el seguro del primero tiene una renovación anterior en el historial).
      const tipos = ['seguro', 'revision-tecnica', 'permiso'];
      for (let k = 0; k < tipos.length; k++) {
        const vence = dia(DOCS[i][k]);
        const nuevo = (
          await db.runAsync('INSERT INTO documentos (vehiculo_id, tipo, vencimiento, vence, numero, costo, creado) VALUES (?, ?, ?, ?, ?, ?, ?)', id, tipos[k], vence, vence, `${tipos[k].slice(0, 3).toUpperCase()}-${2400 + i * 13 + k}`, [690, 250, 120][k], dia(DOCS[i][k] - 365))
        ).lastInsertRowId;
        if (i === 0 && k === 0) {
          const viejo = dia(DOCS[i][k] - 365);
          await db.runAsync('INSERT INTO documentos (vehiculo_id, tipo, vencimiento, vence, numero, costo, renovado_por, creado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', id, 'seguro', viejo, viejo, 'SEG-2311', 640, nuevo, dia(DOCS[i][k] - 730));
        }
      }
      // Gastos: combustible cada 4 días y otros de vez en cuando.
      for (let d = -178; d <= 0; d += 4) {
        const litros = Math.round(((v.kmDia * 4) / (v.tipo === 'moto' ? 35 : v.tipo === 'camion' ? 7 : 11)) * 10) / 10;
        await db.runAsync('INSERT INTO gastos (vehiculo_id, categoria, monto, fecha, km, litros, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', id, 'combustible', Math.round(litros * 3.74 * 100) / 100, dia(d), kmEn(v, d), litros, v.conductor);
      }
      const extras: [string, number, number, string][] = [
        ['lavado', -150 + i, 45, 'Lavado completo'],
        ['lavado', -60 + i, 45, 'Lavado completo'],
        ['peaje', -95 + i * 2, 20, 'Peaje carretera al norte'],
        ['parqueo', -33 + i, 15, 'Parqueo en el centro'],
        ['repuestos', -120 + i * 3, 160 + i * 25, 'Plumillas y foco delantero'],
        ['reparacion', -75 + i * 4, 420 + i * 60, 'Arreglo del aire acondicionado'],
      ];
      if (i === 3) extras.push(['multa', -40, 300, 'Estacionar en lugar prohibido']);
      if (i === 1) extras.push(['otros', -12, 85, 'Kit de primeros auxilios']);
      for (const [cat, d, monto, nota] of extras) {
        await db.runAsync('INSERT INTO gastos (vehiculo_id, categoria, monto, fecha, nota, registrado_por) VALUES (?, ?, ?, ?, ?, ?)', id, cat, monto, dia(d), nota, 'Rodrigo Saucedo');
      }
    }
    const ajustes: [string, string][] = [
      ['flota_nombre', 'Repartos Oriente'],
      ['flota_telefono', '33456789'],
      ['flota_plantilla', PLANTILLA_BASE],
      [MARCA, hoy],
    ];
    for (const [c, v] of ajustes) await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', c, v);
  });
}

type ReclamoDemo = { autor: 'conductor' | 'mecanico'; categoria: string; asunto: string; detalle: string; estado: 'abierto' | 'revision' | 'resuelto'; respuesta?: string; dias: number };
export const RECLAMOS_DEMO: ReclamoDemo[] = [
  { autor: 'conductor', categoria: 'vehiculo', asunto: 'Ruido en el freno delantero', detalle: 'Al frenar fuerte suena un chirrido en la rueda delantera derecha de la furgoneta.', estado: 'abierto', dias: -1 },
  { autor: 'conductor', categoria: 'alertas', asunto: 'No me llegó el aviso del aceite', detalle: 'El cambio de aceite pasó a vencido y no vi ninguna notificación en el teléfono.', estado: 'revision', respuesta: 'Revisa que los avisos estén permitidos en Preferencias. Lo estamos mirando.', dias: -5 },
  { autor: 'mecanico', categoria: 'datos', asunto: 'Corregir km de un servicio', detalle: 'Cargué el cambio de filtros del camión con 1.000 km de más.', estado: 'resuelto', respuesta: 'Listo, borramos el servicio y lo volviste a cargar.', dias: -14 },
];

/** Siembra los reclamos de demostración (una sola vez), con los id de las cuentas que viven en la base de cuentas. */
export async function sembrarReclamosDemo(db: SQLiteDatabase, cuentas: { conductor: number | null; mecanico: number | null }): Promise<void> {
  if (cuentas.conductor === null || cuentas.mecanico === null) return;
  if (await db.getFirstAsync('SELECT valor FROM ajustes WHERE clave = ?', MARCA_RECLAMOS)) return;
  const ahora = Date.now();
  await db.withTransactionAsync(async () => {
    for (const r of RECLAMOS_DEMO) {
      const creado = new Date(ahora + r.dias * 86_400_000).toISOString();
      const actualizado = r.estado === 'abierto' ? creado : new Date(ahora + (r.dias + 1) * 86_400_000).toISOString();
      const conductor = r.autor === 'conductor';
      await db.runAsync(
        'INSERT INTO reclamos (cuenta_id, autor, categoria, asunto, detalle, estado, respuesta, creado, actualizado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        conductor ? cuentas.conductor! : cuentas.mecanico!, conductor ? 'Marcos Arteaga' : 'Wilson Choque', r.categoria, r.asunto, r.detalle, r.estado, r.respuesta ?? null, creado, actualizado,
      );
    }
    await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', MARCA_RECLAMOS, hoyISO());
  });
}
