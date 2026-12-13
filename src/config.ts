import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "vehículo",
  resumen: {"etiqueta":"Costo de mantenimiento","dinero":true,"sql":"SELECT COALESCE(SUM(costo),0) AS v FROM servicios WHERE vehiculo_id = ?"},
  campos: [{"etiqueta":"Placa","tipo":"texto"},{"etiqueta":"Modelo","tipo":"texto?"},{"etiqueta":"Kilometraje actual","tipo":"numero"}],
  insertar: [{"sql":"INSERT INTO vehiculos (placa, modelo, km_actual) VALUES (?, ?, ?)","args":[0,1,2]}],
  listar: "SELECT id, placa || ' ' || COALESCE(modelo,'') AS titulo, km_actual || ' km' AS detalle FROM vehiculos ORDER BY id DESC",
  secciones: [{"titulo":"Servicios","campos":[{"etiqueta":"Tipo de servicio","tipo":"texto"},{"etiqueta":"Costo (Bs)","tipo":"numero"},{"etiqueta":"Próximo a los km","tipo":"positivo?"},{"etiqueta":"Próxima fecha (AAAA-MM-DD)","tipo":"fecha?"}],"insertar":{"sql":"INSERT INTO servicios (vehiculo_id, tipo, fecha, costo, proximo_km, proxima_fecha) VALUES (?, ?, ?, ?, ?, ?)","args":["id",0,"hoy",1,2,3]},"listar":"SELECT id, tipo AS titulo, fecha || ' · Bs ' || costo || COALESCE(' · próximo ' || proxima_fecha,'') || COALESCE(' · a los ' || proximo_km || ' km','') AS detalle FROM servicios WHERE vehiculo_id = ? ORDER BY id DESC"}],
};
