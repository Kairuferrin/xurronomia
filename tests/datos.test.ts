import { describe, it, expect } from 'vitest';
import { DATOS } from '../src/datos/datos';

const FUENTES = ['proyecto', 'derivado', 'supuesto', 'entrevista', 'medido', 'observado', 'por-verificar'];

function recorre(o: unknown, ruta: string, fallos: string[]) {
  if (Array.isArray(o)) return o.forEach((x, i) => recorre(x, `${ruta}[${i}]`, fallos));
  if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>;
    if ('valor' in r && !FUENTES.includes(r.fuente as string)) fallos.push(ruta);
    for (const k of Object.keys(r)) recorre(r[k], `${ruta}.${k}`, fallos);
  }
}

describe('DATOS', () => {
  it('todo dato con valor tiene una fuente válida', () => {
    const fallos: string[] = [];
    recorre(DATOS, 'DATOS', fallos);
    expect(fallos).toEqual([]);
  });
  it('la inversión suma 19141 con fuente proyecto', () => {
    const s = DATOS.inversion.partidas.reduce((a, p) => a + p.dato.valor, 0);
    expect(s).toBe(19141);
    DATOS.inversion.partidas.forEach((p) => expect(p.dato.fuente).toBe('proyecto'));
  });
  it('8 escenarios con nombres y semillas únicas', () => {
    expect(DATOS.escenarios).toHaveLength(8);
    expect(DATOS.escenarios.map((e) => e.nombre)).toEqual([
      'Día normal', 'Día muy flojo', 'Poca gente', 'Mucha afluencia', 'Lluvia', 'Calor', 'Exámenes', 'Lanzamiento',
    ]);
    expect(DATOS.escenarios.map((e) => e.semilla)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it('la curva horaria suma 150', () => {
    expect(DATOS.curvaHoraria.valores.reduce((a, b) => a + b, 0)).toBe(150);
    expect(DATOS.curvaHoraria.franjas).toHaveLength(DATOS.curvaHoraria.valores.length);
  });
  it('competidores: 9 directos y 9 indirectos; 9 riesgos; sin crepes', () => {
    expect(DATOS.competidores.filter((c) => c.tipo === 'directa')).toHaveLength(9);
    expect(DATOS.competidores.filter((c) => c.tipo === 'indirecta')).toHaveLength(9);
    expect(DATOS.riesgos).toHaveLength(9);
    const r = (id: string) => DATOS.escenarios.find((e) => e.id === id)!.racionesDia.valor;
    expect([r('lluvia'), r('calor')]).toEqual([40, 70]);
    expect(JSON.stringify(DATOS).toLowerCase()).not.toContain('crep');
  });
  it('gastos fijos suman 1700,2', () => {
    const s = DATOS.gastosFijos.partidas.reduce((a, p) => a + p.dato.valor, 0);
    expect(s).toBeCloseTo(1700.2, 2);
  });
  it('las franjas de la curva caen dentro del horario y suman 7,5 h', () => {
    const dentro = ([a, b]: [number, number]) => DATOS.horario.abre.some(([x, y]) => a >= x && b <= y);
    expect(DATOS.curvaHoraria.franjas.every(dentro)).toBe(true);
    expect(DATOS.horario.abre.reduce((s, [a, b]) => s + b - a, 0) / 60).toBe(DATOS.negocio.horasAperturaDia.valor);
  });
});
