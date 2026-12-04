import { DATOS } from '../datos/datos';
import type { EscenarioId } from '../datos/tipos';
import { fmtEur, fmtNum, fmtPct } from '../formato';
import { mulberry32 } from '../sim/rng';

/** ¿Está el minuto dentro de alguna ventana [inicio, fin)? */
export const enVentana = (minuto: number, ventanas: [number, number][]): boolean =>
  ventanas.some(([a, b]) => minuto >= a && minuto < b);

/** Porcentaje sin decimales superfluos ("20 %") a partir de fmtPct. */
export const pctCorto = (fraccion: number): string => fmtPct(fraccion).replace(',0 %', ' %');

export interface CotizacionXrn {
  valor: number;
  /** Variación respecto a la hora anterior, en fracción (0,018 = 1,8 %). */
  variacion: number;
  baja: boolean;
}

const hashTexto = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** Cotización del día: valor simulado, determinista por escenario y hora (no depende de las ventas reales). */
export function xrn(escenarioId: EscenarioId, hora: number): CotizacionXrn {
  const r = mulberry32(hashTexto(escenarioId) + Math.floor(hora) * 7919);
  const valor = 2.6 + r() * 1.2;
  const variacion = (r() - 0.5) * 0.09;
  return { valor, variacion, baja: variacion < 0 };
}

/** Líneas de la pizarra para la cotización. */
export function textoXrn(x: CotizacionXrn): string[] {
  if (x.baja) return ['XRN en mínimos: compra en el dip', `−${pctCorto(DATOS.marketing.xrn.dip.valor)} relleno del día`];
  return [`XRN ${fmtNum(x.valor, 2)} ▲ ${fmtPct(Math.abs(x.variacion))}`];
}

/** Mensaje especial de la pizarra según el escenario (lluvia, calor o exámenes). */
export function mensajePizarra(escenarioId: EscenarioId): string[] {
  const esc = DATOS.escenarios.find((e) => e.id === escenarioId);
  if (!esc) return [];
  if (esc.clima === 'lluvia') return ['Día de lluvia:', 'chocolate gratis con tu ración'];
  if (esc.cartaEspecial === 'temporada') {
    const rel = DATOS.carta.productos.find((p) => p.id === 'relleno')!;
    return ['Carta de temporada:', `churro relleno frío ${fmtEur(rel.precio.valor, 2)}`];
  }
  if (esc.cartaEspecial === 'kit-examenes') return [`Kit de exámenes ${fmtEur(DATOS.carta.kitExamenes.precio.valor, 2)}`];
  return [];
}
