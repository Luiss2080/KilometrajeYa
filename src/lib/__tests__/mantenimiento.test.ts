import { costoPorKm, leerMonto, MENSAJE_RP04 } from '../costos';
import { estadoDocumento, venceSugerido } from '../documentos';
import { MENSAJE_RP01, validarLectura } from '../lecturas';
import { estadoPlan, reiniciarContador } from '../mantenimiento';

const HOY = '2026-06-15';

describe('alertas de mantenimiento (lo que llegue primero manda)', () => {
  const aceite = { cada_km: 5000, cada_meses: 6, ultimo_km: 40000, ultima_fecha: '2026-03-01' };

  it('al día, próximo por km y vencido por km', () => {
    expect(estadoPlan(aceite, 42000, HOY).estado).toBe('al-dia');
    expect(estadoPlan(aceite, 44600, HOY).estado).toBe('proximo');
    const v = estadoPlan(aceite, 45200, HOY);
    expect(v.estado).toBe('vencido');
    expect(v.faltanKm).toBe(-200);
  });

  it('vence por fecha aunque falten km', () => {
    const e = estadoPlan(aceite, 41000, '2026-09-10');
    expect(e.proximaFecha).toBe('2026-09-01');
    expect(e.estado).toBe('vencido');
  });

  it('RP-02: registrar el servicio reinicia el contador', () => {
    const nuevo = reiniciarContador(aceite, { km: 45200, fecha: HOY });
    expect(estadoPlan({ ...aceite, ...nuevo }, 45200, HOY).estado).toBe('al-dia');
  });
});

describe('reglas de lecturas, montos y documentos', () => {
  it('RP-01: rechaza una lectura menor a la anterior y avisa saltos grandes', () => {
    expect(validarLectura('41000', HOY, { km: 42000, fecha: '2026-06-01' })).toEqual({ ok: false, error: MENSAJE_RP01 });
    const r = validarLectura('52.000', HOY, { km: 42000, fecha: '2026-06-01' });
    expect(r.ok && r.km).toBe(52000);
    expect(r.ok && r.aviso).toBeTruthy();
  });

  it('RP-04 y RP-05: montos positivos y costo por km con dos lecturas', () => {
    expect(leerMonto('0')).toEqual({ ok: false, error: MENSAJE_RP04 });
    expect(leerMonto('1.250,50')).toEqual({ ok: true, monto: 1250.5 });
    expect(costoPorKm([{ km: 1000, fecha: HOY }], 100).ok).toBe(false);
    expect(costoPorKm([{ km: 1000, fecha: '2026-06-01' }, { km: 1500, fecha: HOY }], 250)).toEqual({ ok: true, recorrido: 500, gasto: 250, porKm: 0.5 });
  });

  it('documentos: estado por días y renovación desde el vencimiento anterior', () => {
    expect(estadoDocumento('2026-06-10', HOY).estado).toBe('vencido');
    expect(estadoDocumento('2026-07-01', HOY).estado).toBe('proximo');
    expect(estadoDocumento('2026-12-01', HOY).estado).toBe('al-dia');
    expect(venceSugerido('2026-07-01', HOY, 12)).toBe('2027-07-01');
    expect(venceSugerido('2026-01-01', HOY, 12)).toBe('2027-06-15');
  });
});
