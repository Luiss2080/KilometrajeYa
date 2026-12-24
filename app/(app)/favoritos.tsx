import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { AccionesFila, Aparece, Aviso, Deslizable, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Rejilla, useDialogos } from '../../src/components/ui';
import { FilaVehiculo } from '../../src/components/flota';
import { alternarFavorito, idsFavoritos } from '../../src/db/favoritos';
import { resumenFlota } from '../../src/db/resumen';
import { listarVehiculos } from '../../src/db/vehiculos';
import { useDatos } from '../../src/hooks/useDatos';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { filtroVehiculo, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

export default function Favoritos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const filtro = filtroVehiculo(sesion);
  const cuenta = sesion?.cuentaId ?? 0;
  const { datos, error, recargar } = useDatos(async () => {
    const [lista, ids, resumen] = await Promise.all([listarVehiculos(db, filtro), idsFavoritos(db, cuenta), resumenFlota(db, hoyISO(), filtro)]);
    return { lista: lista.filter((v) => ids.has(v.id)), estados: resumen.porVehiculo };
  }, [db, filtro, cuenta]);

  async function quitar(id: number, nombre: string) {
    await alternarFavorito(db, cuenta, id);
    recargar();
    dialogos.toast(`${nombre} salió de favoritos`, {
      accion: 'Deshacer',
      onAccion: async () => {
        await alternarFavorito(db, cuenta, id);
        recargar();
      },
    });
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Favoritos"
          subtitulo={datos ? `${datos.lista.length} ${datos.lista.length === 1 ? 'vehículo marcado' : 'vehículos marcados'} con estrella` : 'Cargando…'}
          onAtras={() => volver(router)}
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.lista.length === 0 ? (
        <Aparece>
          <Aviso
            imagen={vacios.favoritos}
            titulo="Sin favoritos"
            mensaje="Mantén apretado un vehículo en la lista, o usa el menú de su ficha, para tenerlo siempre a mano aquí y en el inicio."
            accion="Ver vehículos"
            iconoAccion="car-outline"
            onAccion={() => router.push('/vehiculos')}
          />
        </Aparece>
      ) : (
        <Rejilla maximo={2} separacion={espacios.m}>
          {datos.lista.map((m, i) => (
            <Aparece key={m.id} indice={i}>
              <Hoja relleno={espacios.s}>
                <Deslizable derecha={{ icono: 'star-outline', texto: 'Quitar', color: colores.acento, onPress: () => quitar(m.id, m.placa) }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: espacios.s }}>
                    <View style={{ flex: 1 }}>
                      <FilaVehiculo v={m} {...datos.estados.get(m.id)} favorito onPress={() => router.push({ pathname: '/vehiculo/[id]', params: { id: m.id } })} />
                    </View>
                    <AccionesFila acciones={[{ icono: 'star', texto: `Quitar ${m.placa} de favoritos`, color: colores.acento, onPress: () => quitar(m.id, m.placa) }]} />
                  </View>
                </Deslizable>
              </Hoja>
            </Aparece>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}
