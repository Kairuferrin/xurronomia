import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DATOS } from '../../src/datos/datos';
import { diasDelMes, simularCurso, TIPOS } from '../../src/economia/curso';
import { Curso } from '../../src/ui/secciones/Curso';

describe('curso entero', () => {
  afterEach(cleanup);
  it('cada mes tiene 20 días lectivos y la lluvia sale de AEMET × 20/30', () => {
    for (const m of DATOS.curso.meses) {
      const d = diasDelMes(m);
      expect(TIPOS.reduce((a, t) => a + d[t], 0)).toBeCloseTo(20, 9);
    }
    expect(diasDelMes(DATOS.curso.meses[0]).lluvia).toBe(3.5); // 5,2 × 20/30
  });
  it('10 meses; el curso gana menos que si todos los días fueran normales', () => {
    const c = simularCurso();
    expect(c.meses).toHaveLength(10);
    expect(c.beneficio).toBeGreaterThan(0);
    expect(c.beneficio).toBeLessThan(c.beneficioPlan);
    expect(c.meses[c.meses.length - 1].acumulado).toBeCloseTo(c.beneficio, 6);
    expect(c.inversor).toBeCloseTo(c.beneficio * 0.2, 6);
  });
  it('sin formación en verano se pierden más ventas en los 3 primeros meses', () => {
    const con = simularCurso();
    const sin = simularCurso({ formacionPrevia: false });
    expect(sin.meses.filter((m) => m.aprendiendo)).toHaveLength(3);
    expect(sin.perdidas).toBeGreaterThan(con.perdidas);
    expect(sin.beneficio).toBeLessThan(con.beneficio);
  });
  it('la sección muestra beneficio, recuperación y una fila por mes', () => {
    render(<Curso />);
    expect(screen.getByTestId('curso-beneficio')).toHaveTextContent('€');
    expect(screen.getByTestId('curso-recuperacion')).toHaveTextContent(/meses lectivos/);
    expect(screen.getAllByRole('row')).toHaveLength(11);
    expect(screen.getByRole('img', { name: /Beneficio de cada mes/ })).toBeInTheDocument();
  });
  it('2 y 3 por turno venden lo mismo (límite: la freidora) y la sección lo explica; baja el €/hora', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    const user = userEvent.setup();
    expect(simularCurso({ personas: 3 }).beneficio).toBeCloseTo(simularCurso({ personas: 2 }).beneficio, 6);
    render(<Curso />);
    expect(screen.getByTestId('curso-aviso-personas')).toHaveTextContent(/freidora/);
    const antes = screen.getByTestId('curso-eurhora').textContent;
    await user.click(screen.getByRole('button', { name: '3 por turno' }));
    expect(screen.getByTestId('curso-eurhora').textContent).not.toBe(antes);
  });
});
