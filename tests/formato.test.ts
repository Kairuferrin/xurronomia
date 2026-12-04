import { describe, it, expect } from 'vitest';
import { fmtEur, fmtNum, fmtPct, fmtHora } from '../src/formato';

describe('formato', () => {
  it('fmtEur con separador de miles, decimales y signo menos tipográfico', () => {
    expect(fmtEur(4740)).toBe('4.740 €');
    expect(fmtEur(2.129, 2)).toBe('2,13 €');
    expect(fmtEur(-370.5)).toBe('−371 €');
  });
  it('fmtNum, fmtPct y fmtHora', () => {
    expect(fmtNum(6478)).toBe('6.478');
    expect(fmtPct(0.023)).toBe('2,3 %');
    expect(fmtHora(450)).toBe('07:30');
    expect(fmtHora(1170)).toBe('19:30');
  });
});
