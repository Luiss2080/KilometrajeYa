#!/usr/bin/env bash
# Crea los issues del plan de KilometrajeYa. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Registro de odómetro" --body "Fase 2: Núcleo de la propuesta. Criterio: No se acepta una lectura menor a la anterior. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Alertas de mantenimiento" --body "Fase 2: Núcleo de la propuesta. Criterio: Se avisa antes de llegar al kilometraje del servicio. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Vencimiento de documentos" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo seguro e inspección por vencer. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Gastos por vehículo" --body "Fase 3: Diferenciador. Criterio: Cada gasto tiene categoría, fecha y monto. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Costo por kilómetro" --body "Fase 3: Diferenciador. Criterio: El costo es gasto del período entre kilómetros recorridos. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
