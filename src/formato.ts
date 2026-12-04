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

export function fmtPct(n: number): string {
  return `${numero(n * 100, 1, 1)} %`;
}

export function fmtHora(minuto: number): string {
  const h = Math.floor(minuto / 60);
  const m = Math.round(minuto % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
