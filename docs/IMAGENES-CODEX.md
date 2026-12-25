# Imágenes para generar con Codex — KilometrajeYa

> **Estado (25/12/2026): definitivas, dibujadas.** Codex no tuvo disponible su herramienta de imágenes, así que las
> 48 imágenes de `assets/images/` se dibujaron como ilustraciones vectoriales SVG planas con volumen (degradados,
> sombras y brillos) en la paleta esmeralda con acento naranja, sin texto, sin placas con caracteres ni emblemas, con
> transparencia real donde corresponde, y se convirtieron a PNG en la misma ruta y medida. El favicon sale del ícono.
> Ninguna es de Codex; si más adelante se quiere la versión 3D semirrealista, regenerarlas con los prompts de este
> archivo y reemplazar los PNG sin tocar el código.

> Objetivo: que KilometrajeYa tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login
> con escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva,
> ilustraciones de bienvenida y de estados vacíos uniformes, y un catálogo propio (tipos de vehículo, servicios de
> mantenimiento, documentos y categorías de gasto).

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes**.
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/<nombre>.png` (una subcarpeta por tipo). Cada PNG pesa
   menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).
5. Las pantallas nunca usan `require` sueltos: todo pasa por el catálogo `src/ui/imagenes.ts`.

## Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en vehículos, placas, llantas,
bidones de aceite, surtidores, carteles ni ropa: las placas van lisas, sin caracteres, y los vehículos son genéricos,
sin emblemas de fabricantes), sin rostros realistas identificables, sin marcas de agua. El verde #1E9B47 de CrucePass no
es el color dominante: el verde de esta app es esmeralda (#10B981 / #047857). Alta definición, bordes limpios.
```

## La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en KilometrajeYa |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/app-icon.png`: velocímetro-odómetro 3D con una llave inglesa, arco naranja |
| `cabecera_login.png` | 841×535 | `cabeceras/cabecera-login.png`: taller de flota con furgoneta y camioneta a la derecha |
| `pie_login.png` (ola petróleo con skyline) | 841×255 | `cabeceras/pie-login.png`: ola esmeralda profunda con silueta de carretera y vehículos |
| `cabecera_estudiante.png` | 841×375 | `cabeceras/cabecera-inicio.png`: patio de flota con vehículos estacionados a la derecha |
| Ilustraciones de bienvenida | — | `ilustraciones/onboarding-1..3.png` |
| Ilustraciones de vacío | — | `vacios/vacio-*.png` |
| Catálogo propio | — | `tipos/*` (5 tipos de vehículo), `servicios/*` (7), `documentos/*` (4), `categorias/*` (8) |
| Franja de documentos | — | `ilustraciones/reporte-marca.png` (encabezado del reporte PDF) |

**Diferencia con CrucePass:** las imágenes **no llevan texto**. Nombre, eslogan y saludo los pone el código, así no
hay faltas de ortografía generadas por la IA.

## Paleta (de `src/ui/tokens.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#10B981` | Esmeralda de marca: franjas de los vehículos, brillos, inicio del degradado |
| `secundario` | `#059669` | Esmeralda medio: superficies principales |
| `oscuro` | `#047857` | Esmeralda oscuro: sombras y botones |
| `profundo` | `#064E3B` | Verde petróleo profundo: olas oscuras y fondos |
| `claro` | `#D1FAE5` | Esmeralda muy claro: fondos suaves |
| `acento` | `#F97316` | Naranja: arco del logo, conos, aguja del velocímetro, luces |
| `aviso` | `#F59E0B` | Ámbar: solo para el detalle «próximo» |
| `fondo` | `#F0FDF7` | Color al que se funden las curvas inferiores |
| `tinta` | `#0F172A` | Siluetas, llantas y líneas finas |

**Concepto visual:** la flota pequeña de una empresa de reparto en una ciudad boliviana (Santa Cruz o Cochabamba):
furgonetas y camionetas blancas genéricas con una franja esmeralda, una moto de reparto, un taller limpio y ordenado.
Los símbolos: el odómetro, la llave inglesa, la gota de aceite, la llanta, el calendario con check y el escudo del
seguro. Luz clara de mañana. Las personas, si aparecen, son pequeñas, de espaldas o de perfil.

### Estilo común de los vacíos, la bienvenida y el catálogo

```
Ilustración 3D estilo clay/render suave, colores planos con degradados sutiles, bordes redondeados, iluminación de
estudio desde arriba a la izquierda, sombra elíptica suave debajo. Fondo completamente transparente (PNG con canal
alfa), sin cuadro ni fondo blanco. Una sola escena centrada con margen amplio. Paleta: esmeralda #10B981, #059669,
#047857, verde profundo #064E3B, esmeralda claro #D1FAE5, blanco, gris grafito #334155 y toques de naranja #F97316.
```

---

## 1. Marca

