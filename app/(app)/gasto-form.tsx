import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { CampoFecha, Restringido, SelectorComprobante, SelectorImagen, SelectorVehiculo } from '../../src/components/flota';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, FilaCampos, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { guardarGasto, obtenerGasto } from '../../src/db/gastos';
import { useVehiculos } from '../../src/hooks/useVehiculos';
import { CATEGORIAS, type CategoriaGasto } from '../../src/lib/catalogo';
import { leerMonto } from '../../src/lib/costos';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { categoriasPermitidas } from '../../src/lib/roles';
import { useSesion } from '../../src/lib/sesion';
import { leerKm, leerNumero, validarGasto, type Errores, type FormGasto } from '../../src/lib/validacion';
import { categorias as imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** HU-04: registrar combustible, reparación u otro gasto del vehículo, con categoría, monto y comprobante. */
export default function FormGasto() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const p = useLocalSearchParams<{ vehiculo?: string; id?: string; categoria?: string }>();
  const { datos: vehiculos } = useVehiculos();
  const [f, setF] = useState<FormGasto>({ vehiculoId: p.vehiculo ?? '', categoria: p.categoria ?? '', monto: '', fecha: hoyISO(), km: '', litros: '', nota: '' });
  const [comprobante, setComprobante] = useState<string | null>(null);
  const [errores, setErrores] = useState<Errores<FormGasto>>({});
  const [guardando, setGuardando] = useState(false);
  const permitidas = sesion ? categoriasPermitidas(sesion.rol) : null;
  const opciones = CATEGORIAS.filter((c) => !permitidas || permitidas.includes(c.valor));

  useEffect(() => {
    if (!p.id) return;
    obtenerGasto(db, Number(p.id)).then((g) => {
      if (!g) return;
      setF({ vehiculoId: String(g.vehiculo_id), categoria: g.categoria, monto: String(g.monto), fecha: g.fecha, km: g.km != null ? String(g.km) : '', litros: g.litros != null ? String(g.litros) : '', nota: g.nota ?? '' });
      setComprobante(g.comprobante);
    });
  }, [db, p.id]);
  useEffect(() => {
    if (!f.vehiculoId && vehiculos?.length === 1) setF((x) => ({ ...x, vehiculoId: String(vehiculos[0].id) }));
  }, [vehiculos, f.vehiculoId]);

  const cambiar = (campo: keyof FormGasto) => (valor: string) => {
    setF((x) => ({ ...x, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };
  const vehiculo = vehiculos?.find((v) => v.id === Number(f.vehiculoId));

  async function guardar() {
    const e = validarGasto(f, hoyISO());
    setErrores(e);
    if (Object.keys(e).length) return;
    const monto = leerMonto(f.monto);
    if (!monto.ok) return;
    setGuardando(true);
    try {
      const datos = { vehiculo_id: Number(f.vehiculoId), categoria: f.categoria, monto: monto.monto, fecha: f.fecha, km: leerKm(f.km), litros: f.categoria === 'combustible' ? leerNumero(f.litros) : null, nota: f.nota.trim() || null, comprobante };
      await guardarGasto(db, datos, sesion?.nombre ?? '', p.id ? Number(p.id) : undefined);
      dialogos.toast('Guardado correctamente.');
      volver(router);
    } catch (err) {
      console.error(err);
      await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Restringido accion="registrarGasto" titulo="Gasto">
      <Pantalla
        encabezado={<EncabezadoApp titulo={p.id ? 'Editar gasto' : 'Registrar gasto'} subtitulo={vehiculo ? vehiculo.placa : 'Combustible, reparaciones, lavado y más'} onAtras={() => volver(router)} />}
        pie={<BotonDegradado texto="Guardar gasto" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
      >
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            {vehiculos && vehiculos.length > 1 ? <SelectorVehiculo vehiculos={vehiculos} valor={f.vehiculoId} onCambiar={cambiar('vehiculoId')} error={errores.vehiculoId} /> : null}
            <SelectorImagen etiqueta="Categoría" opciones={opciones.map((c) => ({ valor: c.valor, texto: c.texto, imagen: imagenes[c.valor] }))} valor={f.categoria as CategoriaGasto} onCambiar={cambiar('categoria')} error={errores.categoria} tamano={86} />
            <FilaCampos>
              <Campo etiqueta="Monto (Bs)" icono="cash-outline" value={f.monto} onChangeText={cambiar('monto')} keyboardType="decimal-pad" placeholder="150" error={errores.monto} style={{ fontSize: 20, fontWeight: '800' }} />
              <CampoFecha etiqueta="Fecha" valor={f.fecha} onCambiar={cambiar('fecha')} maximo={hoyISO()} error={errores.fecha} />
            </FilaCampos>
            {f.categoria === 'combustible' ? (
              <FilaCampos>
                <Campo etiqueta="Litros" icono="water-outline" value={f.litros} onChangeText={cambiar('litros')} keyboardType="decimal-pad" placeholder="Opcional" error={errores.litros} />
                <Campo etiqueta="Km al cargar" icono="speedometer-outline" value={f.km} onChangeText={cambiar('km')} keyboardType="number-pad" placeholder={vehiculo ? String(vehiculo.km_actual) : 'Opcional'} error={errores.km} />
              </FilaCampos>
            ) : null}
            <Campo etiqueta="Nota" icono="chatbox-ellipses-outline" value={f.nota} onChangeText={cambiar('nota')} placeholder="Opcional: qué se compró o se arregló" error={errores.nota} maxLength={200} />
            <SelectorComprobante valor={comprobante} onCambiar={setComprobante} />
          </Hoja>
        </Aparece>
      </Pantalla>
    </Restringido>
  );
}
