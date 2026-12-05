import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DATOS } from '../../src/datos/datos';
import { xurro } from '../../src/estado/store';
import { distanciaM } from '../../src/mapa/distancia';
import { Carta } from '../../src/ui/secciones/Carta';
import { Competencia } from '../../src/ui/secciones/Competencia';
import { Equipo } from '../../src/ui/secciones/Equipo';
import { Fuentes } from '../../src/ui/secciones/Fuentes';
import { Marketing } from '../../src/ui/secciones/Marketing';
import { Riesgos } from '../../src/ui/secciones/Riesgos';
import { Ubicacion } from '../../src/ui/secciones/Ubicacion';

const comp = (n: string) => DATOS.competidores.find((c) => c.nombre.includes(n))!;
beforeEach(() => xurro().setEscenario('normal'));
afterEach(cleanup);

describe('distanciaM', () => {
  it('Paul a unos 200 m', () => {
    const d = distanciaM(DATOS.facultad.ubicacion, comp('Paul'));
    expect(d).toBeGreaterThan(150);
    expect(d).toBeLessThan(250);
  });
});

describe('secciones de lectura', () => {
  it('Competencia no inventa precios ni menciona crepes', () => {
    const { container } = render(<Competencia />);
    expect(screen.getAllByText('pendiente').length).toBeGreaterThan(0);
    expect(screen.getByText(/ninguna churrería/i)).toBeInTheDocument();
    expect(screen.getAllByText(/en línea recta/).length).toBe(DATOS.competidores.length);
    expect(container.textContent).not.toMatch(/crep/i);
  });

  it('Riesgos: 9 riesgos y el botón de escenario cierra la sección', async () => {
    const user = userEvent.setup();
    const { container } = render(<Riesgos />);
    expect(screen.getAllByRole('listitem')).toHaveLength(9);
    expect(screen.getAllByText(/Coste: pendiente/)).toHaveLength(2);
    expect(container.textContent).not.toMatch(/crep/i);
    xurro().abrirSeccion('riesgos');
    await user.click(screen.getByRole('button', { name: /Ver escenario: Lluvia/ }));
    expect(xurro().escenarioId).toBe('lluvia');
    expect(xurro().seccion).toBeNull();
  });

  it('Fuentes: créditos, leyenda y supuestos generados de DATOS', () => {
    const { container } = render(<Fuentes />);
    expect(screen.getByText(/OpenStreetMap/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/crep/i);
    expect(container.textContent).toMatch(/Qamarero/);
    expect(container.textContent).toMatch(/Wallapop/);
    expect(container.textContent).toMatch(/Informe de Gestió 2023/);
    expect(container.textContent).toMatch(/pendiente de entrevista|Segunda ronda/);
    expect(screen.getByTestId('entrevista')).toHaveTextContent(/cambrera de 1 kg/);
  });

  it('Carta: precios de lista y −5 % UB solo informativo', () => {
    render(<Carta />);
    expect(screen.getByText('Ración + chocolate')).toBeInTheDocument();
    expect(screen.getByText(/5 %/)).toBeInTheDocument();
    expect(screen.getByText(/4,50 €/)).toBeInTheDocument();
  });

  it('Equipo: €/h por 1 a 4 personas', () => {
    render(<Equipo />);
    expect(screen.getByTestId('eurh-2')).toHaveTextContent('12,5');
    expect(screen.getByTestId('eurh-3')).toHaveTextContent('8,3');
    expect(screen.getAllByTestId(/eurh-/)).toHaveLength(4);
  });

  it('Ubicación y Marketing se renderizan', () => {
    render(<><Ubicacion /><Marketing /></>);
    expect(screen.getByTestId('embudo')).toHaveTextContent(/9\.000.*6\.300.*3\.150.*158/);
    expect(screen.getByText(/Cotización del día/)).toBeInTheDocument();
  });
});
