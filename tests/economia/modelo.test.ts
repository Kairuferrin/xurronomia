import { describe, it, expect } from 'vitest';
import {
  costeDescuentoFinalMes, margenPorVenta, gastosFijosMes, puntoEquilibrio, planMensual, eurHoraSocio, planActual,
  type EntradasPlan,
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
    expect(gastosFijosMes()).toBeCloseTo(1700.2, 2);
    expect(puntoEquilibrio(margenPorVenta(3.2))).toBe(40);
  });
  it('plan mensual con 150 raciones/día', () => {
    const p = planMensual(150, margenPorVenta(3.2));
    expect(p.beneficio).toBeCloseTo(4681.6, 0);
    expect(p.inversorMes).toBeCloseTo(936.3, 0);
    expect(p.socioMes).toBeCloseTo(749.1, 0);
    expect(p.mesesRecuperacionInversor!).toBeCloseTo(20.0, 0);
    expect(p.mesesGenerarInversion!).toBeCloseTo(4.06, 1);
  });
  it('días flojos y nulos', () => {
    expect(planMensual(30, margenPorVenta(3.2)).beneficio).toBeCloseTo(-423.8, 0);
    expect(planMensual(0, margenPorVenta(3.2)).mesesRecuperacionInversor).toBeNull();
    expect(planMensual(0, margenPorVenta(3.2)).mesesGenerarInversion).toBeNull();
  });
  it('€/hora por socio', () => {
    expect(eurHoraSocio(749.1, 2)).toBeCloseTo(12.48, 1);
    expect(eurHoraSocio(749.1, 3)).toBeCloseTo(8.32, 1);
  });
});

describe('campaña −20 %', () => {
  it('coste mensual ≈ 408 € con 150 raciones/día (12:00–12:30 cae en la oleada de las 12:00)', () => {
    expect(costeDescuentoFinalMes(150)).toBeCloseTo(408, 0);
  });
});

describe('planActual: un único cálculo del plan', () => {
  const base: EntradasPlan = {
    escenarioId: 'normal', planRaciones: null, planTicket: null, planFoodCost: null, planCanon: null, planButano: null,
  };
  it('sin ajustes da las cifras del informe', () => {
    const p = planActual(base);
    expect(p.raciones).toBe(150);
    expect(p.margen).toBeCloseTo(2.127, 3);
    expect(p.fijos).toBeCloseTo(1700.2, 2);
    expect(p.equilibrio).toBe(40);
    expect(p.campana).toBeNull();
  });
  it('aplica food cost, canon y butano', () => {
    expect(planActual({ ...base, planFoodCost: 0.28 }).equilibrio).toBe(45);
    expect(planActual({ ...base, planCanon: 0 }).fijos).toBeCloseTo(1300.2, 2);
    expect(planActual({ ...base, planButano: 600 }).fijos).toBeCloseTo(1910.2, 2);
    expect(gastosFijosMes({ canon: 0, butano: 0 })).toBeCloseTo(910.2, 2);
  });
  it('con lluvia el margen baja 0,28 € (chocolate y vaso)', () => {
    const p = planActual({ ...base, escenarioId: 'lluvia' });
    expect(p.extraCosteVenta).toBeCloseTo(0.28, 2);
    expect(p.margen).toBeCloseTo(1.85, 2);
    expect(p.equilibrio).toBe(Math.ceil(p.fijos / (20 * p.margen)));
  });
  it('Lanzamiento: coste de la campaña ≈ 15 € y 150 seguidores', () => {
    const p = planActual({ ...base, escenarioId: 'lanzamiento' });
    expect(p.campana!.regalos).toBe(150);
    expect(p.campana!.coste).toBeCloseTo(15, 2);
  });
});
