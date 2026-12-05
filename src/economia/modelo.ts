import { DATOS } from '../datos/datos';
import type { EscenarioDef, EscenarioId } from '../datos/tipos';

const N = DATOS.negocio;

/** Margen por venta (IVA incl. de entrada). El food cost se fija en € sobre el precio de lista. */
export function margenPorVenta(
  precioCobradoConIva: number,
  precioListaConIva: number = precioCobradoConIva,
  foodCost: number = N.foodCost.valor,
): number {
  const iva = 1 + N.iva.valor;
  return precioCobradoConIva / iva - (foodCost * precioListaConIva) / iva - N.envase.valor - N.datafono.valor;
}

/** Valores del panel "qué pasaría si…" que sustituyen partidas de gastos fijos. */
export interface AjustesFijos {
  canon?: number;
  butano?: number;
}

/** Valor de una partida de gastos fijos, con el ajuste del panel si lo hay. */
export function valorPartida(nombre: string, valor: number, aj: AjustesFijos = {}): number {
  if (nombre === 'Canon UB' && aj.canon !== undefined) return aj.canon;
  if (nombre === 'Butano' && aj.butano !== undefined) return aj.butano;
  return valor;
}

export function gastosFijosMes(aj: AjustesFijos = {}): number {
  return DATOS.gastosFijos.partidas.reduce((a, p) => a + valorPartida(p.nombre, p.dato.valor, aj), 0);
}

export function puntoEquilibrio(margen: number, fijos: number = gastosFijosMes()): number {
  return Math.ceil(fijos / (N.diasMes.valor * margen));
}

export interface PlanMensual {
  ventasMes: number;
  margenMes: number;
  beneficio: number;
  inversorMes: number;
  socioMes: number;
  mesesRecuperacionInversor: number | null;
  mesesGenerarInversion: number | null;
}

export function planMensual(racionesDia: number, margen: number, fijos: number = gastosFijosMes()): PlanMensual {
  const ventasMes = racionesDia * N.diasMes.valor;
  const margenMes = ventasMes * margen;
  const beneficio = margenMes - fijos;
  const inversorMes = beneficio * N.partInversor.valor;
  const socioMes = (beneficio * (1 - N.partInversor.valor)) / N.socios.valor;
  const positivo = beneficio > 0;
  return {
    ventasMes,
    margenMes,
    beneficio,
    inversorMes,
    socioMes,
    mesesRecuperacionInversor: positivo ? N.inversionInversor.valor / inversorMes : null,
    mesesGenerarInversion: positivo ? N.inversionInversor.valor / beneficio : null,
  };
}

export function eurHoraSocio(socioMes: number, personasPorTurno: number): number {
  const horas = (N.horasAperturaDia.valor * N.diasMes.valor * personasPorTurno) / N.socios.valor;
  return socioMes / horas;
}

/** Coste mensual de la campaña −20 % de la última media hora (margen perdido en esas ventas). */
export function costeDescuentoFinalMes(racionesDia: number = DATOS.escenarios[0].racionesDia.valor, ticket: number = N.ticketMedio.valor): number {
  const { horas, valores } = DATOS.curvaHoraria;
  const total = valores.reduce((a, v) => a + v, 0);
  let enVentanas = 0;
  for (const [ini, fin] of DATOS.descuentoFinal.ventanas) {
    const h = Math.floor(ini / 60);
    const i = horas.indexOf(h);
    if (i < 0) continue;
    enVentanas += (valores[i] / total) * racionesDia * ((fin - ini) / 60);
  }
  const perdida = margenPorVenta(ticket) - margenPorVenta(ticket * (1 - DATOS.descuentoFinal.pct), ticket);
  return enVentanas * N.diasMes.valor * perdida;
}

/** Lo que el store guarda del plan: escenario y ajustes del panel (null = valor de DATOS). */
export interface EntradasPlan {
  escenarioId: EscenarioId;
  planRaciones: number | null;
  planTicket: number | null;
  planFoodCost: number | null;
  planCanon: number | null;
  planButano: number | null;
}

export interface PlanActual {
  esc: EscenarioDef;
  raciones: number;
  ticket: number;
  foodCost: number;
  canon: number;
  butano: number;
  /** coste extra por venta del escenario (chocolate y vaso con lluvia), ya restado del margen */
  extraCosteVenta: number;
  margen: number;
  fijos: number;
  equilibrio: number;
  plan: PlanMensual;
  /** solo en Lanzamiento: un único día, no un mes */
  campana: { regalos: number; coste: number } | null;
}

const partida = (nombre: string) => DATOS.gastosFijos.partidas.find((p) => p.nombre === nombre)!.dato.valor;

/**
 * Números del plan con todos los ajustes del panel y el escenario. Es la única fuente para
 * "qué pasaría si…", Números, "Hoy, en directo", el resumen del día y las fichas.
 * No incluye el −20 % de la última media hora (solo lo aplica la simulación).
 */
export function planActual(e: EntradasPlan): PlanActual {
  const esc = DATOS.escenarios.find((x) => x.id === e.escenarioId) ?? DATOS.escenarios[0];
  const raciones = e.planRaciones ?? esc.racionesDia.valor;
  const ticket = e.planTicket ?? N.ticketMedio.valor;
  const foodCost = e.planFoodCost ?? N.foodCost.valor;
  const canon = e.planCanon ?? partida('Canon UB');
  const butano = e.planButano ?? partida('Butano');
  const extraCosteVenta = esc.extraCosteVenta;
  const margen = margenPorVenta(ticket, ticket, foodCost) - extraCosteVenta;
  const fijos = gastosFijosMes({ canon, butano });
  return {
    esc, raciones, ticket, foodCost, canon, butano, extraCosteVenta, margen, fijos,
    equilibrio: puntoEquilibrio(margen, fijos),
    plan: planMensual(raciones, margen, fijos),
    campana: esc.regalos > 0 ? { regalos: esc.regalos, coste: esc.regalos * DATOS.lanzamiento.costeRegalo.valor } : null,
  };
}
