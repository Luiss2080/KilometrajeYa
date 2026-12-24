# Estado del código

## Ya funciona
- Login con roles (encargado, mecánico y conductor), registro de flota, recuperación con código y bienvenida de 3 pasos.
- Vehículos: lista con búsqueda y filtros, ficha, alta, edición y borrado con sus datos relacionados.
- HU-01: carga rápida del kilometraje con foto del tablero, historial, corrección y borrado (RP-01).
- HU-02: plan de mantenimiento por km y/o meses, alertas próximo/vencido y notificaciones locales; registrar el servicio reinicia el contador (RP-02).
- HU-03: documentos con vencimiento, aviso antes de vencer, renovación con historial (RP-03).
- HU-04: gastos con categoría, monto, comprobante, filtros, total y CSV (RP-04).
- HU-05: costo por km por vehículo y de la flota, con PDF y CSV (RP-05).
- Estadísticas con gráficos, historial con comprobantes, favoritos, avisos, ayuda, reclamos, respaldo, tema oscuro.

Verificado en la versión web (celular y tablet). Falta probarlo en un teléfono real y generar el APK.

## Siguiente (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Registro de odómetro
- [x] Alertas de mantenimiento
- [x] Vencimiento de documentos
- [x] Gastos por vehículo
- [x] Costo por kilómetro

## Cómo empezar
```bash
npm install
npx expo start
```
