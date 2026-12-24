import { Redirect, Stack } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { migrarBaseDeDatos } from '../../src/db';
import { sincronizarAvisos } from '../../src/db/avisos';
import { obtenerCuenta, sesionDe } from '../../src/db/cuentas';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { hoyISO } from '../../src/lib/fechas';
import { abrirSesion, cuentaRecordada, useSesion } from '../../src/lib/sesion';
import { useTema } from '../../src/ui/tema';
import { colores } from '../../src/ui/tokens';

/** Al entrar: actualiza la bandeja de avisos y reprograma las notificaciones locales de mantenimiento y documentos. */
function Avisos() {
  const db = useSQLiteContext();
  useEffect(() => {
    sincronizarAvisos(db, hoyISO())
      .then(() => reprogramarAvisos(db))
      .catch(() => undefined);
  }, [db]);
  return null;
}

/**
 * Zona con sesión: abre la base de la flota de la cuenta.
 * Sin sesión (o al cerrarla) vuelve al inicio de sesión.
 */
export default function AppLayout() {
  const { c } = useTema();
  const sesion = useSesion();
  const [revisando, setRevisando] = useState(sesion === null);

  useEffect(() => {
    if (sesion) return;
    (async () => {
      const id = await cuentaRecordada();
      const cuenta = id ? await obtenerCuenta(id) : null;
      if (cuenta) abrirSesion(await sesionDe(cuenta));
    })()
      .catch(() => undefined)
      .finally(() => setRevisando(false));
    // Solo al montar: si después se cierra la sesión, se redirige al login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sesion) {
    if (revisando) {
      return (
        <View className="flex-1 bg-profundo items-center justify-center">
          <ActivityIndicator color={colores.blanco} size="large" />
        </View>
      );
    }
    return <Redirect href="/login" />;
  }

  return (
    <SQLiteProvider key={sesion.base} databaseName={sesion.base} onInit={migrarBaseDeDatos}>
      <Avisos />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo } }} />
    </SQLiteProvider>
  );
}
