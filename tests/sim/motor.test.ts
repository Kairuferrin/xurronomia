import { describe, expect, it } from 'vitest';
import { DATOS } from '../../src/datos/datos';
import type { EscenarioId } from '../../src/datos/tipos';
import { equipoPorDefecto } from '../../src/sim/capacidad';
import { crearSimulacion, simularDia } from '../../src/sim/motor';

const esc = (id: EscenarioId) => DATOS.escenarios.find((e) => e.id === id)!;

describe('simularDia', () => {
  it('día normal con 2 personas: vende las 150 sin perder ninguna', () => {
    const n = simularDia(esc('normal'), equipoPorDefecto(2));
    expect(n.vendidas).toBe(150);
    expect(n.perdidas).toBe(0);
    expect(n.margen).toBeLessThan(150 * 2.129);
    expect(n.margen).toBeGreaterThan(150 * 1.547);
    expect(simularDia(esc('normal'), equipoPorDefecto(2))).toEqual(n);
  });
  it('mucha afluencia: se forma cola y se pierden ventas', () => {
    const m = simularDia(esc('mucha-afluencia'), equipoPorDefecto(2));
    expect(m.perdidas).toBeGreaterThan(0);
    expect(m.vendidas + m.perdidas).toBe(220);
    expect(m.colaMax).toBeGreaterThanOrEqual(10);
  });
  it('día muy flojo vende las 30', () => {
    expect(simularDia(esc('muy-flojo'), equipoPorDefecto(2)).vendidas).toBe(30);
  });
  it('lanzamiento: regala churros sin contar como ventas', () => {
    const lz = simularDia(esc('lanzamiento'), equipoPorDefecto(2));
    expect(lz.regalados).toBeGreaterThan(0);
    expect(lz.regalados).toBeLessThanOrEqual(150);
    expect(lz.vendidas + lz.perdidas).toBe(200);
  });
  it('lluvia: el coste extra por venta reduce el margen', () => {
    const ll = simularDia(esc('lluvia'), equipoPorDefecto(2));
    expect(ll.margen / ll.vendidas).toBeLessThan(1.85);
  });
  it('vendidas + perdidas = racionesDia en todos los escenarios y equipos', () => {
    for (const n of [1, 2, 3, 4] as const)
      for (const e of DATOS.escenarios) {
        const r = simularDia(e, equipoPorDefecto(n));
        expect(r.vendidas + r.perdidas).toBe(e.racionesDia.valor);
        expect(r.cola).toEqual([]);
        expect(r.atendiendo).toBeNull();
        expect(r.minuto).toBe(DATOS.horario.diaFin);
      }
  });
  it('tras el cierre se sigue atendiendo la cola hasta vaciarla', () => {
    const r = simularDia(esc('mucha-afluencia'), equipoPorDefecto(1));
    expect(r.vendidas + r.perdidas).toBe(220);
    expect(r.cola).toEqual([]);
    expect(r.atendiendo).toBeNull();
  });
  it('si a las 19:30 aún queda cola, se atiende pasado el cierre (minuto se queda en 1170)', () => {
    // Con los datos actuales la cola siempre se vacía antes de 1170; subimos el umbral para forzarlo.
    const umbral = DATOS.capacidad.umbralAbandono;
    const antes = umbral.valor;
    umbral.valor = 1000;
    try {
      const s = crearSimulacion(esc('lanzamiento'), equipoPorDefecto(1), { aprendizaje: true });
      const ev = s.avanzar(2000);
      const r = s.estado();
      expect(ev.some((e) => e.tipo === 'atendido' && e.minuto > DATOS.horario.diaFin)).toBe(true);
      expect(r.vendidas + r.perdidas).toBe(200);
      expect(r.cola).toEqual([]);
      expect(r.atendiendo).toBeNull();
      expect(r.minuto).toBe(DATOS.horario.diaFin);
      expect(s.avanzar(3000)).toEqual([]);
    } finally {
      umbral.valor = antes;
    }
  });
});

describe('crearSimulacion', () => {
  it('avanza por pasos y no retrocede', () => {
    const s = crearSimulacion(esc('normal'), equipoPorDefecto(2));
    expect(s.esperadas).toBe(150);
    expect(s.capacidad.totalHora).toBeCloseTo(50.5, 1);
    const ev = s.avanzar(495);
    expect(ev.some((e) => e.tipo === 'llega')).toBe(true);
    expect(s.estado().minuto).toBe(495);
    expect(s.avanzar(490)).toEqual([]);
    expect(s.estado().minuto).toBe(495);
  });
  it('los eventos salen en orden de minuto y avanzar a trozos da lo mismo que de golpe', () => {
    const a = crearSimulacion(esc('mucha-afluencia'), equipoPorDefecto(2));
    const ev: number[] = [];
    for (let m = 450; m <= 1170; m += 7) ev.push(...a.avanzar(m).map((e) => e.minuto));
    ev.push(...a.avanzar(1170).map((e) => e.minuto));
    for (let i = 1; i < ev.length; i++) expect(ev[i]).toBeGreaterThanOrEqual(ev[i - 1]);
    expect(a.estado()).toEqual(simularDia(esc('mucha-afluencia'), equipoPorDefecto(2)));
  });
  it('el estado devuelto es una copia', () => {
    const s = crearSimulacion(esc('normal'), equipoPorDefecto(2));
    s.avanzar(490);
    s.estado().cola.push(999);
    expect(s.estado().cola).not.toContain(999);
  });
  it('un pack de 18 ocupa la freidora como 3 raciones', () => {
    const pct = DATOS.capacidad.pctPack;
    const antes = pct.valor;
    try {
      pct.valor = 0;
      const sin = crearSimulacion(esc('mucha-afluencia'), equipoPorDefecto(2));
      sin.avanzar(DATOS.horario.diaFin);
      pct.valor = 1;
      const con = crearSimulacion(esc('mucha-afluencia'), equipoPorDefecto(2));
      con.avanzar(DATOS.horario.diaFin);
      expect(con.estado().perdidas).toBeGreaterThan(sin.estado().perdidas);
      expect(con.estado().colaMax).toBeGreaterThanOrEqual(sin.estado().colaMax);
    } finally {
      pct.valor = antes;
    }
  });
});
