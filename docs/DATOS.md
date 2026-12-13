# Modelo de datos — KilometrajeYa

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `vehiculos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| placa | TEXT | Texto |
| modelo | TEXT | Texto |
| anio | INTEGER | Número |
| km_actual | REAL | Número |

### `lecturas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| vehiculo_id | INTEGER | Referencia a la tabla relacionada |
| km | REAL | Número |
| fecha | TEXT | Fecha en formato ISO 8601 |

### `servicios`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| vehiculo_id | INTEGER | Referencia a la tabla relacionada |
| tipo | TEXT | Texto |
| km | REAL | Número |
| fecha | TEXT | Fecha en formato ISO 8601 |
| costo | REAL | Importe en Bs, mayor o igual a 0 |
| proximo_km | TEXT | Texto |
| proxima_fecha | TEXT | Fecha en formato ISO 8601 |

### `documentos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| vehiculo_id | INTEGER | Referencia a la tabla relacionada |
| tipo | TEXT | Texto |
| vencimiento | TEXT | Texto |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Registro de odómetro

Columnas nuevas en `lecturas`:

```sql
ALTER TABLE lecturas ADD COLUMN foto_uri TEXT;
```

- `foto_uri`: ruta local del archivo.

Regla a respetar: No se acepta una lectura menor a la anterior.

### HU-02 Alertas de mantenimiento

Tabla nueva `planes`:

```sql
CREATE TABLE planes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id INTEGER,
  tarea TEXT,
  cada_km REAL,
  ultimo_km REAL
);
```

- `vehiculo_id`: referencia a la tabla relacionada.
- `tarea`: texto.
- `cada_km`: número.
- `ultimo_km`: número.

Regla a respetar: Registrar el servicio reinicia el contador.

### HU-03 Vencimiento de documentos

Columnas nuevas en `documentos`:

```sql
ALTER TABLE documentos ADD COLUMN vence TEXT;
```

- `vence`: fecha en formato iso 8601.

Regla a respetar: Renovar cancela el aviso anterior.

### HU-04 Gastos por vehículo

Tabla nueva `gastos`:

```sql
CREATE TABLE gastos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id INTEGER,
  categoria TEXT,
  monto REAL,
  fecha TEXT
);
```

- `vehiculo_id`: referencia a la tabla relacionada.
- `categoria`: texto.
- `monto`: importe en bs, mayor o igual a 0.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: No se aceptan montos en cero o negativos.

### HU-05 Costo por kilómetro

No agrega tablas: se resuelve con una consulta de gastos y lecturas.

## 3. Integridad y validaciones
- RP-01: No se acepta una lectura menor a la anterior. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Registrar el servicio reinicia el contador. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Renovar cancela el aviso anterior. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: No se aceptan montos en cero o negativos. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Con menos de dos lecturas se indica que faltan datos. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
