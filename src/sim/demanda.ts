import { DATOS } from '../datos/datos';
import type { EscenarioDef } from '../datos/tipos';
import { mulberry32 } from './rng';

export interface Llegada {
  id: number;
  minuto: number;
  tipo: 'cliente' | 'regalo';
  sinGluten: boolean;
}

/** Reparte las raciones del día según la curva horaria base (mayor resto). */
export function curvaEscenario(esc: EscenarioDef): number[] {
  const base = DATOS.curvaHoraria.valores;
  const total = base.reduce((a, b) => a + b, 0);
  const objetivo = esc.racionesDia.valor;
  const exactos = base.map((v) => (v * objetivo) / total);
  const res = exactos.map(Math.floor);
  let faltan = objetivo - res.reduce((a, b) => a + b, 0);
  const orden = exactos
    .map((x, i) => ({ i, resto: x - Math.floor(x) }))
    .sort((a, b) => b.resto - a.resto || a.i - b.i);
  for (let k = 0; faltan > 0; k++, faltan--) res[orden[k % orden.length].i]++;
  return res;
}

export function generarLlegadas(esc: EscenarioDef, semilla: number = esc.semilla): Llegada[] {
  const rng = mulberry32(semilla);
  const { minutoInicio, duracionMin, fraccion } = DATOS.oleadas;
  const pSG = DATOS.capacidad.pctSinGluten.valor;
  const tmp: Omit<Llegada, 'id'>[] = [];
  const entre = (a: number, b: number) => a + rng() * (b - a);

  curvaEscenario(esc).forEach((n, i) => {
    const h = DATOS.curvaHoraria.horas[i] * 60;
    const nOleada = Math.round(n * fraccion);
    for (let k = 0; k < n; k++) {
      const minuto = k < nOleada
        ? entre(h + minutoInicio, h + minutoInicio + duracionMin)
        : entre(h + minutoInicio + duracionMin, h + 60);
      tmp.push({ minuto, tipo: 'cliente', sinGluten: rng() < pSG });
    }
  });

  const vent = DATOS.lanzamiento.ventanas;
  for (let k = 0; k < esc.regalos; k++) {
    const [a, b] = vent[k < Math.ceil(esc.regalos / 2) ? 0 : 1];
    tmp.push({ minuto: entre(a, b), tipo: 'regalo', sinGluten: rng() < pSG });
  }

  tmp.sort((x, y) => x.minuto - y.minuto);
  return tmp.map((l, id) => ({ id, ...l }));
}
