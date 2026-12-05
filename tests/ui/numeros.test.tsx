import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useXurro, xurro } from '../../src/estado/store';
import { equipoPorDefecto } from '../../src/sim/capacidad';
import { PanelQueSiPasaria } from '../../src/ui/PanelQueSiPasaria';
import { Numeros } from '../../src/ui/secciones/Numeros';

beforeEach(() => {
  xurro().setEscenario('normal');
  xurro().setEquipo(equipoPorDefecto(2));
  useXurro.setState({ planRaciones: null, planTicket: null, planFoodCost: null, planCanon: null });
});
afterEach(cleanup);

describe('PanelQueSiPasaria', () => {
  it('recalcula con los sliders', () => {
    render(<PanelQueSiPasaria />);
    expect(screen.getByTestId('equilibrio')).toHaveTextContent('40');
    expect(screen.getByTestId('beneficio')).toHaveTextContent('4.682 €');
    const rac = screen.getByLabelText('Raciones al día');
    fireEvent.change(rac, { target: { value: '30' } });
    expect(screen.getByTestId('beneficio')).toHaveTextContent('−424 €');
    fireEvent.change(rac, { target: { value: '0' } });
    expect(screen.getByTestId('recuperacion')).toHaveTextContent('No recupera la inversión');
    fireEvent.change(rac, { target: { value: '600' } });
    expect(screen.getByText(/con este equipo, el máximo es 379/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Ticket medio'), { target: { value: '3' } });
    expect(screen.getByTestId('margen')).toHaveTextContent('1,98 €');
  });

  it('recuperación a 150 raciones y overrides locales', () => {
    render(<PanelQueSiPasaria />);
    expect(screen.getByTestId('recuperacion')).toHaveTextContent('≈ 20 meses lectivos (≈ 2,0 cursos)');
    expect(screen.getByText(/El −20 % de la última media hora del día \(18:30–19:00\) no está incluido/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Canon UB'), { target: { value: '0' } });
    expect(screen.getByTestId('beneficio')).toHaveTextContent('5.082 €');
    fireEvent.change(screen.getByLabelText('Food cost'), { target: { value: '30' } });
    expect(screen.getByTestId('margen')).toHaveTextContent('1,84 €');
  });

  it('personas por turno cambia el equipo', () => {
    render(<PanelQueSiPasaria />);
    fireEvent.change(screen.getByLabelText('Personas por turno'), { target: { value: '3' } });
    expect(xurro().equipo.length).toBe(3);
  });
});

describe('Numeros', () => {
  it('refleja los overrides del panel', () => {
    render(<Numeros />);
    expect(screen.getByText('1.700 €')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Canon UB'), { target: { value: '0' } });
    expect(screen.getByText('1.300 €')).toBeInTheDocument();
    expect(screen.getByText(/1\.300 € ÷ \(20 días × 2,13 €\) = 31 raciones/)).toBeInTheDocument();
  });

  it('muestra inversión, aviso y penetración', () => {
    render(<Numeros />);
    expect(screen.getByText(/19\.142 €/)).toBeInTheDocument();
    expect(screen.getByText(/no es lo que tarda el inversor/i)).toBeInTheDocument();
    expect(screen.getByText(/2,3 %/)).toBeInTheDocument();
  });
});
