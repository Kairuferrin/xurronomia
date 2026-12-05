import { DATOS } from '../datos/datos';
import type { EscenarioDef } from '../datos/tipos';
import { mulberry32 } from './rng';

export interface Llegada {
  id: number;
  minuto: number;
  tipo: 'cliente' | 'regalo';
  sinGluten: boolean;
  /** pide el pack de 18: ocupa la freidora como varias raciones */
  pack: boolean;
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

/** Tramos de una franja con su parte de la demanda: la oleada del cambio de clase (si cae dentro) y el resto repartido. */
export function tramosFranja(ini: number, fin: number): { ini: number; fin: number; peso: number }[] {
  const { minutos, duracionMin, fraccion } = DATOS.oleadas;
  const m = minutos.find((x) => x >= ini && x < fin);
  if (m === undefined) return [{ ini, fin, peso: 1 }];
  const o = Math.min(m + duracionMin, fin);
  const resto = fin - ini - (o - m);
  const tramos = [{ ini: m, fin: o, peso: fraccion }];
  if (m > ini) tramos.push({ ini, fin: m, peso: ((1 - fraccion) * (m - ini)) / resto });
  if (fin > o) tramos.push({ ini: o, fin, peso: ((1 - fraccion) * (fin - o)) / resto });
  return tramos;
}

/** Parte esperada de la demanda del día que llega entre `ini` y `fin` (curva + oleadas). */
export function fraccionDemandaEn(ini: number, fin: number): number {
  const { franjas, valores } = DATOS.curvaHoraria;
  const total = valores.reduce((a, b) => a + b, 0);
  let f = 0;
  franjas.forEach(([a, b], i) => {
    for (const t of tramosFranja(a, b)) {
      const solape = Math.max(0, Math.min(fin, t.fin) - Math.max(ini, t.ini));
      f += (valores[i] / total) * t.peso * (solape / (t.fin - t.ini));
    }
  });
  return f;
}

export function generarLlegadas(esc: EscenarioDef, semilla: number = esc.semilla): Llegada[] {
  const rng = mulberry32(semilla);
  const { minutos, duracionMin, fraccion } = DATOS.oleadas;
  const pSG = DATOS.capacidad.pctSinGluten.valor;
  const rngPack = mulberry32(semilla + 1000); // flujo aparte: no cambia minutos ni sin gluten
  const pPack = DATOS.capacidad.pctPack.valor;
  const tmp: Omit<Llegada, 'id'>[] = [];
  const entre = (a: number, b: number) => a + rng() * (b - a);

  curvaEscenario(esc).forEach((n, i) => {
    const [ini, fin] = DATOS.curvaHoraria.franjas[i];
    const m = minutos.find((x) => x >= ini && x < fin);
    const o = m === undefined ? ini : Math.min(m + duracionMin, fin);
    const nOleada = m === undefined ? 0 : Math.round(n * fraccion);
    for (let k = 0; k < n; k++) {
      let minuto: number;
      if (k < nOleada) minuto = entre(m!, o);
      else if (m === undefined) minuto = entre(ini, fin);
      else {
        // uniforme en la franja sin el tramo de la oleada
        const x = entre(ini, fin - (o - m));
        minuto = x < m ? x : x + (o - m);
      }
      tmp.push({ minuto, tipo: 'cliente', sinGluten: rng() < pSG, pack: rngPack() < pPack });
    }
  });

  const vent = DATOS.lanzamiento.ventanas;
  for (let k = 0; k < esc.regalos; k++) {
    const [a, b] = vent[k < Math.ceil(esc.regalos / 2) ? 0 : 1];
    tmp.push({ minuto: entre(a, b), tipo: 'regalo', sinGluten: rng() < pSG, pack: false });
  }

  tmp.sort((x, y) => x.minuto - y.minuto);
  return tmp.map((l, id) => ({ id, ...l }));
}
