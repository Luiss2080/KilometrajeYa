/** Preguntas frecuentes de la pantalla Ayuda, según quién las lee. */
export type Pregunta = { pregunta: string; respuesta: string; para: 'todos' | 'flota' | 'conductor' };

export const PREGUNTAS: Pregunta[] = [
  { para: 'todos', pregunta: '¿Necesito internet para usar KilometrajeYa?', respuesta: 'No. Todo se guarda en este teléfono. Solo necesitas conexión para compartir un reporte o mandar un aviso por WhatsApp.' },
  { para: 'todos', pregunta: '¿Por qué no me deja guardar el kilometraje?', respuesta: 'La lectura no puede ser menor que la anterior. Revisa el tablero; si la anterior estaba mal, el encargado la puede corregir desde el historial de lecturas.' },
  { para: 'todos', pregunta: '¿Cuándo un servicio pasa a «próximo» o «vencido»?', respuesta: 'Cada servicio tiene un intervalo en km, en meses o en ambos. Lo que llegue primero manda: pasa a próximo con el margen de Datos de la flota y a vencido al pasar el límite.' },
  { para: 'flota', pregunta: '¿Qué pasa cuando registro un servicio?', respuesta: 'Se reinicia el contador de ese servicio: el próximo se cuenta desde el km y la fecha del servicio. Si cargas uno viejo, el contador sigue desde el más reciente.' },
  { para: 'flota', pregunta: '¿Cómo cambio cada cuántos km toca el aceite?', respuesta: 'Abre el vehículo y toca Intervalos en la sección Mantenimiento. Ahí cambias los km y los meses de cada servicio, o lo pausas.' },
  { para: 'flota', pregunta: '¿Qué pasa al renovar el seguro?', respuesta: 'El documento anterior queda en el historial y el aviso pasa a la nueva fecha de vencimiento: el aviso viejo se cancela solo.' },
  { para: 'flota', pregunta: '¿Cómo se calcula el costo por kilómetro?', respuesta: 'Suma los gastos, servicios y documentos del período y los divide por los km recorridos según las lecturas. Con menos de dos lecturas la app te dice que faltan datos.' },
  { para: 'flota', pregunta: '¿Cómo guardo una copia de los datos?', respuesta: 'En Ajustes, Respaldo y restauración: exporta un archivo y guárdalo fuera del teléfono. Con ese archivo recuperas toda la flota.' },
  { para: 'conductor', pregunta: '¿Qué puedo hacer como conductor?', respuesta: 'Cargar el kilometraje y los gastos de combustible, peaje y lavado de tu vehículo, y ver sus alertas y documentos. El encargado gestiona los servicios y los intervalos.' },
  { para: 'conductor', pregunta: 'Veo un dato equivocado de mi vehículo', respuesta: 'Escríbenos desde Reclamos y sugerencias en esta misma pantalla, o avísale al encargado de la flota.' },
  { para: 'todos', pregunta: '¿Puedo marcar vehículos favoritos?', respuesta: 'Sí. Mantén apretado un vehículo en la lista o usa el menú de su ficha. Los favoritos aparecen primero en el inicio y en su propia lista.' },
  { para: 'todos', pregunta: '¿Cómo uso el tema oscuro o agrando el texto?', respuesta: 'En Ajustes, Preferencias. Ahí también puedes reducir las animaciones y apagar los avisos dentro de la app.' },
];

export function preguntasPara(rol: string): Pregunta[] {
  const conductor = rol === 'conductor';
  return PREGUNTAS.filter((p) => p.para === 'todos' || (conductor ? p.para === 'conductor' : p.para === 'flota'));
}
