import type { SQLiteDatabase } from 'expo-sqlite';

/** Una migración es SQL o una función (para pasos que deben revisar antes qué existe). */
export type Migracion = string | ((db: SQLiteDatabase) => Promise<void>);

/** Agrega una columna solo si todavía no está (ALTER TABLE ADD COLUMN no admite IF NOT EXISTS). */
export async function agregarColumna(db: SQLiteDatabase, tabla: string, columna: string, definicion: string): Promise<void> {
  const columnas = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${tabla})`);
  if (!columnas.some((c) => c.name === columna)) await db.execAsync(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${definicion}`);
}

const COLUMNAS_NUEVAS: [string, string, string][] = [
  // Ficha completa del vehículo.
  ['vehiculos', 'tipo', "TEXT NOT NULL DEFAULT 'furgoneta'"],
  ['vehiculos', 'alias', 'TEXT'],
  ['vehiculos', 'color', 'TEXT'],
  ['vehiculos', 'conductor', 'TEXT'],
  ['vehiculos', 'foto', 'TEXT'],
  ['vehiculos', 'notas', 'TEXT'],
  ['vehiculos', 'creado', 'TEXT'],
  // HU-01: foto del tablero y quién cargó la lectura.
  ['lecturas', 'foto_uri', 'TEXT'],
  ['lecturas', 'nota', 'TEXT'],
  ['lecturas', 'registrada_por', 'TEXT'],
  // HU-02: el servicio se enlaza a su plan y guarda taller, nota y comprobante.
  ['servicios', 'plan_id', 'INTEGER'],
  ['servicios', 'taller', 'TEXT'],
  ['servicios', 'nota', 'TEXT'],
  ['servicios', 'comprobante', 'TEXT'],
  ['servicios', 'registrado_por', 'TEXT'],
  // HU-03: fecha «vence» (la de la propuesta), número, costo, renovación y aviso programado.
  ['documentos', 'vence', 'TEXT'],
  ['documentos', 'numero', 'TEXT'],
  ['documentos', 'costo', 'REAL'],
  ['documentos', 'comprobante', 'TEXT'],
  ['documentos', 'renovado_por', 'INTEGER'],
  ['documentos', 'aviso_id', 'TEXT'],
  ['documentos', 'creado', 'TEXT'],
];

// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado. Desde la 2, todas son idempotentes (se pueden repetir sin error).
export const MIGRACIONES: Migracion[] = [
  `CREATE TABLE vehiculos (id INTEGER PRIMARY KEY AUTOINCREMENT, placa TEXT NOT NULL UNIQUE, modelo TEXT, anio INTEGER, km_actual INTEGER NOT NULL DEFAULT 0);
CREATE TABLE lecturas (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, km INTEGER NOT NULL, fecha TEXT NOT NULL);
CREATE TABLE servicios (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, tipo TEXT NOT NULL, km INTEGER, fecha TEXT NOT NULL, costo REAL NOT NULL DEFAULT 0, proximo_km INTEGER, proxima_fecha TEXT);
CREATE TABLE documentos (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, tipo TEXT NOT NULL, vencimiento TEXT NOT NULL);`,
  // 2 (HU-01 a HU-05): ficha completa, planes de mantenimiento, gastos, avisos, favoritos, reclamos y ajustes.
  async (db) => {
    for (const [tabla, columna, def] of COLUMNAS_NUEVAS) await agregarColumna(db, tabla, columna, def);
    await db.execAsync(`UPDATE documentos SET vence = vencimiento WHERE vence IS NULL;
CREATE TABLE IF NOT EXISTS planes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  tarea TEXT NOT NULL,
  cada_km REAL,
  cada_meses INTEGER,
  ultimo_km REAL,
  ultima_fecha TEXT,
  aviso_id TEXT,
  avisado TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  UNIQUE (vehiculo_id, tarea)
);
CREATE TABLE IF NOT EXISTS gastos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  categoria TEXT NOT NULL,
  monto REAL NOT NULL CHECK (monto > 0),
  fecha TEXT NOT NULL,
  km INTEGER,
  litros REAL,
  nota TEXT,
  comprobante TEXT,
  registrado_por TEXT,
  creado TEXT
);
CREATE TABLE IF NOT EXISTS favoritos (
  cuenta_id INTEGER NOT NULL,
  vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  creado TEXT NOT NULL,
  PRIMARY KEY (cuenta_id, vehiculo_id)
);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clave TEXT NOT NULL UNIQUE,
  para TEXT NOT NULL,
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  ruta TEXT,
  creado TEXT NOT NULL,
  leido INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reclamos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id INTEGER NOT NULL,
  autor TEXT NOT NULL,
  categoria TEXT NOT NULL,
  asunto TEXT NOT NULL,
  detalle TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'abierto',
  respuesta TEXT,
  creado TEXT NOT NULL,
  actualizado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lecturas_vehiculo ON lecturas(vehiculo_id, fecha);
CREATE INDEX IF NOT EXISTS idx_servicios_vehiculo ON servicios(vehiculo_id, fecha);
CREATE INDEX IF NOT EXISTS idx_documentos_vehiculo ON documentos(vehiculo_id, vence);
CREATE INDEX IF NOT EXISTS idx_planes_vehiculo ON planes(vehiculo_id);
CREATE INDEX IF NOT EXISTS idx_gastos_vehiculo ON gastos(vehiculo_id, fecha);
CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos(fecha);
CREATE INDEX IF NOT EXISTS idx_avisos_para ON avisos(para, leido);
CREATE INDEX IF NOT EXISTS idx_reclamos_cuenta ON reclamos(cuenta_id);`);
  },
];

/** Tablas de datos de una flota, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['vehiculos', 'lecturas', 'planes', 'servicios', 'documentos', 'gastos', 'favoritos', 'ajustes', 'avisos', 'reclamos'] as const;
