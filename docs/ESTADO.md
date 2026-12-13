# Estado del código

## Ya funciona
- Listado y alta de vehículo: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con servicios y "costo de mantenimiento": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Formularios y consultas de esta app: `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Registro de odómetro
- [ ] Alertas de mantenimiento
- [ ] Vencimiento de documentos
- [ ] Gastos por vehículo
- [ ] Costo por kilómetro

## Cómo empezar
```bash
npm install
npx expo start
```