### `marca/app-icon.png` — 1024×1024, opaco
Ícono del teléfono, logo del login y de la cabecera de Inicio.
```
Ícono de aplicación móvil para "KilometrajeYa", una app de mantenimiento de vehículos y alertas por kilometraje.
Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android. Cuadrado con esquinas
muy redondeadas (radio ~22%) que ocupa todo el lienzo. Dentro, centrado, un velocímetro-odómetro redondo blanco con
el arco de marcas esmeralda y una aguja naranja #F97316 (sin números), y delante, cruzada en diagonal, una llave
inglesa plateada redondeada. Una gota de aceite pequeña esmeralda claro arriba a la derecha. Fondo del cuadrado:
degradado diagonal de esmeralda #10B981 (arriba a la izquierda) a verde profundo #064E3B (abajo a la derecha), con un
brillo suave arriba. Un arco grueso naranja #F97316 con brillo recorre el borde inferior izquierdo y sube por la
derecha, como el arco del logo de CrucePass. Debe entenderse a 48 px: pocas piezas, siluetas claras.
```

### `marca/adaptive-icon.png` — 1024×1024, transparente
`app.json` → `android.adaptiveIcon.foregroundImage`, fondo `#047857`.
```
El mismo símbolo del ícono: velocímetro blanco con arco esmeralda y aguja naranja, con la llave inglesa plateada
cruzada y la gota de aceite, estilo 3D brillante. Fondo completamente transparente, sin cuadrado ni degradado. El
símbolo ocupa como máximo el 60% central del lienzo, con margen parejo.
```

### `marca/splash.png` — 1024×1536, opaco
`app.json` → `splash.image`, `resizeMode: cover`, fondo `#064E3B`.
```
Pantalla de carga vertical para "KilometrajeYa". Fondo en degradado vertical de verde profundo #064E3B (abajo) a
esmeralda #059669 y #10B981 (arriba), con curvas de carretera muy sutiles. En el centro exacto, el ícono de la app
(velocímetro blanco con aguja naranja y llave inglesa, en cuadrado redondeado esmeralda), con un halo de luz
esmeralda claro detrás. En el tercio inferior, una carretera curva tenue con líneas discontinuas blancas
semitransparentes y una línea fina naranja #F97316 de lado a lado. Minimalista y elegante.
```

### `marca/favicon.png` — 48×48
Se obtiene reduciendo `app-icon.png`.

## 2. Cabeceras

### `cabeceras/cabecera-login.png` — 1536×977, opaco
```
Ilustración de cabecera horizontal para el inicio de sesión de una app de mantenimiento de flota, render 3D
semirrealista muy pulido. Mitad derecha: la entrada de un taller mecánico moderno y ordenado con portón abierto,
dentro se ve un elevador; delante, una furgoneta de reparto blanca genérica con una franja esmeralda #10B981 en el
costado y una camioneta blanca, con placas lisas, junto a dos conos naranja #F97316 y una llanta apoyada. Cielo
despejado de mañana en degradado de esmeralda muy claro a blanco. Mitad izquierda: casi vacía, cielo claro que se
aclara a blanco (zona para el logo y el nombre: sin objetos). Parte inferior (25%): una curva diagonal amplia de
blanco #FFFFFF que sube de izquierda a derecha y tapa la base de la escena; sobre el borde, una franja fina naranja
#F97316 y otra esmeralda #10B981, con brillo, como la cinta de CrucePass.
```

### `cabeceras/pie-login.png` — 1536×466, opaco
```
Pie de pantalla horizontal: una ola ancha de verde profundo #064E3B que ocupa toda la imagen, con el borde superior
ondulado y una línea fina esmeralda #10B981 brillante sobre la cresta. Dentro de la ola, muy tenue y semitransparente
(10-15% de opacidad), la silueta de una carretera con postes de luz y pequeñas siluetas de una furgoneta, una
camioneta y una moto. Arriba del borde, el fondo es blanco #FFFFFF. Elegante y sobrio.
```

### `cabeceras/cabecera-inicio.png` — 1536×685, opaco
```
Cabecera horizontal de la pantalla de inicio: patio de una flota de reparto al amanecer, render 3D pulido. A la
derecha, tres vehículos genéricos estacionados en diagonal (furgoneta blanca con franja esmeralda, camioneta blanca y
una moto de reparto con caja trasera esmeralda), con placas lisas; detrás, un galpón de techo curvo. La izquierda
queda libre (cielo esmeralda claro) porque ahí va el saludo con texto blanco sobre un velo verde. Base con una curva
suave que se funde a #F0FDF7.
```

## 3. Bienvenida guiada (900×600, transparente)

Estilo común de la sección «Estilo común». Una escena por archivo:
- `ilustraciones/onboarding-1.png` — un velocímetro-odómetro grande en primer plano y detrás una furgoneta blanca con
  franja esmeralda; un teléfono pequeño con una marca de check esmeralda. (Registra el kilometraje.)
