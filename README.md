<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de KilometrajeYa" />
  <h1>KilometrajeYa</h1>
  <p><b>Panel de flota con vencimientos y costo por kilómetro.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-0.88-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/tests-46%20pasan-339933?style=for-the-badge&logo=jest" alt="46 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/KilometrajeYa" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**KilometrajeYa** es una app móvil (Expo / React Native, Android e iOS) para flotas pequeñas: cada vehículo lleva su kilometraje, un plan de mantenimiento por kilómetros o por fecha, documentos con vencimiento, gastos con comprobante y el costo por kilómetro. Todo funciona **sin conexión**: los datos quedan en el teléfono (SQLite). Incluye roles (encargado, mecánico, conductor), reportes en PDF y CSV, respaldo, estadísticas, reclamos, avisos locales y tema oscuro.

**Para:** empresas de reparto y transporte · **Estado:** en desarrollo. Verificado en la versión web de Expo; **todavía no se probó en un teléfono real** ni se publicó el APK.

## 🎬 Vista rápida

<p align="center">
  <a href="docs/screenshots/app/cel_inicio.png"><img src="docs/screenshots/app/cel_inicio.png" width="300" alt="Inicio de KilometrajeYa con 10 cosas que piden atención, accesos rápidos a km, servicio, gasto y costo por km, y la barra de navegación" /></a>
</p>

<sub>Capturas reales de la app ejecutada en su versión web (Chromium headless, 390×844 a doble densidad) con los datos de la semilla de desarrollo.</sub>

**Funcionalidades**

<table>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/app/cel_alertas.png"><img src="docs/screenshots/app/cel_alertas.png" width="300" alt="Alertas de mantenimiento con 4 vencidas y 6 próximas, filtros y barras de avance por servicio" /></a><br /><sub><b>Alertas por km o fecha</b></sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/app/cel_vehiculos.png"><img src="docs/screenshots/app/cel_vehiculos.png" width="300" alt="Flota de 6 vehículos con búsqueda, filtros por estado y tipo, y etiqueta de pendientes" /></a><br /><sub><b>Flota y búsqueda</b></sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/app/cel_costo-km.png"><img src="docs/screenshots/app/cel_costo-km.png" width="300" alt="Costo por kilómetro de la flota en Bs con gráfico de comparación por vehículo" /></a><br /><sub><b>Costo por kilómetro</b></sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/app/cel_documentos.png"><img src="docs/screenshots/app/cel_documentos.png" width="300" alt="Documentos con vencimiento: revisión técnica, seguro y permiso, con estado Vencido, Próximo o Al día" /></a><br /><sub><b>Vencimiento de documentos</b></sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/app/cel_gastos.png"><img src="docs/screenshots/app/cel_gastos.png" width="300" alt="Gastos del historial con total en Bs, filtros por período, categoría y vehículo" /></a><br /><sub><b>Gastos por vehículo</b></sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/app/cel_estadisticas.png"><img src="docs/screenshots/app/cel_estadisticas.png" width="300" alt="Estadísticas de seis meses: gasto, kilómetros, costo por km y pendientes, con gráfico por mes" /></a><br /><sub><b>Estadísticas con gráficos</b></sub></td>
  </tr>
</table>

**Más pantallas**

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/app/cel_vehiculo-1.png"><img src="docs/screenshots/app/cel_vehiculo-1.png" width="260" alt="Ficha del camión 2876GTR con kilometraje, accesos rápidos y plan de mantenimiento" /></a><br /><sub><b>Ficha del vehículo</b></sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/app/cel_historial.png"><img src="docs/screenshots/app/cel_historial.png" width="260" alt="Historial de 400 registros con buscador y filtros por tipo y vehículo" /></a><br /><sub><b>Historial con costos</b></sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/app/cel_ajustes.png"><img src="docs/screenshots/app/cel_ajustes.png" width="260" alt="Ajustes con cuenta, preferencias, equipo y datos de la flota" /></a><br /><sub><b>Ajustes y equipo</b></sub></td>
  </tr>
