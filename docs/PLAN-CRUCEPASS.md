# Plan: KilometrajeYa con la fórmula visual de CrucePass

KilometrajeYa usa el mismo sistema de diseño que CrucePass (y que VetCarnet, de donde se tomó la base técnica),
con su propio color de marca: **esmeralda `#10B981`**.

## Qué se toma de CrucePass
- Cabecera con imagen y degradado, curva inferior de 28 px y hojas blancas que se solapan sobre ella.
- Barra inferior propia con botón central elevado (aquí: «Cargar km»).
- Accesos rápidos en tarjetas con ícono de marca y curva de acento ámbar en la esquina.
- Hojas inferiores (opciones, confirmaciones y avisos propios), toasts con «Deshacer», esqueletos de carga.
- Login con ilustración, «Acceso rápido de prueba» (solo en desarrollo) y pie con «Síguenos en redes» con íconos reales;
  si la URL de una red está vacía se abre el aviso propio «Muy pronto».
- Preferencias: tema Claro / Oscuro / Sistema, tamaño del texto, reducir movimiento, avisos dentro de la app.
- Respaldo en archivo con expo-document-picker, límite de intentos de login, bienvenida de 3 pasos.
- Responsive: celular 412×915 y tablet 820×1180 (rejillas de 2 columnas, campos lado a lado).

## Variaciones propias de esta app
- Paleta esmeralda (profundo `#064E3B`, oscuro `#047857`, secundario `#059669`, primario `#10B981`) con acento ámbar.
- Estado de alerta por servicio: «al día», «próximo» y «vencido», con barra de avance del intervalo usado.
- Selector de vehículo por placa en chips y miniaturas ilustradas por tipo de vehículo, servicio, documento y gasto.
- Botón central de la barra = carga rápida de kilometraje (HU-01).
- Roles: encargado (titular), mecánico y conductor (ligado a un vehículo).

## Pantallas
Inicio · Vehículos · Cargar km · Alertas · Ajustes · Ficha del vehículo · Alta/edición de vehículo · Plan de mantenimiento ·
Registrar servicio · Documentos y renovación · Gastos y registro de gasto · Costo por km · Estadísticas · Historial ·
Favoritos · Notificaciones · Datos de la flota · Equipo · Respaldo · Perfil · Preferencias · Cambiar contraseña · Ayuda ·
Reclamos · Acerca de · Login · Registro · Recuperar · Bienvenida.
