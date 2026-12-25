# Auditoría de KilometrajeYa

Revisión propia al cerrar la versión con la fórmula CrucePass (diciembre 2026).

## Hallazgos y correcciones

| # | Severidad | Hallazgo | Estado |
|---|---|---|---|
| A1 | Alta | `SQLiteProvider` recibía un `onInit` nuevo en cada render y reabría la base. | Corregido: `onInit={migrarBaseDeDatos}` es una función estable y la base se abre con `key={sesion.base}`. |
| A2 | Alta | Registrar un servicio de una tarea sin plan no programaba el siguiente. | Corregido: si la tarea tiene intervalo sugerido se crea el plan desde ese servicio. |
| A3 | Alta | Borrar un documento renovado dejaba el vehículo sin documento vigente. | Corregido: el anterior vuelve a quedar vigente y se cancela el aviso del borrado. |
| A4 | Media | Un servicio cargado con fecha vieja reiniciaba el contador hacia atrás. | Corregido: solo el servicio más reciente reinicia el contador (RP-02). |
| A5 | Media | Las alertas por km no se pueden programar por fecha. | Resuelto: se notifican una sola vez por estado y por ciclo (`planes.avisado`), apenas la lectura las dispara. |
| A6 | Media | El conductor podía elegir categorías de gasto que no le corresponden. | Corregido: `categoriasPermitidas` por rol en el formulario. |
| A7 | Media | Textos y claves de almacenamiento heredados de la app base. | Corregido: claves `kilometrajeya_*`, textos de flota, sin restos de la app base. |
| A8 | Baja | Las imágenes de marca y catálogo son provisionales (Codex sin cuota al cerrar). | Pendiente: regenerarlas con `docs/IMAGENES-CODEX.md` cuando haya cuota; los nombres y medidas ya coinciden. |

## Cumplimiento de documentos