</table>

Flujo principal:

```text
Bienvenida → Login (roles) → Inicio con lo urgente → Cargar km / servicio / gasto
   → Vehículo (plan, alertas, documentos) → Costo por km, estadísticas, historial y reportes
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Cuentas y roles | Login con Encargado, Mecánico y Conductor (el conductor solo ve su vehículo), registro de flota, recuperación con código y bienvenida de 3 pasos. |
| Flota | Lista con búsqueda y filtros (estado, tipo, favoritos), ficha, alta, edición y borrado con sus datos relacionados. |
| Odómetro (HU-01) | Carga rápida del kilometraje con foto del tablero; rechaza lecturas menores que la anterior; historial, corrección y borrado. |
| Mantenimiento (HU-02) | Plan por km y/o meses: lo que llegue primero dispara la alerta (próximo o vencido). Registrar el servicio reinicia el contador. |
| Documentos (HU-03) | Seguro, revisión técnica y permisos con vencimiento, aviso anticipado y renovación con historial. |
| Gastos (HU-04) | Categorías, monto en Bs, comprobante, filtros por período, categoría y vehículo, total y exportación CSV. |
| Costo por km (HU-05) | Por vehículo y de la flota, con comparación gráfica, PDF y CSV. |
| Más | Estadísticas con gráficos, historial con comprobantes, favoritos, avisos locales, ayuda, reclamos, respaldo y restauración, planes, tema claro u oscuro. |

### 📝 Cuentas de desarrollo

En desarrollo (`__DEV__`), o en una exportación web hecha con `EXPO_PUBLIC_DEMO=1`, el login muestra un **acceso rápido por rol** con una flota demo («Repartos Oriente», 6 vehículos y unos 6 meses de datos). Las cuentas están documentadas en [docs/CREDENCIALES.md](docs/CREDENCIALES.md). No existen en una compilación de producción.

### Reglas que aplica la app

- El costo por kilómetro divide el gasto del período entre los kilómetros recorridos.
- Una lectura de kilometraje nunca puede ser menor que la anterior del mismo vehículo.
- Los datos se guardan solo en el dispositivo: no hay cuentas en la nube, servidor ni sincronización.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
KilometrajeYa/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior (CI usa 24, que incluye `node:sqlite`) |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/KilometrajeYa.git
   cd KilometrajeYa
   npm install
   ```
2. Levanta la app.
   ```bash
   npx expo start        # QR para Expo Go o emulador
   npm run web           # versión web en el puerto 8096
   ```
3. En el login, usa el **acceso rápido** (solo desarrollo) para entrar como Encargado, Mecánico, Conductor o con una flota vacía.

`npm run build:apk` genera un APK de prueba con EAS (local); aún no se comprobó en un teléfono.

## 🧪 Pruebas

```bash
npm test            # Jest (jest-expo): 10 suites, 46 pruebas, todas pasan
npm run typecheck   # tsc --noEmit: sin errores
npm run lint        # expo lint
```

El CI (`.github/workflows/ci.yml`) ejecuta `tsc --noEmit` y `npm test` con Node 24. **Aviso honesto:** `npm run lint` hoy reporta 10 errores y 3 advertencias (reglas de `react-hooks`, p. ej. `set-state-in-effect`); están pendientes de corregir.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local (la sesión usa `expo-secure-store` en el teléfono). No hay servidor ni sincronización.
- La app no pide contraseña: quien tenga el teléfono desbloqueado puede ver los registros.
- No hay copia de seguridad: si se borra la app o se pierde el teléfono, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real y APK publicado: hasta ahora se ejecutó en la versión web.
- Sincronización, cuentas en la nube y copia de seguridad automática (el respaldo es manual).
- Lint limpio (ver [Pruebas](#-pruebas)).
- Defectos vistos en la web: el gráfico de costo por km muestra decimales con punto (`1.12`) en vez de coma, y algunos títulos largos se cortan con «…».

### 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (7 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 🤝 Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Panel de flota con vencimientos y costo por kilómetro</sub>
</div>
