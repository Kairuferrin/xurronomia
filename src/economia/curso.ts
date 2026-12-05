import { DATOS } from '../datos/datos';
import type { EscenarioId } from '../datos/tipos';
import { equipoPorDefecto } from '../sim/capacidad';
import { simularDia } from '../sim/motor';
import { gastosFijosMes } from './modelo';

export type TipoDia = Extract<EscenarioId, 'normal' | 'lluvia' | 'calor' | 'examenes' | 'lanzamiento'>;
export const TIPOS: TipoDia[] = ['normal', 'lluvia', 'calor', 'examenes', 'lanzamiento'];

export interface MesCurso {
  id: string;
  nombre: string;
  aprendiendo: boolean;
  dias: Record<TipoDia, number>;
  vendidas: number;
  perdidas: number;
  margen: number;
  fijos: number;
  beneficio: number;
  acumulado: number;
}

export interface Curso {
  meses: MesCurso[];
  beneficio: number;
  vendidas: number;
  perdidas: number;
  inversor: number;
  socio: number;
  /** beneficio del curso si los 200 días fueran "día normal" (lo que enseña el plan) */
  beneficioPlan: number;
  /** mes en que el acumulado es más bajo y su valor (para ver si el colchón aguanta) */
  peorAcumulado: { mes: string; valor: number };
  /** meses lectivos que tarda el inversor en recuperar su aportación con el ritmo medio del curso */
  mesesRecuperacion: number | null;
}

export interface OpcionesCurso {
  personas?: 1 | 2 | 3 | 4;
  formacionPrevia?: boolean;
}

/** Días lectivos de cada tipo en un mes: lluvia de AEMET (días naturales → lectivos), el resto, normales. */
export function diasDelMes(m: (typeof DATOS.curso.meses)[number]): Record<TipoDia, number> {
  const lectivos = DATOS.negocio.diasMes.valor;
  const lluvia = Math.round(((m.lluviaMes * lectivos) / 30) * 10) / 10;
  const calor = m.calor.valor;
  const examenes = m.examenes.valor;
  const lanzamiento = m.lanzamiento;
  const normal = Math.max(0, Math.round((lectivos - lluvia - calor - examenes - lanzamiento) * 10) / 10);
  return { normal, lluvia, calor, examenes, lanzamiento };
}

/** Un curso (septiembre–junio) día a día por tipo, con la simulación de cada tipo de día. */
export function simularCurso({ personas = 2, formacionPrevia = true }: OpcionesCurso = {}): Curso {
  const equipo = equipoPorDefecto(personas);
  const cache = new Map<string, ReturnType<typeof simularDia>>();
  const dia = (tipo: TipoDia, aprendiendo: boolean) => {
    const k = `${tipo}-${aprendiendo}`;
    if (!cache.has(k)) cache.set(k, simularDia(DATOS.escenarios.find((e) => e.id === tipo)!, equipo, { aprendizaje: aprendiendo }));
    return cache.get(k)!;
  };
  const fijos = gastosFijosMes();
  const nAprendiendo = formacionPrevia ? 0 : DATOS.curso.mesesAprendizaje.valor;
  let acumulado = 0;
  const meses = DATOS.curso.meses.map((m, i): MesCurso => {
    const aprendiendo = i < nAprendiendo;
    const dias = diasDelMes(m);
    let vendidas = 0, perdidas = 0, margen = 0;
    for (const t of TIPOS) {
      const r = dia(t, aprendiendo);
      vendidas += dias[t] * r.vendidas;
      perdidas += dias[t] * r.perdidas;
      margen += dias[t] * r.margen;
    }
    const beneficio = margen - fijos;
    acumulado += beneficio;
    return { id: m.id, nombre: m.nombre, aprendiendo, dias, vendidas, perdidas, margen, fijos, beneficio, acumulado };
  });
  const beneficio = acumulado;
  const N = DATOS.negocio;
  const normal = dia('normal', false);
  const beneficioPlan = (normal.margen * N.diasMes.valor - fijos) * meses.length;
  const peor = meses.reduce((a, m) => (m.acumulado < a.acumulado ? m : a), meses[0]);
  return {
    meses,
    beneficio,
    vendidas: meses.reduce((a, m) => a + m.vendidas, 0),
    perdidas: meses.reduce((a, m) => a + m.perdidas, 0),
    inversor: beneficio * N.partInversor.valor,
    socio: (beneficio * (1 - N.partInversor.valor)) / N.socios.valor,
    beneficioPlan,
    peorAcumulado: { mes: peor.nombre, valor: Math.min(0, peor.acumulado) },
    mesesRecuperacion: beneficio > 0 ? N.inversionInversor.valor / ((beneficio * N.partInversor.valor) / meses.length) : null,
  };
}
