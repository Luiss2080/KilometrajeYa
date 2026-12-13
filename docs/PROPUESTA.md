# KilometrajeYa: propuesta comercial

**Propuesta de valor:** Panel de flota con vencimientos y costo por kilómetro.

**Cliente objetivo:** Empresas de reparto y transporte.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Registro de odómetro
- [ ] No se acepta una lectura menor a la anterior.

### P-02 Alertas de mantenimiento
- [ ] Se avisa antes de llegar al kilometraje del servicio.

### P-03 Vencimiento de documentos
- [ ] Veo seguro e inspección por vencer.

### P-04 Gastos por vehículo
- [ ] Cada gasto tiene categoría, fecha y monto.

### P-05 Costo por kilómetro
- [ ] El costo es gasto del período entre kilómetros recorridos.

## Servidor
Ninguna función planificada requiere servidor.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que empresas de reparto y transporte tengan este problema y paguen por resolverlo.
