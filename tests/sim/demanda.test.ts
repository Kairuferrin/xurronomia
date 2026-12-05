import { describe, expect, it } from 'vitest';
import { DATOS } from '../../src/datos/datos';
import type { EscenarioId } from '../../src/datos/tipos';
import { curvaEscenario, fraccionDemandaEn, generarLlegadas } from '../../src/sim/demanda';
import { mulberry32 } from '../../src/sim/rng';

const esc = (id: EscenarioId) => DATOS.escenarios.find((e) => e.id === id)!;
const sum = (a: number, b: number) => a + b;
const abierto = (m: number) => DATOS.horario.abre.some(([a, b]) => m >= a && m < b);

describe('mulberry32', () => {
  it('es determinista y está en [0,1)', () => {
    const a = mulberry32(5), b = mulberry32(5);
    for (let i = 0; i < 20; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe('curvaEscenario', () => {
  it('normal conserva la curva base', () => {
    expect(curvaEscenario(esc('normal'))).toEqual([30, 10, 20, 30, 30, 10, 20]);
  });
  it('reparte proporcionalmente con mayor resto', () => {
    expect(curvaEscenario(esc('mucha-afluencia')).reduce(sum)).toBe(220);
    expect(curvaEscenario(esc('muy-flojo')).reduce(sum)).toBe(30);
  });
});

describe('generarLlegadas', () => {
  const ll = generarLlegadas(esc('normal'));
  it('150 clientes dentro del horario, ordenados, ids consecutivos', () => {
    expect(ll.filter((l) => l.tipo === 'cliente')).toHaveLength(150);
    expect(ll.every((l) => abierto(l.minuto))).toBe(true);
    expect(ll.every((l, i) => l.id === i && (i === 0 || ll[i - 1].minuto <= l.minuto))).toBe(true);
  });
  it('oleada del 60 % en los 15 min tras el cambio de clase de las 12:00', () => {
    const f = ll.filter((l) => l.minuto >= 660 && l.minuto < 750);
    expect(f).toHaveLength(30);
    expect(f.filter((l) => l.minuto >= 720 && l.minuto < 735).length).toBe(18);
  });
  it('sin cambio de clase, la franja no tiene oleada', () => {
    const f = ll.filter((l) => l.minuto >= 540 && l.minuto < 600);
    expect(f).toHaveLength(10);
  });
  it('fraccionDemandaEn suma 1 en el día y da el peso de las 12:00–12:30', () => {
    expect(fraccionDemandaEn(0, 1440)).toBeCloseTo(1, 9);
    expect(fraccionDemandaEn(720, 750)).toBeCloseTo(0.136, 9);
  });
  it('determinista', () => {
    expect(generarLlegadas(esc('normal'))).toEqual(ll);
  });
  it('lanzamiento: 150 regalos en las ventanas', () => {
    const lz = generarLlegadas(esc('lanzamiento'));
    const rg = lz.filter((l) => l.tipo === 'regalo');
    expect(rg).toHaveLength(150);
    expect(rg.every((l) => (l.minuto >= 540 && l.minuto < 600) || (l.minuto >= 1020 && l.minuto < 1080))).toBe(true);
    expect(rg.filter((l) => l.minuto < 600)).toHaveLength(75);
    expect(lz.filter((l) => l.tipo === 'cliente')).toHaveLength(200);
  });
});
