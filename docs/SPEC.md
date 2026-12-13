# Especificación — KilometrajeYa

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Panel de flota con vencimientos y costo por kilómetro.

**Cliente objetivo:** Empresas de reparto y transporte. **Usuario principal:** encargado de flota.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Basar todo en el uso real.
- Evitar averías.
- No circular con papeles vencidos.
- Saber cuánto cuesta cada uno.
- Comparar vehículos.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Registro de odómetro.
- Alertas de mantenimiento.
- Vencimiento de documentos.
- Gastos por vehículo.
- Costo por kilómetro.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** No se acepta una lectura menor a la anterior.
- **RP-02** Registrar el servicio reinicia el contador.
- **RP-03** Renovar cancela el aviso anterior.
- **RP-04** No se aceptan montos en cero o negativos.
- **RP-05** Con menos de dos lecturas se indica que faltan datos.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Registro de odómetro

**Como** encargado de flota **quiero** registro de odómetro **para** basar todo en el uso real.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando cargo una lectura, entonces queda con fecha y actualiza el vehículo.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «No se acepta una lectura menor a la anterior».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Alertas de mantenimiento

**Como** encargado de flota **quiero** alertas de mantenimiento **para** evitar averías.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando un vehículo se acerca al kilometraje, entonces aparece como próximo o vencido.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Registrar el servicio reinicia el contador».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Vencimiento de documentos

**Como** encargado de flota **quiero** vencimiento de documentos **para** no circular con papeles vencidos.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando cargo seguro e inspección, entonces recibo aviso antes del vencimiento.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Renovar cancela el aviso anterior».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Gastos por vehículo

**Como** encargado de flota **quiero** gastos por vehículo **para** saber cuánto cuesta cada uno.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro combustible o reparación, entonces queda con categoría y monto.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «No se aceptan montos en cero o negativos».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Costo por kilómetro

**Como** encargado de flota **quiero** costo por kilómetro **para** comparar vehículos.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando elijo un período, entonces veo gasto dividido entre km recorridos.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Con menos de dos lecturas se indica que faltan datos».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Carga rápida e historial.
- HU-02: Panel de mantenimiento.
- HU-03: Documentos por vehículo.
- HU-04: Gastos con filtros.
- HU-05: Comparación de flota y CSV.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `vehiculos`, `lecturas`, `servicios`, `documentos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- No se acepta una lectura menor a la anterior.
- Registrar el servicio reinicia el contador.
- Renovar cancela el aviso anterior.
- No se aceptan montos en cero o negativos.
- Con menos de dos lecturas se indica que faltan datos.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| expo-notifications | Avisos locales |
| expo-file-system | Leer y escribir archivos |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **vehiculos**: tabla con placa, modelo, anio, km actual.
- **lecturas**: tabla con vehiculo id, km, fecha.
- **servicios**: tabla con vehiculo id, tipo, km, fecha, costo, proximo km, proxima fecha.
- **documentos**: tabla con vehiculo id, tipo, vencimiento.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | No se acepta una lectura menor a la anterior. |
| RP-02 | Registrar el servicio reinicia el contador. |
| RP-03 | Renovar cancela el aviso anterior. |
| RP-04 | No se aceptan montos en cero o negativos. |
| RP-05 | Con menos de dos lecturas se indica que faltan datos. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Carga rápida e historial | lecturas(vehiculo_id, km, fecha, foto_uri) |
| HU-02 | RP-02 | Panel de mantenimiento | planes(vehiculo_id, tarea, cada_km, ultimo_km) |
| HU-03 | RP-03 | Documentos por vehículo | documentos(vehiculo_id, tipo, vence) |
| HU-04 | RP-04 | Gastos con filtros | gastos(vehiculo_id, categoria, monto, fecha) |
| HU-05 | RP-05 | Comparación de flota y CSV | consulta de gastos y lecturas |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
