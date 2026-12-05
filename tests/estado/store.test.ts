import { beforeEach, describe, expect, it } from 'vitest';
import { equipoPorDefecto } from '../../src/sim/capacidad';
import { estaAbierto, xurro } from '../../src/estado/store';

beforeEach(() => {
  xurro().setEscenario('normal');
  xurro().setEquipo(equipoPorDefecto(2));
  xurro().setAprendizaje(false);
  xurro().setVelocidad(5);
  xurro().reiniciarDia();
});

describe('store y reloj', () => {
  it('reinicia, avanza con tick y limita dt a 0,25 s', () => {
    xurro().reiniciarDia();
    expect(xurro().minuto).toBe(450);
    xurro().setVelocidad(1);
    xurro().tick(0.25);
    expect(xurro().minuto).toBeCloseTo(450.25);
    xurro().setVelocidad(20);
    xurro().tick(30);
    expect(xurro().minuto).toBeCloseTo(455.25);
  });

  it('salta al final, se para y salta hacia atrás recreando', () => {
    xurro().saltarA(1200);
    expect(xurro().minuto).toBe(1170);
    expect(xurro().finDia).toBe(true);
    xurro().tick(0.25);
    expect(xurro().minuto).toBe(1170);
    xurro().saltarA(480);
    expect(xurro().minuto).toBe(480);
    expect(xurro().finDia).toBe(false);
  });

  it('cambiar escenario o equipo reinicia el día', () => {
    xurro().saltarA(600);
    xurro().setEscenario('lluvia');
    expect(xurro().minuto).toBe(450);
    expect(xurro().snapshot.vendidas).toBe(0);
    expect(xurro().eventos).toEqual([]);
    xurro().saltarA(600);
    xurro().setEquipo(equipoPorDefecto(3));
    expect(xurro().minuto).toBe(450);
  });

  it('estaAbierto usa intervalos semiabiertos', () => {
    expect(estaAbierto(800)).toBe(false);
    expect(estaAbierto(749)).toBe(true);
    expect(estaAbierto(750)).toBe(false);
    expect(estaAbierto(480)).toBe(true);
    expect(estaAbierto(1140)).toBe(false);
  });

  it('con finDia, setVelocidad>0 reinicia el día', () => {
    xurro().saltarA(1170);
    xurro().setVelocidad(5);
    expect(xurro().minuto).toBe(450);
    expect(xurro().finDia).toBe(false);
    expect(xurro().velocidad).toBe(5);
  });

  it('estado inicial y acciones de UI', () => {
    expect(xurro().seleccion).toBeNull();
    xurro().seleccionar('caja');
    expect(xurro().seleccion).toBe('caja');
    xurro().abrirSeccion('carta');
    expect(xurro().seccion).toBe('carta');
    xurro().setPlan({ raciones: 100 });
    xurro().setPlan({ ticket: 4 });
    expect(xurro().planRaciones).toBe(100);
    expect(xurro().planTicket).toBe(4);
    xurro().terminarIntro();
    expect(xurro().introVista).toBe(true);
  });
});
