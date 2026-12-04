import { DATOS } from '../datos/datos';

const N = DATOS.negocio;

/** Margen por venta (IVA incl. de entrada). El food cost se fija en € sobre el precio de lista. */
export function margenPorVenta(precioCobradoConIva: number, precioListaConIva: number = precioCobradoConIva): number {
  const iva = 1 + N.iva.valor;
  return precioCobradoConIva / iva - (N.foodCost.valor * precioListaConIva) / iva - N.envase.valor - N.datafono.valor;
}

export function gastosFijosMes(): number {
  return DATOS.gastosFijos.partidas.reduce((a, p) => a + p.dato.valor, 0);
}

export function puntoEquilibrio(margen: number): number {
  return Math.ceil(gastosFijosMes() / (N.diasMes.valor * margen));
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

export function planMensual(racionesDia: number, margen: number): PlanMensual {
  const ventasMes = racionesDia * N.diasMes.valor;
  const margenMes = ventasMes * margen;
  const beneficio = margenMes - gastosFijosMes();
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
