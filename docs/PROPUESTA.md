# Especificación de la propuesta — KilometrajeYa

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Panel de flota con vencimientos y costo por kilómetro.

**Cliente objetivo:** Empresas de reparto y transporte. **Usuario principal:** encargado de flota.

**Problema (por validar):** hoy no pueden basar todo en el uso real; ni evitar averías; ni no circular con papeles vencidos, o lo hacen a mano.

## 2. Alcance
### Incluido
- Registro de odómetro
- Alertas de mantenimiento
- Vencimiento de documentos
- Gastos por vehículo
- Costo por kilómetro

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** No se acepta una lectura menor a la anterior.
- **RP-02** Registrar el servicio reinicia el contador.
- **RP-03** Renovar cancela el aviso anterior.
- **RP-04** No se aceptan montos en cero o negativos.
- **RP-05** Con menos de dos lecturas se indica que faltan datos.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Registro de odómetro
**Como** encargado de flota **quiero** registro de odómetro **para** basar todo en el uso real.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando cargo una lectura, entonces queda con fecha y actualiza el vehículo.
- [ ] Caso borde: No se acepta una lectura menor a la anterior.

### HU-02 — Alertas de mantenimiento
**Como** encargado de flota **quiero** alertas de mantenimiento **para** evitar averías.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando un vehículo se acerca al kilometraje, entonces aparece como próximo o vencido.
- [ ] Caso borde: Registrar el servicio reinicia el contador.

### HU-03 — Vencimiento de documentos
**Como** encargado de flota **quiero** vencimiento de documentos **para** no circular con papeles vencidos.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando cargo seguro e inspección, entonces recibo aviso antes del vencimiento.
- [ ] Caso borde: Renovar cancela el aviso anterior.

### HU-04 — Gastos por vehículo
**Como** encargado de flota **quiero** gastos por vehículo **para** saber cuánto cuesta cada uno.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando registro combustible o reparación, entonces queda con categoría y monto.
- [ ] Caso borde: No se aceptan montos en cero o negativos.

### HU-05 — Costo por kilómetro
**Como** encargado de flota **quiero** costo por kilómetro **para** comparar vehículos.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando elijo un período, entonces veo gasto dividido entre km recorridos.
- [ ] Caso borde: Con menos de dos lecturas se indica que faltan datos.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Carga rápida e historial |
| HU-02 | Panel de mantenimiento |
| HU-03 | Documentos por vehículo |
| HU-04 | Gastos con filtros |
| HU-05 | Comparación de flota y CSV |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `lecturas(vehiculo_id, km, fecha, foto_uri)` |
| HU-02 | `planes(vehiculo_id, tarea, cada_km, ultimo_km)` |
| HU-03 | `documentos(vehiculo_id, tipo, vence)` |
| HU-04 | `gastos(vehiculo_id, categoria, monto, fecha)` |
| HU-05 | `consulta de gastos y lecturas` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
