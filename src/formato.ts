const MENOS = '−';

function numero(n: number, min: number, max: number): string {
  const s = new Intl.NumberFormat('es-ES', {
    // 'always' fuerza el separador también en 4 cifras (es-ES lo omite por defecto); falta en los tipos de TS.
    useGrouping: 'always' as unknown as boolean,
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  }).format(n);
  return s.replace('-', MENOS);
}

export function fmtEur(n: number, decimales: 0 | 2 = 0): string {
  return `${numero(n, decimales, decimales)} €`;
}

export function fmtNum(n: number, decimales = 0): string {
  return numero(n, decimales, decimales);
}

/** Porcentaje con hasta `maxDecimales` decimales y sin ceros superfluos: "20 %", "2,3 %". */
export function fmtPct(n: number, maxDecimales = 1): string {
  return `${numero(n * 100, 0, maxDecimales)} %`;
}

/** Hora del reloj "hh:mm"; los minutos fraccionarios se truncan (479,7 → "07:59", nunca "07:60"). */
export function fmtHora(minuto: number): string {
  const t = Math.floor(minuto);
  const h = Math.floor(t / 60);
  const m = t % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
