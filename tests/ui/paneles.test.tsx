import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('react-leaflet', async () => (await import('../mapa/mockLeaflet')).mockLeaflet);
import App from '../../src/App';
import { DATOS } from '../../src/datos/datos';
import { xurro } from '../../src/estado/store';
import * as webgl from '../../src/escena/webgl';
import { equipoPorDefecto } from '../../src/sim/capacidad';
import { Etiqueta } from '../../src/ui/Etiqueta';
import { PanelDirecto } from '../../src/ui/PanelDirecto';
import { PanelEscenario } from '../../src/ui/PanelEscenario';
import { ResumenDia } from '../../src/ui/ResumenDia';

beforeEach(() => {
  xurro().setEscenario('normal');
  xurro().setEquipo(equipoPorDefecto(2));
  xurro().setAprendizaje(false);
  xurro().setVelocidad(5);
  xurro().reiniciarDia();
  xurro().seleccionar(null);
  xurro().abrirSeccion(null);
  xurro().terminarIntro();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('interfaz', () => {
  it('Etiqueta pone la nota en el title', () => {
    render(<Etiqueta fuente="supuesto" nota="pendiente de entrevista" />);
    expect(screen.getByText('supuesto')).toHaveAttribute('title', 'pendiente de entrevista');
  });

  it('PanelEscenario cambia escenario, salta a hora punta y a las 16:00', async () => {
    const user = userEvent.setup();
    render(<PanelEscenario />);
    for (const e of DATOS.escenarios) expect(screen.getByRole('button', { name: e.nombre })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Lluvia' }));
    expect(xurro().escenarioId).toBe('lluvia');
    await user.click(screen.getByRole('button', { name: /Hora punta/ }));
    expect(xurro().minuto).toBe(715);
    await user.click(screen.getByRole('button', { name: '16:00' }));
    expect(xurro().minuto).toBe(960);
  });

  it('PanelDirecto muestra ventas y equilibrio', () => {
    xurro().saltarA(1170);
    render(<PanelDirecto />);
    expect(screen.getByTestId('vendidas')).toHaveTextContent('150');
    expect(screen.getByText(/equilibrio/i)).toBeInTheDocument();
    expect(screen.getAllByText('supuesto').length).toBeGreaterThan(0);
  });

  it('ResumenDia compara plan y simulación', () => {
    xurro().saltarA(1170);
    render(<ResumenDia />);
    expect(screen.getByTestId('resumen-plan')).toHaveTextContent('150');
    expect(screen.getByTestId('resumen-sim')).toHaveTextContent('150');
    expect(within(screen.getByTestId('resumen-plan')).getAllByText(/^(proyecto|derivado|supuesto)$/).length).toBeGreaterThan(0);
  });

  it('sin WebGL muestra el aviso y mantiene la barra', () => {
    vi.spyOn(webgl, 'soportaWebGL').mockReturnValue(false);
    render(<App />);
    expect(screen.getByText(/no puede mostrar el 3D/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Números' })).toBeInTheDocument();
  });
});
