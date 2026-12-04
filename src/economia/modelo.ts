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
