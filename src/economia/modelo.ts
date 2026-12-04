import { DATOS } from '../datos/datos';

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

/** `canon` sustituye la partida «Canon UB» (override del panel). */
export function gastosFijosMes(canon?: number): number {
  return DATOS.gastosFijos.partidas.reduce(
    (a, p) => a + (canon !== undefined && p.nombre === 'Canon UB' ? canon : p.dato.valor),
    0,
  );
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
