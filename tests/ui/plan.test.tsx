import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useXurro, xurro } from '../../src/estado/store';
import { equipoPorDefecto } from '../../src/sim/capacidad';
import { fichas } from '../../src/ui/fichas';
import { PanelDirecto } from '../../src/ui/PanelDirecto';
import { PanelQueSiPasaria } from '../../src/ui/PanelQueSiPasaria';
import { ResumenDia } from '../../src/ui/ResumenDia';
import { Numeros } from '../../src/ui/secciones/Numeros';

beforeEach(() => {
  xurro().setEscenario('normal');
  xurro().setEquipo(equipoPorDefecto(2));
  xurro().setAprendizaje(false);
  useXurro.setState({ planRaciones: null, planTicket: null, planFoodCost: null, planCanon: null, planButano: null });
  xurro().reiniciarDia();
});
afterEach(cleanup);

describe('el plan es el mismo en todos los paneles', () => {
  it('"Hoy, en directo" usa el food cost del panel', () => {
    xurro().setPlan({ foodCost: 0.28 });
    render(<PanelDirecto />);
    expect(screen.getByText(/Punto de equilibrio: 45/)).toBeInTheDocument();
  });

  it('el resumen del día usa el canon del panel', () => {
    xurro().setPlan({ canon: 0 });
    xurro().saltarA(1170);
    render(<ResumenDia />);
    expect(screen.getByText(/las 31 raciones del equilibrio/)).toBeInTheDocument();
  });

  it('con lluvia el margen baja 0,28 € en el panel y en Números, con nota', () => {
    xurro().setEscenario('lluvia');
    render(<Numeros />);
    expect(screen.getByTestId('margen')).toHaveTextContent('1,85 €');
    expect(screen.getAllByText(/chocolate/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Margen: 1,85 €/)).toBeInTheDocument();
  });

  it('la ficha Equipo usa el plan con ajustes', () => {
    const antes = fichas.equipo().filas.slice(-1)[0].valor;
    xurro().setPlan({ canon: 0 });
    expect(fichas.equipo().filas.slice(-1)[0].valor).not.toBe(antes);
  });

  it('slider de butano: cambia los gastos fijos y se reinicia con el escenario', () => {
    render(<PanelQueSiPasaria />);
    expect(screen.getByTestId('equilibrio')).toHaveTextContent('40');
    fireEvent.change(screen.getByLabelText('Butano'), { target: { value: '800' } });
    expect(xurro().planButano).toBe(800);
    expect(screen.getByTestId('equilibrio')).toHaveTextContent('50');
    xurro().setEscenario('normal');
    expect(xurro().planButano).toBeNull();
  });
});

describe('Lanzamiento: coste de la campaña en vez de "si todo el mes fuera así"', () => {
  it('panel qué pasaría si', () => {
    xurro().setEscenario('lanzamiento');
    render(<PanelQueSiPasaria />);
    expect(screen.queryByTestId('beneficio')).toBeNull();
    expect(screen.getByTestId('campana')).toHaveTextContent('15 €');
    expect(screen.getByTestId('seguidores')).toHaveTextContent('150');
  });

  it('resumen del día: coste de la campaña y regalados simulados', () => {
    xurro().setEscenario('lanzamiento');
    xurro().saltarA(1170);
    render(<ResumenDia />);
    expect(screen.queryByText(/Beneficio mensual/)).toBeNull();
    expect(screen.getByTestId('resumen-plan')).toHaveTextContent(/Coste de la campaña: 15 €/);
    expect(screen.getByTestId('resumen-plan')).toHaveTextContent(/Seguidores nuevos: 150/);
    expect(screen.getByTestId('resumen-sim')).toHaveTextContent(/Regalados: \d+ \(coste: \d+ €\)/);
  });
});

describe('Resumen del día: explicación plan frente a simulación', () => {
  it('explica abandonos, −20 % y diferencia con el plan', () => {
    xurro().setEscenario('mucha-afluencia');
    xurro().saltarA(1170);
    const s = xurro().snapshot;
    render(<ResumenDia />);
    const txt = screen.getByTestId('resumen-explicacion').textContent!;
    expect(txt).toMatch(new RegExp(`${220 - s.vendidas} raciones menos que el plan`));
    expect(txt).toMatch(new RegExp(`${s.perdidas} se perdieron`));
    expect(txt).toMatch(/10 personas/);
    expect(txt).toMatch(new RegExp(`${s.vendidasDescuento} se vendieron con el −20 %`));
  });

  it('con lluvia dice que se regaló el chocolate', () => {
    xurro().setEscenario('lluvia');
    xurro().saltarA(1170);
    render(<ResumenDia />);
    expect(screen.getByTestId('resumen-explicacion')).toHaveTextContent(/chocolate/);
  });
});
