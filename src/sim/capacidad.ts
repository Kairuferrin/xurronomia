import { DATOS } from '../datos/datos';

export type Puesto = 'freir' | 'cobrar' | 'emplatar' | 'apoyo';
/** Un array de puestos por persona. */
export type Equipo = Puesto[][];

export interface Capacidad {
  freidoraHora: number;
  atencionHora: number;
  totalHora: number;
  cuello: 'freidora' | 'atencion';
}

const C = DATOS.capacidad;

const NOMBRE: Record<Puesto, string> = { freir: 'freír', cobrar: 'cobrar', emplatar: 'emplatar', apoyo: 'apoyo' };

export function equipoPorDefecto(n: 1 | 2 | 3 | 4): Equipo {
  switch (n) {
    case 1: return [['freir', 'cobrar', 'emplatar']];
    case 2: return [['freir'], ['cobrar', 'emplatar']];
    case 3: return [['freir'], ['cobrar'], ['emplatar']];
    case 4: return [['freir'], ['cobrar'], ['emplatar'], ['apoyo']];
  }
}

/** Devuelve un error en español o null si el equipo es válido. */
export function validarEquipo(e: Equipo): string | null {
  const dentro = C.maxDentro.valor;
  if (e.length === 0) return 'Hace falta al menos una persona.';
  if (e.length > dentro + 1) return `Como mucho caben ${dentro} personas dentro y 1 fuera.`;
  for (let i = 0; i < e.length; i++) {
    const p = e[i];
    if (p.length === 0) return `La persona ${i + 1} no tiene ningún puesto.`;
    if (i >= dentro && p.some((x) => x !== 'apoyo'))
      return `Dentro solo caben ${dentro} personas: la ${i + 1}.ª está fuera y solo puede hacer apoyo.`;
    if (i < dentro && p.includes('apoyo'))
      return `El apoyo lo hace la persona de fuera (la ${dentro + 1}.ª), no alguien de dentro.`;
  }
  const todos = e.flat();
  for (const x of new Set(todos))
    if (todos.filter((y) => y === x).length > 1) return `El puesto «${NOMBRE[x]}» está repetido.`;
  for (const x of ['freir', 'cobrar', 'emplatar'] as Puesto[])
    if (!todos.includes(x)) return `Alguien tiene que ${NOMBRE[x]}.`;
  return null;
}

export function capacidadHora(e: Equipo, opts: { aprendizaje?: boolean } = {}): Capacidad {
  const fa = opts.aprendizaje ? C.factorAprendizaje.valor : 1;

  const quienFrie = e.find((p) => p.includes('freir'));
  let freidoraHora = 0;
  if (quienFrie) {
    const minCarga = C.minPorCarga.valor * fa;
    freidoraHora = ((C.churrosPorCarga.valor / minCarga) * 60) / C.churrosPorRacion.valor / (1 - C.pctSinGluten.valor);
    if (quienFrie.some((x) => x !== 'freir' && x !== 'apoyo')) freidoraHora *= C.factorFreirMultitarea.valor;
  }

  const apoyo = e.some((p) => p.includes('apoyo')) ? C.factorApoyo.valor : 1;
  const tasas = e
    .filter((p) => p.includes('cobrar') || p.includes('emplatar'))
    .map((p) => {
      const seg = ((p.includes('cobrar') ? C.segCobrar.valor : 0) + (p.includes('emplatar') ? C.segEmplatar.valor : 0)) * apoyo * fa;
      return 3600 / seg;
    });
  const atencionHora = tasas.length ? Math.min(...tasas) : 0;

  const totalHora = Math.min(freidoraHora, atencionHora);
  return { freidoraHora, atencionHora, totalHora, cuello: freidoraHora <= atencionHora ? 'freidora' : 'atencion' };
}
