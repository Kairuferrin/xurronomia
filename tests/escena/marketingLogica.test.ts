import { describe, expect, it } from 'vitest';
import { DATOS } from '../../src/datos/datos';
import type { EscenarioId } from '../../src/datos/tipos';
import { enVentana, mensajePizarra, textoXrn, xrn } from '../../src/escena/marketingLogica';

const IDS = DATOS.escenarios.map((e) => e.id as EscenarioId);

describe('enVentana', () => {
  it('detecta las ventanas del −20 % (inicio incluido, fin excluido)', () => {
    const v = DATOS.descuentoFinal.ventanas;
    expect(enVentana(720, v)).toBe(false);
    expect(enVentana(1109, v)).toBe(false);
    expect(enVentana(1110, v)).toBe(true);
    expect(enVentana(1139.9, v)).toBe(true);
    expect(enVentana(1140, v)).toBe(false);
    expect(enVentana(1120, v)).toBe(true);
  });
  it('ventanas de regalo del lanzamiento', () => {
    expect(enVentana(555, DATOS.lanzamiento.ventanas)).toBe(true);
    expect(enVentana(615, DATOS.lanzamiento.ventanas)).toBe(false);
  });
});

describe('xrn', () => {
  it('es determinista por escenario y hora', () => {
    expect(xrn('normal', 10)).toEqual(xrn('normal', 10));
  });
  it('baja coincide con variación negativa y los valores son razonables', () => {
    for (const id of IDS) for (let h = 8; h <= 19; h++) {
      const x = xrn(id, h);
      expect(x.baja).toBe(x.variacion < 0);
      expect(x.valor).toBeGreaterThan(2);
      expect(x.valor).toBeLessThan(4);
      expect(Math.abs(x.variacion)).toBeLessThanOrEqual(0.05);
    }
  });
  it('a lo largo del día hay subidas y bajadas', () => {
    const xs = IDS.flatMap((id) => [8, 9, 10, 16, 17, 18].map((h) => xrn(id, h).baja));
    expect(xs).toContain(true);
    expect(xs).toContain(false);
  });
  it('hay variación entre horas distintas', () => {
    expect(xrn('normal', 9).valor).not.toBe(xrn('normal', 10).valor);
  });
});

describe('textoXrn', () => {
  it('sube: cotización con ▲; baja: mensaje del dip con el % de DATOS', () => {
    const s = IDS.flatMap((id) => [8, 9, 10, 16, 17, 18].map((h) => ({ x: xrn(id, h), t: textoXrn(xrn(id, h)) })));
    const sube = s.find((q) => !q.x.baja)!;
    const baja = s.find((q) => q.x.baja)!;
    expect(sube.t.join(' ')).toMatch(/^XRN \d,\d\d ▲ \d,\d %$/);
    expect(baja.t[0]).toBe('XRN en mínimos: compra en el dip');
    expect(baja.t[1]).toBe('−10 % relleno del día');
    expect(DATOS.marketing.xrn.dip.valor).toBe(0.1);
  });
});

describe('mensajePizarra', () => {
  it('cada escenario muestra su mensaje', () => {
    expect(mensajePizarra('lluvia')).toEqual(['Día de lluvia:', 'chocolate gratis con tu ración']);
    expect(mensajePizarra('calor')).toEqual(['Carta de temporada:', 'churro relleno frío 1,50 €']);
    expect(mensajePizarra('examenes')).toEqual(['Kit de exámenes 4,50 €']);
    expect(mensajePizarra('normal')).toEqual([]);
    expect(mensajePizarra('lanzamiento')).toEqual([]);
  });
});
