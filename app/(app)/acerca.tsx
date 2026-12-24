import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Aparece, Chips, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { marca } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

type Pestana = 'acerca' | 'terminos' | 'privacidad';

const TERMINOS = [
  ['Uso', 'KilometrajeYa ayuda a llevar el kilometraje, el mantenimiento, los documentos y los gastos de cada vehículo. Quien administra la flota es responsable de los datos que carga.'],
  ['Cuentas', 'Cada flota crea su cuenta de encargado y las de sus mecánicos y conductores. Las contraseñas se guardan cifradas y nadie más que la persona las conoce.'],
  ['Mantenimiento', 'Los intervalos sugeridos son una referencia: sigue siempre el manual del fabricante y el criterio de tu mecánico.'],
  ['Respaldo', 'Los datos viven en este teléfono. Hacer respaldos periódicos es responsabilidad del encargado de la flota.'],
] as const;

const PRIVACIDAD = [
  ['Qué guardamos', 'Vehículos, lecturas del tablero, servicios, documentos, gastos, reclamos y las fotos que elijas. Nada más.'],
  ['Dónde', 'Solo en este teléfono, en una base local. KilometrajeYa no tiene servidor ni envía datos a terceros.'],
  ['Cuándo salen', 'Únicamente cuando tú compartes un reporte, un CSV o un mensaje de WhatsApp, o exportas un respaldo.'],
  ['Borrar', 'Puedes borrar cualquier vehículo desde la app; el borrado incluye sus lecturas, servicios, gastos y documentos.'],
] as const;

export default function Acerca() {
  const router = useRouter();
  const [pestana, setPestana] = useState<Pestana>('acerca');
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Acerca de KilometrajeYa" subtitulo={`Versión ${version}`} onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja>
          <Chips<Pestana>
            etiqueta="Sección"
            valor={pestana}
            onCambiar={setPestana}
            opciones={[
              { valor: 'acerca', texto: 'La app', icono: 'information-circle' },
              { valor: 'terminos', texto: 'Términos', icono: 'document-text' },
              { valor: 'privacidad', texto: 'Privacidad', icono: 'lock-closed' },
            ]}
          />
        </Hoja>
      </Aparece>

      {pestana === 'acerca' ? (
        <Aparece key="a" indice={1}>
          <Hoja relleno={espacios.xl} style={{ alignItems: 'center', gap: espacios.s }}>
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">KilometrajeYa</Text>
            <Text className="text-[14px] text-gris dark:text-noche-gris text-center leading-[20px]">Kilometraje, mantenimiento por km o fecha, alertas, gastos y costo por kilómetro de tu flota.</Text>
            <View style={{ alignSelf: 'stretch', marginTop: espacios.m }}>
              <FilaDato etiqueta="Versión" valor={version} />
              <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
              <FilaDato etiqueta="Datos" valor="Guardados en este teléfono" />
              <FilaDato etiqueta="Licencia" valor="MIT" separador={false} />
            </View>
          </Hoja>
        </Aparece>
      ) : (
        <Aparece key={pestana} indice={1}>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo={pestana === 'terminos' ? 'Términos de uso' : 'Política de privacidad'} icono={pestana === 'terminos' ? 'document-text' : 'lock-closed'} />
            {(pestana === 'terminos' ? TERMINOS : PRIVACIDAD).map(([t, d]) => (
              <View key={t} style={{ gap: 4 }}>
                <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{t}</Text>
                <Text className="text-[14px] text-gris dark:text-noche-gris leading-[21px]">{d}</Text>
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 84, height: 84, borderRadius: 22 },
});
