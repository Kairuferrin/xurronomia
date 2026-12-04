import { beforeEach, describe, expect, it } from 'vitest';
import { Multitud } from '../../src/escena/Personas';
import { useXurro } from '../../src/estado/store';

const st = () => useXurro.getState();
const clientes = (m: Multitud) => m.agentes.filter((a) => a.activo && a.tipo === 0);
const enCola = () => st().snapshot.cola.length + (st().snapshot.atendiendo === null ? 0 : 1);

/** Avanza el store y la multitud como lo haría el bucle de render. */
function correr(m: Multitud, segundos: number, dt = 1 / 30) {
  for (let t = 0; t < segundos; t += dt) {
    st().tick(dt);
    m.procesar(st());
    m.transeuntes(st().velocidad > 0 ? dt : 0);
    m.mover(st().velocidad > 0 ? dt : 0, st().snapshot, st().minuto);
  }
}

describe('Multitud', () => {
  beforeEach(() => {
    st().setEscenario('normal');
    st().setVelocidad(5);
  });

  it('un salto grande coloca la cola directamente, sin estampida', () => {
    const m = new Multitud();
    m.procesar(st());
    st().saltarA(16 * 60 + 5);
    m.procesar(st());
    // en la cola están todos; solo se animan las llegadas de los últimos 10 minutos
    const ids = new Set(clientes(m).map((a) => a.id));
    for (const id of st().snapshot.cola) expect(ids.has(id)).toBe(true);
    const recientes = st().eventos.filter((e) => e.tipo === 'llega' && e.minuto >= st().minuto - 10).length;
    expect(clientes(m).length).toBeLessThanOrEqual(enCola() + recientes);
    expect(st().eventos.length).toBeGreaterThan(100);
  });

  it('un salto corto hacia delante no recrea a quien ya compró o se fue', () => {
    const m = new Multitud();
    st().setEscenario('mucha-afluencia');
    st().saltarA(8 * 60);
    m.procesar(st());
    st().saltarA(8 * 60 + 8);
    m.procesar(st());
    const ev = st().eventos;
    expect(ev.some((e) => e.tipo === 'atendido')).toBe(true);
    const vivos = new Set([...st().snapshot.cola, st().snapshot.atendiendo]);
    for (const a of clientes(m)) expect(vivos.has(a.id)).toBe(true);
  });

  it('un salto atrás reconstruye la cola desde la instantánea', () => {
    const m = new Multitud();
    correr(m, 8);
    st().saltarA(8 * 60 + 5);
    m.procesar(st());
    expect(clientes(m).length).toBe(enCola());
  });

  it('al cambiar de escenario no quedan clientes del anterior', () => {
    const m = new Multitud();
    st().setEscenario('mucha-afluencia');
    st().setVelocidad(5);
    correr(m, 10);
    expect(clientes(m).length).toBeGreaterThan(0);
    st().setEscenario('lluvia');
    m.procesar(st());
    expect(clientes(m).length).toBe(enCola());
    expect(m.agentes.filter((a) => a.activo && a.tipo === 1).length).toBe(0);
  });

  it('con mucha afluencia alguien mira la cola y se va (💨), y todos acaban saliendo', () => {
    const m = new Multitud();
    st().setEscenario('mucha-afluencia');
    st().setVelocidad(1);
    st().saltarA(8 * 60);
    let humo = false;
    for (let i = 0; i < 40 && !humo; i++) {
      correr(m, 0.5);
      humo = m.humo.some((h) => h.activo);
    }
    expect(humo).toBe(true);
    expect(m.agentes.filter((a) => a.activo).length).toBeLessThanOrEqual(300);
  });

  it('en pausa no se mueve nadie', () => {
    const m = new Multitud();
    correr(m, 6);
    st().setVelocidad(0);
    const antes = m.agentes.map((a) => [a.x, a.z].join());
    correr(m, 1);
    expect(m.agentes.map((a) => [a.x, a.z].join())).toEqual(antes);
  });
});