| Documento | Ítem | Dónde se cumple | Estado |
|---|---|---|---|
| ROADMAP / PLANNING F1 | Editar registros reutilizando el formulario (F1-T4) | `app/(app)/vehiculo-form.tsx`, `gasto-form.tsx`, `documento-form.tsx`, corrección de lecturas en `lectura.tsx` | Hecho |
| ROADMAP / PLANNING F1 | Borrar con confirmación y datos relacionados (F1-T5) | Ficha del vehículo (cuenta lecturas, servicios, gastos y documentos antes de borrar), gastos con «Deshacer» | Hecho |
| ROADMAP / PLANNING F1 | La base se crea y migra sola (F1-T3) | `src/db/schema.ts` (migraciones idempotentes) | Hecho |
| ROADMAP / PLANNING F1 | Pruebas de edición y borrado (F1-T6) | `src/db/__tests__/respaldo-archivo.test.ts` (base real) | Hecho |
| PLANNING F1 | Abrir en Expo Go / probar en teléfono (F1-T1, F1-T2) | Solo verificado en la versión web | Pendiente |
| SPEC HU-01 / F2-T1..T4 | Registro de odómetro: carga rápida e historial, RP-01 | `app/(app)/lectura.tsx`, `src/lib/lecturas.ts`, `src/db/lecturas.ts` | Hecho |
| SPEC HU-02 / F2-T6..T9 | Panel de mantenimiento, próximo/vencido, RP-02 | `app/(app)/(tabs)/alertas.tsx`, `planes.tsx`, `servicio-form.tsx`, `src/lib/mantenimiento.ts` | Hecho |
| SPEC HU-03 / F2-T11..T14 | Documentos por vehículo, aviso antes del vencimiento, RP-03 | `app/(app)/documentos.tsx`, `documento-form.tsx`, `src/lib/notificaciones.ts` | Hecho |
| SPEC HU-04 / F3-T1..T4 | Gastos con filtros, categoría y monto, RP-04 | `app/(app)/gastos.tsx`, `gasto-form.tsx`, `src/lib/costos.ts` | Hecho |
| SPEC HU-05 / F3-T6..T9 | Comparación de flota y CSV, RP-05 | `app/(app)/costo-km.tsx` (CSV y PDF), `src/db/reportes.ts` | Hecho |
| PLANNING F2/F3 | Verificación manual en un teléfono (F2-T5, F2-T10, F2-T15, F3-T5, F3-T10) | Verificado en web, no en teléfono | Pendiente |
| SPEC §3 | Reglas RP-01 a RP-05 con su mensaje estándar | Constantes `MENSAJE_RP0x` y pruebas en `src/lib/__tests__/mantenimiento.test.ts` | Hecho |
| SPEC §7 | Casos borde: base vacía, textos largos, permiso denegado, cambio de fecha | Avisos vacíos con ilustración, `numberOfLines`, cámara opcional con galería, fechas en ISO local | Hecho |
| SPEC §8 | Sin conexión, español, 44 pt, datos borrables | Todo local (SQLite), `Pulsa` con área mínima, borrado por vehículo | Hecho |
| SPEC §8 | Listas fluidas con 1.000 registros | Listas por tandas de 40 (`useTanda`); sin medición con 1.000 registros | Pendiente de medir |
| PANTALLAS | Carga rápida, panel, documentos, gastos, costo por km | Rutas equivalentes en `app/(app)` (el botón central abre la carga rápida) | Hecho |
| DATOS | `lecturas.foto_uri`, `planes`, `documentos.vence`, `gastos` | `src/db/schema.ts` migración 2 | Hecho |
| PRUEBAS | CP de HU-01..HU-05 en unidad | `src/lib/__tests__/mantenimiento.test.ts` | Hecho |
| PRUEBAS | Casos en un Android real, actualización desde la versión anterior | — | Pendiente |
| PROPUESTA / ROADMAP F4 | Datos de ejemplo y guía (F4-T1) | Flota de demostración y `docs/CREDENCIALES.md` | Hecho |
| ROADMAP F4 | Respaldo y restauración (F4-T2) | `app/(app)/respaldo.tsx` con document-picker, prueba con base real | Hecho |
| ROADMAP F4 | Íconos, nombre, textos y capturas (F4-T7) | `app.json`, `assets/images` (provisionales), capturas en `docs/screenshots/app` | Hecho (imágenes provisionales) |
| ROADMAP F4 | APK, piloto con clientes, release y precio (F4-T3..T6, F4-T8) | Fuera del alcance de esta entrega (sin Gradle) | Pendiente |
| PLAN Fase 0 | Entrevistas y validación con clientes | Requiere personas reales | Pendiente |
| ESTADO | Siguiente: editar/borrar, HU-01..HU-05 | Ver arriba | Hecho |

Los ítems hechos están marcados con `[x]` en PLAN, ESTADO, PLANNING, SPEC, PRUEBAS y PROPUESTA.

## Revisión final BRIEF7

Revisión en pantalla contra CrucePass (celular 412×915 y tablet 820×1180, claro y oscuro) con el encargado y el
conductor. El eslogan del login («El mantenimiento de tu flota, siempre a tiempo») se lee bien en modo oscuro: va
en tinta oscura sobre la ilustración clara, que no cambia con el tema.

| Hallazgo | Nivel | Arreglo |
|---|---|---|
| Franja blanca bajo la tarjeta del login en modo oscuro: el pie tenía fondo blanco | Alto | `pie-login.png` con fondo transparente (se ve igual en claro) |
| Total del filtro de Gastos en verde oscuro sobre fondo oscuro | Medio | Toma el color de marca del tema |
| «Bs 53.111,08» partido en dos líneas en las tarjetas de Estadísticas | Medio | Los montos largos bajan a 20 px |
| La leyenda del gasto por categoría mostraba «34081.08» sin formato | Medio | Montos con formato Bs |
| El diálogo de salida de Inicio decía «Aceptar» | Bajo | Dice «Cerrar sesión», como en Ajustes y Perfil |

Acción real comprobada: registro de un gasto de lavado (el total del mes subió de Bs 5.902,42 a Bs 5.947,42).
Permisos: el conductor que abre por URL equipo, costo por km, alta de vehículo o respaldo ve «Esta sección no es
para tu rol». Sin errores de consola.
