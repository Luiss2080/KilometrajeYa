# Backlog de issues — KilometrajeYa

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 7 | 15 | 41.5 |
| Fase 3 — Diferenciador | 5 | 10 | 30 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **40 tareas**, ~167.5 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Registro de odómetro: datos (lecturas(vehiculo_id, km, fecha, foto_uri)) con migración y consultas | HU-01 | datos | Alta | 2.5 |
| `F2-T2` | Registro de odómetro: reglas en src/lib/ con pruebas, incluido el caso «No se acepta una lectura menor a la anterior» | HU-01 | lógica | Alta | 3 |
| `F2-T3` | Registro de odómetro: pantalla (Carga rápida e historial) | HU-01 | ui | Alta | 4 |
| `F2-T4` | Registro de odómetro: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 1 |
| `F2-T5` | Registro de odómetro: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 1 |
| `F2-T6` | Alertas de mantenimiento: datos (planes(vehiculo_id, tarea, cada_km, ultimo_km)) con migración y consultas | HU-02 | datos | Alta | 3.5 |
| `F2-T7` | Alertas de mantenimiento: reglas en src/lib/ con pruebas, incluido el caso «Registrar el servicio reinicia el contador» | HU-02 | lógica | Alta | 4.5 |
| `F2-T8` | Alertas de mantenimiento: pantalla (Panel de mantenimiento) | HU-02 | ui | Alta | 6.5 |
| `F2-T9` | Alertas de mantenimiento: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2 |
| `F2-T10` | Alertas de mantenimiento: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 2 |
| `F2-T11` | Vencimiento de documentos: datos (documentos(vehiculo_id, tipo, vence)) con migración y consultas | HU-03 | datos | Alta | 2.5 |
| `F2-T12` | Vencimiento de documentos: reglas en src/lib/ con pruebas, incluido el caso «Renovar cancela el aviso anterior» | HU-03 | lógica | Alta | 3 |
| `F2-T13` | Vencimiento de documentos: pantalla (Documentos por vehículo) | HU-03 | ui | Alta | 4 |
| `F2-T14` | Vencimiento de documentos: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 1 |
| `F2-T15` | Vencimiento de documentos: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Gastos por vehículo: datos (gastos(vehiculo_id, categoria, monto, fecha)) con migración y consultas | HU-04 | datos | Alta | 2.5 |
| `F3-T2` | Gastos por vehículo: reglas en src/lib/ con pruebas, incluido el caso «No se aceptan montos en cero o negativos» | HU-04 | lógica | Alta | 3 |
| `F3-T3` | Gastos por vehículo: pantalla (Gastos con filtros) | HU-04 | ui | Alta | 4 |
| `F3-T4` | Gastos por vehículo: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 1 |
| `F3-T5` | Gastos por vehículo: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 1 |
| `F3-T6` | Costo por kilómetro: datos (consulta de gastos y lecturas) con migración y consultas | HU-05 | datos | Alta | 3.5 |
| `F3-T7` | Costo por kilómetro: reglas en src/lib/ con pruebas, incluido el caso «Con menos de dos lecturas se indica que faltan datos» | HU-05 | lógica | Alta | 4.5 |
| `F3-T8` | Costo por kilómetro: pantalla (Comparación de flota y CSV) | HU-05 | ui | Alta | 6.5 |
| `F3-T9` | Costo por kilómetro: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 2 |
| `F3-T10` | Costo por kilómetro: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 2 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Registro de odómetro | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Alertas de mantenimiento | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Vencimiento de documentos | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Gastos por vehículo | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Costo por kilómetro | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
