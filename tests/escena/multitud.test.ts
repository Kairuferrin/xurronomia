import { beforeEach, describe, expect, it } from 'vitest';
import { Multitud } from '../../src/escena/Personas';
import { useXurro } from '../../src/estado/store';
import { PUNTOS } from '../../src/escena/puntos';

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
    st().saltarA(16 * 60 + 40);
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

describe('Multitud: la cola visible coincide con la de la simulación', () => {
  const VENT = PUNTOS.ventanilla;
  /** Clientes que se ven "en la cola": van hacia su hueco o la ventanilla, o están recogiendo. */
  const enColaVisible = (m: Multitud) =>
    m.agentes.filter((a) => a.activo && a.tipo === 0 && ((a.fase === 0 && a.alAcabar === 1) || a.fase === 1)).length;
  /** Clientes de pie en el pasillo de la cola (delante de la ventanilla, hacia +Z). */
  const enPasillo = (m: Multitud) =>
    m.agentes.filter((a) => a.activo && a.tipo === 0 && a.fase !== 2 &&
      Math.abs(a.x - VENT.x) < 1.5 && a.z > VENT.z + 0.4).length;

  for (const esc of ['lanzamiento', 'mucha-afluencia'] as const) {
    for (const v of [1, 5, 20] as const) {
      it(`${esc} a ×${v}: nunca hay más de 3 de más en la cola visible (10:00–11:30)`, () => {
        st().setEscenario(esc);
        st().saltarA(10 * 60);
        st().setVelocidad(v);
        const m = new Multitud();
        m.procesar(st());
        const dt = 1 / 60;
        let peor = 0;
        let donde = '';
        let pasillo1110 = -1;
        let cola1110 = -1;
        while (st().minuto < 11 * 60 + 30) {
          st().tick(dt);
          m.procesar(st());
          m.transeuntes(dt);
          m.mover(dt, st().snapshot, st().minuto);
          const exceso = enColaVisible(m) - enCola();
          if (exceso > peor) {
            peor = exceso;
            donde = `${st().minuto.toFixed(1)} visibles=${enColaVisible(m)} sim=${enCola()}`;
          }
          if (pasillo1110 < 0 && st().minuto >= 11 * 60 + 10) {
            pasillo1110 = enPasillo(m);
            cola1110 = enCola();
          }
        }
        expect(peor, donde).toBeLessThanOrEqual(3);
        // a las 11:10 solo puede haber en el pasillo quien está en la cola de la simulación
        expect(pasillo1110).toBeLessThanOrEqual(cola1110);
      }, 120_000);
    }
  }
});
