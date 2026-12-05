import { describe, expect, it } from 'vitest';
import { DATOS } from '../../src/datos/datos';
import { capacidadHora, equipoPorDefecto, validarEquipo } from '../../src/sim/capacidad';

describe('equipoPorDefecto', () => {
  it('reparte los puestos según el número de personas', () => {
    expect(equipoPorDefecto(1)).toEqual([['freir', 'cobrar', 'emplatar']]);
    expect(equipoPorDefecto(2)).toEqual([['freir'], ['cobrar', 'emplatar']]);
    expect(equipoPorDefecto(3)).toEqual([['freir'], ['cobrar'], ['emplatar']]);
    expect(equipoPorDefecto(4)).toEqual([['freir'], ['cobrar'], ['emplatar'], ['apoyo']]);
  });
});

describe('capacidadHora', () => {
  it('2 personas: con cargas de 5 min el cuello es la freidora', () => {
    const c2 = capacidadHora(equipoPorDefecto(2));
    expect(c2.atencionHora).toBeCloseTo(72, 1);
    expect(c2.freidoraHora).toBeCloseTo(50.5, 1);
    expect(c2.totalHora).toBeCloseTo(50.5, 1);
    expect(c2.cuello).toBe('freidora');
  });
  it('1 persona: la freidora a medias es el cuello', () => {
    const c1 = capacidadHora(equipoPorDefecto(1));
    expect(c1.freidoraHora).toBeCloseTo(25.3, 1);
    expect(c1.cuello).toBe('freidora');
  });
  it('3 y 4 personas', () => {
    // una sola freidora: más personas no suben la capacidad
    expect(capacidadHora(equipoPorDefecto(3)).totalHora).toBeCloseTo(50.5, 1);
    expect(capacidadHora(equipoPorDefecto(4)).totalHora).toBeCloseTo(50.5, 1);
    expect(capacidadHora(equipoPorDefecto(4)).atencionHora).toBeCloseTo(150, 0);
  });
  it('aprendizaje ×1,5 en todos los tiempos', () => {
    expect(capacidadHora(equipoPorDefecto(2), { aprendizaje: true }).totalHora).toBeCloseTo(33.7, 1);
  });
  it('sin nadie que fría la capacidad es 0', () => {
    const c = capacidadHora([['cobrar', 'emplatar']]);
    expect(c.freidoraHora).toBe(0);
    expect(c.totalHora).toBe(0);
    expect(c.cuello).toBe('freidora');
  });
});

describe('factores de DATOS.capacidad', () => {
  it('regalo y freír con otro puesto son supuestos documentados', () => {
    expect(DATOS.capacidad.factorServicioRegalo.valor).toBeCloseTo(1 / 3, 10);
    expect(DATOS.capacidad.factorFreirMultitarea.valor).toBe(0.5);
    expect(DATOS.capacidad.factorServicioRegalo.fuente).toBe('supuesto');
    expect(DATOS.capacidad.factorFreirMultitarea.fuente).toBe('supuesto');
  });
});

describe('validarEquipo', () => {
  it('acepta los equipos por defecto', () => {
    for (const n of [1, 2, 3, 4] as const) expect(validarEquipo(equipoPorDefecto(n))).toBeNull();
  });
  it('la 4.ª persona solo puede hacer apoyo', () => {
    expect(validarEquipo([['freir'], ['cobrar'], ['emplatar'], ['cobrar']])).toMatch(/fuera/);
  });
  it('alguien tiene que freír', () => {
    expect(validarEquipo([['cobrar', 'emplatar']])).toMatch(/freír/);
  });
});
