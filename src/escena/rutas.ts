import { mulberry32 } from '../sim/rng';
import { BANCOS, PUNTOS } from './puntos';

/**
 * Geometría pura de los recorridos de las personas (sin three ni React, para poder probarla).
 * Puntos como [x, y, z] en metros, a ras de suelo.
 */
export type P3 = [number, number, number];

const SEP_COLA = 0.8;
const GIRO_COLA = 7; // a partir de la 8.ª persona la fila gira 90° hacia −X

/** Como `posicionCola`, pero escribe x y z en `out` (sin crear objetos, para usar en cada fotograma). */
export function posicionColaXZ(indice: number, out: { x: number; z: number }): { x: number; z: number } {
  const { x, z } = PUNTOS.ventanilla;
  const z0 = z + 1.2;
  if (indice < GIRO_COLA) {
    out.x = x;
    out.z = z0 + indice * SEP_COLA;
  } else {
    out.x = x - (indice - GIRO_COLA + 1) * SEP_COLA;
    out.z = z0 + (GIRO_COLA - 1) * SEP_COLA;
  }
  return out;
}

/** Hueco `indice` de la cola (0 = la siguiente en pedir), en fila hacia +Z desde la ventanilla. */
export function posicionCola(indice: number): P3 {
  const { x, z } = posicionColaXZ(indice, { x: 0, z: 0 });
  return [x, 0, z];
}

/** Puertas de los edificios, la Diagonal (por el camino de x = −7) y el borde sur de la plaza. */
export const BORDES: P3[] = [
  [-17.6, 0, 5],
  [17.6, 0, 5],
  [-3, 0, 20.5],
  [-7, 0, -20.5],
  [3, 0, 20.5],
];

/** Recorrido de alguien que solo pasa por la plaza: de un edificio al otro o desde la Diagonal. */
export function rutaTranseunte(semilla: number): P3[] {
  const r = mulberry32(semilla * 2654435761 + 7);
  const j = (a: number) => (r() * 2 - 1) * a;
  const tipo = Math.floor(r() * 5);
  let ruta: P3[];
  switch (tipo) {
    case 0: // de un edificio al otro por el camino central
      ruta = [[-17.6, 0, 5 + j(1.1)], [17.6, 0, 5 + j(1.1)]];
      break;
    case 1: { // desde la Diagonal hasta el borde sur, rodeando la cola por el oeste
      const x = -7 + j(1);
      ruta = [[x, 0, -20.5], [x, 0, 5 + j(1)], [-4.5 + j(0.8), 0, 12], [-3 + j(1.2), 0, 20.5]];
      break;
    }
    case 2: { // desde la Diagonal hasta uno de los edificios
      const x = -7 + j(1);
      const lado = r() < 0.5 ? -1 : 1;
      ruta = [[x, 0, -20.5], [x, 0, 5 + j(0.9)], [lado * 17.6, 0, 5 + j(1)]];
      break;
    }
    case 3: // por la acera de la Diagonal
      ruta = [[-32, 0, -21.3 + j(0.5)], [32, 0, -21.3 + j(0.5)]];
      break;
    default: // del borde sur al edificio del este
      ruta = [[3 + j(1), 0, 20.5], [6 + j(1.5), 0, 8 + j(1)], [17.6, 0, 5 + j(1)]];
  }
  return r() < 0.5 ? ruta.reverse() : ruta;
}

/** Tras comprar, algo más de un tercio se sienta en un banco; el resto se marcha. */
export function destinoTrasCompra(id: number): 'banco' | 'marcha' {
  return mulberry32(id * 7919 + 13)() < 0.35 ? 'banco' : 'marcha';
}

/** Tres asientos por banco, un poco por delante del respaldo, mirando hacia donde mira el banco. */
export const ASIENTOS: { x: number; z: number; giro: number }[] = BANCOS.flatMap(([bx, bz, g]) =>
  [-0.55, 0, 0.55].map((dx) => {
    const dz = 0.08;
    return {
      x: bx + dx * Math.cos(g) + dz * Math.sin(g),
      z: bz - dx * Math.sin(g) + dz * Math.cos(g),
      giro: g,
    };
  }),
);
