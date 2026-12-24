import { Tabs, useRouter } from 'expo-router';

import { BarraInferior, useReducirMovimiento, type Pestana } from '../../../src/components/ui';
import { useSesion } from '../../../src/lib/sesion';

const FLOTA: Record<string, Pestana> = {
  index: { icono: 'home-outline', iconoActivo: 'home', titulo: 'Inicio' },
  vehiculos: { icono: 'car-outline', iconoActivo: 'car', titulo: 'Vehículos' },
  accion: { icono: 'speedometer', iconoActivo: 'speedometer', titulo: 'Cargar km' },
  alertas: { icono: 'notifications-outline', iconoActivo: 'notifications', titulo: 'Alertas' },
  ajustes: { icono: 'settings-outline', iconoActivo: 'settings', titulo: 'Ajustes' },
};

const CONDUCTOR: Record<string, Pestana> = {
  ...FLOTA,
  vehiculos: { icono: 'car-outline', iconoActivo: 'car', titulo: 'Mi vehículo' },
};

export default function TabsLayout() {
  const router = useRouter();
  const sesion = useSesion();
  const reducir = useReducirMovimiento();
  return (
    <Tabs
      // Transición entre pestañas: las pantallas se deslizan apenas al cambiar (sin movimiento si se pidió reducirlo).
      screenOptions={{ headerShown: false, animation: reducir ? 'none' : 'shift' }}
      tabBar={(props) => <BarraInferior {...props} pestanas={sesion?.rol === 'conductor' ? CONDUCTOR : FLOTA} central="accion" onCentral={() => router.push('/lectura')} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="vehiculos" />
      <Tabs.Screen name="accion" />
      <Tabs.Screen name="alertas" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
