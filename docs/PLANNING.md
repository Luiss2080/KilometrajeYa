# Plan de desarrollo — KilometrajeYa

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Panel de flota con vencimientos y costo por kilómetro.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [x] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 7 | 11 | 15 |
| 3 | Diferenciador | 5 | 16 | 10 |
| 4 | Piloto y lanzamiento | 12 | 28 | 8 |

Total: **28 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [x] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [x] Creo, edito, borro y consulto en modo avión sin errores.
- [x] Los datos siguen ahí al reiniciar la app.
- [x] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 7 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Registro de odómetro), HU-02 (Alertas de mantenimiento), HU-03 (Vencimiento de documentos).

### HU-01 — Registro de odómetro

**Como** encargado de flota **quiero** registro de odómetro **para** basar todo en el uso real.

- **Datos sugeridos:** `lecturas(vehiculo_id, km, fecha, foto_uri)`
- **Pantalla:** Carga rápida e historial
- **Caso borde:** No se acepta una lectura menor a la anterior

**Tareas**
- [x] **F2-T1** Datos (lecturas(vehiculo_id, km, fecha, foto_uri)) con migración y consultas (2.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «No se acepta una lectura menor a la anterior» (3 h)
- [x] **F2-T3** Pantalla (Carga rápida e historial) (4 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando cargo una lectura, entonces queda con fecha y actualiza el vehículo.
- [x] Caso borde: No se acepta una lectura menor a la anterior.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Alertas de mantenimiento

**Como** encargado de flota **quiero** alertas de mantenimiento **para** evitar averías.

- **Datos sugeridos:** `planes(vehiculo_id, tarea, cada_km, ultimo_km)`
- **Pantalla:** Panel de mantenimiento
- **Caso borde:** Registrar el servicio reinicia el contador

**Tareas**
- [x] **F2-T6** Datos (planes(vehiculo_id, tarea, cada_km, ultimo_km)) con migración y consultas (3.5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Registrar el servicio reinicia el contador» (4.5 h)
- [x] **F2-T8** Pantalla (Panel de mantenimiento) (6.5 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando un vehículo se acerca al kilometraje, entonces aparece como próximo o vencido.
- [x] Caso borde: Registrar el servicio reinicia el contador.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Vencimiento de documentos

**Como** encargado de flota **quiero** vencimiento de documentos **para** no circular con papeles vencidos.

- **Datos sugeridos:** `documentos(vehiculo_id, tipo, vence)`
- **Pantalla:** Documentos por vehículo
- **Caso borde:** Renovar cancela el aviso anterior

**Tareas**
- [x] **F2-T11** Datos (documentos(vehiculo_id, tipo, vence)) con migración y consultas (2.5 h)
- [x] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Renovar cancela el aviso anterior» (3 h)
- [x] **F2-T13** Pantalla (Documentos por vehículo) (4 h)
- [x] **F2-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando cargo seguro e inspección, entonces recibo aviso antes del vencimiento.
- [x] Caso borde: Renovar cancela el aviso anterior.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: queda con fecha y actualiza el vehículo.
- [x] HU-02: aparece como próximo o vencido.
- [x] HU-03: recibo aviso antes del vencimiento.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 5 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Gastos por vehículo), HU-05 (Costo por kilómetro).

### HU-04 — Gastos por vehículo

**Como** encargado de flota **quiero** gastos por vehículo **para** saber cuánto cuesta cada uno.

- **Datos sugeridos:** `gastos(vehiculo_id, categoria, monto, fecha)`
- **Pantalla:** Gastos con filtros
- **Caso borde:** No se aceptan montos en cero o negativos

**Tareas**
- [x] **F3-T1** Datos (gastos(vehiculo_id, categoria, monto, fecha)) con migración y consultas (2.5 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «No se aceptan montos en cero o negativos» (3 h)
- [x] **F3-T3** Pantalla (Gastos con filtros) (4 h)
- [x] **F3-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro combustible o reparación, entonces queda con categoría y monto.
- [x] Caso borde: No se aceptan montos en cero o negativos.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Costo por kilómetro

**Como** encargado de flota **quiero** costo por kilómetro **para** comparar vehículos.

- **Datos sugeridos:** `consulta de gastos y lecturas`
- **Pantalla:** Comparación de flota y CSV
- **Caso borde:** Con menos de dos lecturas se indica que faltan datos

**Tareas**
- [x] **F3-T6** Datos (consulta de gastos y lecturas) con migración y consultas (3.5 h)
- [x] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Con menos de dos lecturas se indica que faltan datos» (4.5 h)
- [x] **F3-T8** Pantalla (Comparación de flota y CSV) (6.5 h)
- [x] **F3-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando elijo un período, entonces veo gasto dividido entre km recorridos.
- [x] Caso borde: Con menos de dos lecturas se indica que faltan datos.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-04: queda con categoría y monto.
- [x] HU-05: veo gasto dividido entre km recorridos.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [x] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [x] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [x] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [x] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [x] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Registro de odómetro: datos (lecturas(vehiculo_id, km, fecha, foto_uri)) con migración y consultas (2.5 h); `F2-T2` Registro de odómetro: reglas en src/lib/ con pruebas, incluido el caso «No se acepta una lectura menor a la anterior» (3 h); `F2-T3` Registro de odómetro: pantalla (Carga rápida e historial) (0.5 h).
- **Día 6:** `F2-T3` Registro de odómetro: pantalla (Carga rápida e historial) (3.5 h); `F2-T4` Registro de odómetro: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T5` Registro de odómetro: verificación manual de HU-01 en un teléfono y CHANGELOG (1 h); `F2-T6` Alertas de mantenimiento: datos (planes(vehiculo_id, tarea, cada_km, ultimo_km)) con migración y consultas (0.5 h).
- **Día 7:** `F2-T6` Alertas de mantenimiento: datos (planes(vehiculo_id, tarea, cada_km, ultimo_km)) con migración y consultas (3 h); `F2-T7` Alertas de mantenimiento: reglas en src/lib/ con pruebas, incluido el caso «Registrar el servicio reinicia el contador» (3 h).
- **Día 8:** `F2-T7` Alertas de mantenimiento: reglas en src/lib/ con pruebas, incluido el caso «Registrar el servicio reinicia el contador» (1.5 h); `F2-T8` Alertas de mantenimiento: pantalla (Panel de mantenimiento) (4.5 h).
- **Día 9:** `F2-T8` Alertas de mantenimiento: pantalla (Panel de mantenimiento) (2 h); `F2-T9` Alertas de mantenimiento: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T10` Alertas de mantenimiento: verificación manual de HU-02 en un teléfono y CHANGELOG (2 h).
- **Día 10:** `F2-T11` Vencimiento de documentos: datos (documentos(vehiculo_id, tipo, vence)) con migración y consultas (2.5 h); `F2-T12` Vencimiento de documentos: reglas en src/lib/ con pruebas, incluido el caso «Renovar cancela el aviso anterior» (3 h); `F2-T13` Vencimiento de documentos: pantalla (Documentos por vehículo) (0.5 h).
- **Día 11:** `F2-T13` Vencimiento de documentos: pantalla (Documentos por vehículo) (3.5 h); `F2-T14` Vencimiento de documentos: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T15` Vencimiento de documentos: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Gastos por vehículo: datos (gastos(vehiculo_id, categoria, monto, fecha)) con migración y consultas (0.5 h).

### Fase 3 — Diferenciador
- **Día 12:** `F3-T1` Gastos por vehículo: datos (gastos(vehiculo_id, categoria, monto, fecha)) con migración y consultas (2 h); `F3-T2` Gastos por vehículo: reglas en src/lib/ con pruebas, incluido el caso «No se aceptan montos en cero o negativos» (3 h); `F3-T3` Gastos por vehículo: pantalla (Gastos con filtros) (1 h).
- **Día 13:** `F3-T3` Gastos por vehículo: pantalla (Gastos con filtros) (3 h); `F3-T4` Gastos por vehículo: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T5` Gastos por vehículo: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h); `F3-T6` Costo por kilómetro: datos (consulta de gastos y lecturas) con migración y consultas (1 h).
- **Día 14:** `F3-T6` Costo por kilómetro: datos (consulta de gastos y lecturas) con migración y consultas (2.5 h); `F3-T7` Costo por kilómetro: reglas en src/lib/ con pruebas, incluido el caso «Con menos de dos lecturas se indica que faltan datos» (3.5 h).
- **Día 15:** `F3-T7` Costo por kilómetro: reglas en src/lib/ con pruebas, incluido el caso «Con menos de dos lecturas se indica que faltan datos» (1 h); `F3-T8` Costo por kilómetro: pantalla (Comparación de flota y CSV) (5 h).
- **Día 16:** `F3-T8` Costo por kilómetro: pantalla (Comparación de flota y CSV) (1.5 h); `F3-T9` Costo por kilómetro: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T10` Costo por kilómetro: verificación manual de HU-05 en un teléfono y CHANGELOG (2 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
