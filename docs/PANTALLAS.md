# Pantallas — KilometrajeYa

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/registro-odometro.tsx  (HU-01, propuesta)
├── app/alertas-mantenimiento.tsx  (HU-02, propuesta)
├── app/vencimiento-documentos.tsx  (HU-03, propuesta)
├── app/gastos-vehiculo.tsx  (HU-04, propuesta)
└── app/costo-kilometro.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Registro de odómetro — `app/registro-odometro.tsx`

**Qué muestra:** Carga rápida e historial.

**Objetivo:** basar todo en el uso real.

```
┌──────────────────────────────┐
│ ← Registro de odómetro       │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** cargo una lectura → queda con fecha y actualiza el vehículo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se acepta una lectura menor a la anterior.» |

### HU-02 Alertas de mantenimiento — `app/alertas-mantenimiento.tsx`

**Qué muestra:** Panel de mantenimiento.

**Objetivo:** evitar averías.

```
┌──────────────────────────────┐
│ ← Alertas de mantenimiento   │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** un vehículo se acerca al kilometraje → aparece como próximo o vencido.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Registrar el servicio reinicia el contador.» |

### HU-03 Vencimiento de documentos — `app/vencimiento-documentos.tsx`

**Qué muestra:** Documentos por vehículo.

**Objetivo:** no circular con papeles vencidos.

```
┌──────────────────────────────┐
│ ← Vencimiento de documentos  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** cargo seguro e inspección → recibo aviso antes del vencimiento.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Renovar cancela el aviso anterior.» |

### HU-04 Gastos por vehículo — `app/gastos-vehiculo.tsx`

**Qué muestra:** Gastos con filtros.

**Objetivo:** saber cuánto cuesta cada uno.

```
┌──────────────────────────────┐
│ ← Gastos por vehículo        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro combustible o reparación → queda con categoría y monto.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se aceptan montos en cero o negativos.» |

### HU-05 Costo por kilómetro — `app/costo-kilometro.tsx`

**Qué muestra:** Comparación de flota y CSV.

**Objetivo:** comparar vehículos.

```
┌──────────────────────────────┐
│ ← Costo por kilómetro        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** elijo un período → veo gasto dividido entre km recorridos.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Con menos de dos lecturas se indica que faltan datos.» |

