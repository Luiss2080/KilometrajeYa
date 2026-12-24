# Cuentas de prueba

Se crean solas en la base local cuando la app corre en modo desarrollo (`__DEV__`), y aparecen como botones en
«Acceso rápido de prueba» del login. No existen en una compilación de producción.

| Rol | Usuario | Contraseña | Qué ve |
|---|---|---|---|
| Encargado (titular) | `encargado` | `flota123` | Flota «Repartos Oriente» con 6 vehículos, 6 meses de lecturas, servicios, documentos y gastos. Código de recuperación: `RODR-2026` |
| Mecánico | `mecanico` | `taller123` | La misma flota: registra lecturas, servicios y gastos; no ve costos ni gestiona el equipo |
| Conductor | `conductor` | `chofer123` | Solo su vehículo (el primero de la flota): carga el kilometraje y gastos de combustible, peaje, lavado, parqueo y otros |
| Flota nueva | `nueva` | `nueva123` | Base vacía para probar el primer uso. Código de recuperación: `PAOL-2026` |

Las contraseñas se guardan con SHA-256 y sal (expo-crypto). Tras 5 intentos fallidos el usuario queda bloqueado unos minutos.

Web de desarrollo: `npm run web` (puerto 8096).
