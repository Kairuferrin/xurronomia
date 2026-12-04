import { describe, it, expect } from 'vitest';
import {
  costeDescuentoFinalMes, margenPorVenta, gastosFijosMes, puntoEquilibrio, planMensual, eurHoraSocio,
} from '../../src/economia/modelo';

// Nota: la fórmula de la spec da 2,1273 € (el brief decía 2,129); las
// tolerancias reflejan que las cifras del informe son aproximadas (≈).
describe('modelo económico', () => {
  it('margen por venta', () => {
    expect(margenPorVenta(3.2)).toBeCloseTo(2.127, 3);
    expect(margenPorVenta(3.2)).toBeCloseTo(2.129, 2);
    expect(margenPorVenta(3.2 * 0.8, 3.2)).toBeCloseTo(1.545, 3); // food cost fijo en €
    expect(margenPorVenta(1.4)).toBeCloseTo(0.818, 3);
    expect(margenPorVenta(6.5)).toBeCloseTo(4.527, 3);
  });
  it('gastos fijos y punto de equilibrio', () => {
    expect(gastosFijosMes()).toBeCloseTo(1647.2, 2);
    expect(puntoEquilibrio(margenPorVenta(3.2))).toBe(39);
  });
  it('plan mensual con 150 raciones/día', () => {
    const p = planMensual(150, margenPorVenta(3.2));
    expect(p.beneficio).toBeCloseTo(4739.3, -1);
    expect(p.inversorMes).toBeCloseTo(947.9, -1);
    expect(p.socioMes).toBeCloseTo(758.3, -1);
    expect(p.mesesRecuperacionInversor!).toBeCloseTo(20.0, 0);
    expect(p.mesesGenerarInversion!).toBeCloseTo(4.0, 1);
  });
  it('días flojos y nulos', () => {
    expect(planMensual(30, margenPorVenta(3.2)).beneficio).toBeCloseTo(-370.5, 0);
    expect(planMensual(0, margenPorVenta(3.2)).mesesRecuperacionInversor).toBeNull();
    expect(planMensual(0, margenPorVenta(3.2)).mesesGenerarInversion).toBeNull();
  });
  it('€/hora por socio', () => {
    expect(eurHoraSocio(758.3, 2)).toBeCloseTo(15.8, 1);
    expect(eurHoraSocio(758.3, 3)).toBeCloseTo(10.53, 1);
  });
});

describe('campaña −20 %', () => {
  it('coste mensual ≈ 204 € con 150 raciones/día', () => {
    expect(costeDescuentoFinalMes(150)).toBeCloseTo(204, 0);
  });
});