- `ilustraciones/onboarding-2.png` — una campana de aviso naranja con una llave inglesa y una gota de aceite, junto
  a un calendario esmeralda con un check y una llanta. (Alertas de mantenimiento y vencimientos.)
- `ilustraciones/onboarding-3.png` — un gráfico de barras esmeralda 3D con una moneda dorada lisa y una furgoneta
  pequeña al lado, y una hoja de reporte con líneas (sin texto). (Costos y costo por kilómetro.)

### `ilustraciones/reporte-marca.png` — 1200×300, transparente
```
Franja horizontal decorativa para el encabezado de un reporte: ondas suaves superpuestas en esmeralda #10B981,
#059669 y verde profundo #064E3B que entran desde la derecha, con una línea fina naranja #F97316. La mitad izquierda
transparente. Sin texto.
```

## 4. Estados vacíos (640×640, transparente)

Estilo común. Una figura principal por archivo:
- `vacios/vacio-vehiculos.png` — un garaje vacío con el portón abierto y un cono naranja.
- `vacios/vacio-lecturas.png` — un odómetro con una lupa y un lápiz.
- `vacios/vacio-servicios.png` — una caja de herramientas esmeralda cerrada con una llave inglesa encima.
- `vacios/vacio-al-dia.png` — un escudo esmeralda con un check blanco y una llanta brillante al lado.
- `vacios/vacio-documentos.png` — una carpeta esmeralda con una hoja y un escudo pequeño, sin texto.
- `vacios/vacio-gastos.png` — una billetera esmeralda con una moneda dorada lisa y una gota de combustible.
- `vacios/vacio-busqueda.png` — una lupa grande sobre una carretera curva.
- `vacios/vacio-equipo.png` — dos cascos de trabajo (uno esmeralda, uno naranja) con un llavero.
- `vacios/vacio-error.png` — un triángulo de emergencia naranja junto a una llave inglesa.
- `vacios/vacio-notificaciones.png` — una campana esmeralda dormida con una pequeña nube.
- `vacios/vacio-favoritos.png` — una estrella dorada sobre la llave de un vehículo.
- `vacios/vacio-ayuda.png` — un salvavidas esmeralda y blanco con un signo de pregunta hecho de forma (no letra).
- `vacios/vacio-reporte.png` — un gráfico de barras vacío con un odómetro pequeño.

## 5. Catálogo (512×512, transparente)

Estilo común, objeto aislado y centrado, un objeto por archivo.

**Tipos de vehículo** (`tipos/`): `auto.png` (sedán blanco genérico con franja esmeralda), `camioneta.png` (camioneta
con caja), `moto.png` (moto de reparto con caja trasera esmeralda), `camion.png` (camión liviano de carga),
`furgoneta.png` (furgoneta de reparto). Placas lisas, sin emblemas.

**Servicios de mantenimiento** (`servicios/`): `aceite.png` (bidón de aceite esmeralda sin etiqueta y una gota),
`frenos.png` (disco y pinza de freno), `llantas.png` (llanta con aro plateado), `filtro.png` (filtro de aire y de
aceite), `bateria.png` (batería con bornes rojo y negro, sin texto), `revision.png` (llave inglesa y destornillador
cruzados sobre un portapapeles), `otro.png` (caja de herramientas pequeña).

**Documentos** (`documentos/`): `seguro.png` (escudo esmeralda con un auto pequeño), `revision-tecnica.png`
(portapapeles con check y un velocímetro), `permiso.png` (tarjeta con un auto y un sello circular sin texto),
`licencia.png` (tarjeta de identificación con silueta de persona y un volante).

**Categorías de gasto** (`categorias/`): `combustible.png` (surtidor genérico con manguera, sin marca),
`reparacion.png` (llave inglesa y engranaje), `repuestos.png` (bujía y correa), `lavado.png` (balde con espuma y
esponja), `peaje.png` (barrera de peaje a rayas), `parqueo.png` (señal redonda de estacionamiento con un auto, sin
letras), `multa.png` (silbato y libreta), `otros.png` (caja de cartón con cinta esmeralda).

---

## Lista de control antes del commit

- [x] Sin texto, letras ni números en ninguna parte (tampoco en placas, bidones ni carteles).
- [x] Sin marcas ni emblemas de fabricantes.
- [x] Transparencia real donde se pide (canal alfa, sin fondo blanco ni cuadriculado).
- [x] Esquinas sin bordes negros; si quedan, se rellenan con el color de fondo.
- [x] Tamaño final exacto y menos de 500 KB.
- [x] El esmeralda es el verde dominante (no el #1E9B47 de CrucePass).

## Inventario

| Archivo | Estado |
|---|---|
| Todas las de este documento (48) | Dibujadas (SVG), definitivas |
