# Plan de pruebas — KilometrajeYa

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Registro de odómetro

**Pruebas unitarias sugeridas**
- Caso correcto: queda con fecha y actualiza el vehículo.
- Caso borde: No se acepta una lectura menor a la anterior.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, cargo una lectura | Queda con fecha y actualiza el vehículo |
| CP-01b | Forzar el caso borde | No se acepta una lectura menor a la anterior |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Alertas de mantenimiento

**Pruebas unitarias sugeridas**
- Caso correcto: aparece como próximo o vencido.
- Caso borde: Registrar el servicio reinicia el contador.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, un vehículo se acerca al kilometraje | Aparece como próximo o vencido |
| CP-02b | Forzar el caso borde | Registrar el servicio reinicia el contador |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Vencimiento de documentos

**Pruebas unitarias sugeridas**
- Caso correcto: recibo aviso antes del vencimiento.
- Caso borde: Renovar cancela el aviso anterior.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, cargo seguro e inspección | Recibo aviso antes del vencimiento |
| CP-03b | Forzar el caso borde | Renovar cancela el aviso anterior |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Gastos por vehículo

**Pruebas unitarias sugeridas**
- Caso correcto: queda con categoría y monto.
- Caso borde: No se aceptan montos en cero o negativos.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, registro combustible o reparación | Queda con categoría y monto |
| CP-04b | Forzar el caso borde | No se aceptan montos en cero o negativos |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Costo por kilómetro

**Pruebas unitarias sugeridas**
- Caso correcto: veo gasto dividido entre km recorridos.
- Caso borde: Con menos de dos lecturas se indica que faltan datos.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, elijo un período | Veo gasto dividido entre km recorridos |
| CP-05b | Forzar el caso borde | Con menos de dos lecturas se indica que faltan datos |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [x] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [x] Respaldo y restauración probados.
- [x] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
