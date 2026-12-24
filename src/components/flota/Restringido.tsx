import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import type { Accion } from '../../lib/roles';
import { usePermiso } from '../../lib/sesion';
import { volver } from '../../lib/navegacion';
import { Aviso, EncabezadoApp, Pantalla } from '../ui';

/** Solo entra quien tiene el permiso. Muestra un aviso en lugar de la pantalla si falta el permiso. */
export function Restringido({ accion, titulo, children }: { accion: Accion; titulo: string; children: ReactNode }) {
  const router = useRouter();
  const permitido = usePermiso(accion);
  if (permitido) return <>{children}</>;
  return (
    <Pantalla encabezado={<EncabezadoApp titulo={titulo} onAtras={() => volver(router)} />}>
      <Aviso
        icono="lock-closed-outline"
        titulo="Esta sección no es para tu rol"
        mensaje="Si crees que deberías verla, pide acceso al encargado de la flota."
        accion="Volver al inicio"
        iconoAccion="home-outline"
        onAccion={() => router.replace('/')}
      />
    </Pantalla>
  );
}
