import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { xurro, type ObjetoId } from '../../src/estado/store';
import { equipoPorDefecto } from '../../src/sim/capacidad';
import { Ficha } from '../../src/ui/Ficha';
import { fichas } from '../../src/ui/fichas';

beforeEach(() => {
  xurro().setEscenario('normal');
  xurro().setEquipo(equipoPorDefecto(2));
  xurro().seleccionar(null);
});
afterEach(cleanup);

const IDS: ObjetoId[] = ['freidora', 'freidora-sg', 'pizarra', 'caja', 'remolque', 'bombona', 'equipo', 'vaso-qr', 'toldo', 'bar-facultad'];

describe('fichas', () => {
  it('freidora sin gluten: 640 € supuesto', () => {
    expect(fichas['freidora-sg']().filas.some((f) => f.valor === '640 €' && f.fuente === 'supuesto')).toBe(true);
  });
  it('pizarra: margen de la media ración', () => {
    expect(fichas.pizarra().filas.find((f) => f.etiqueta.startsWith('Media ración'))!.valor).toMatch('0,82 €');
  });
  it('totales de remolque y bombona', () => {
    expect(fichas.remolque().filas.slice(-1)[0].valor).toBe('19.141 €');
    expect(fichas.bombona().filas.slice(-1)[0].valor).toBe('1.700 €');
  });
  it('toldo y freidora', () => {
    expect(fichas.toldo().texto).toMatch(/chocolate gratis/);
    expect(fichas.freidora().filas.some((f) => f.fuente === 'entrevista')).toBe(true);
    expect(fichas.freidora().texto).toMatch(/cuello de botella/);
  });
  it('bar de la facultad: precio pendiente', () => {
    expect(fichas['bar-facultad']().filas.some((f) => f.valor === 'pendiente')).toBe(true);
  });
  it('los 10 objetos tienen título y filas o texto', () => {
    for (const id of IDS) {
      const f = fichas[id]();
      expect(f.titulo).toBeTruthy();
      expect(f.filas.length + (f.texto ? 1 : 0)).toBeGreaterThan(0);
    }
  });
});

describe('Ficha', () => {
  it('no muestra nada sin selección', () => {
    render(<Ficha />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('caja muestra las Acciones Xurronomía', () => {
    xurro().seleccionar('caja');
    render(<Ficha />);
    expect(screen.getByText(/Acciones Xurronomía/)).toBeInTheDocument();
  });
  it('Esc, clic fuera y × la cierran', async () => {
    const user = userEvent.setup();
    xurro().seleccionar('caja');
    const { unmount } = render(<><Ficha /><p>fuera</p></>);
    await user.keyboard('{Escape}');
    expect(xurro().seleccion).toBeNull();
    unmount();
    xurro().seleccionar('caja');
    render(<><Ficha /><p>fuera</p></>);
    await user.click(screen.getByText('fuera'));
    expect(xurro().seleccion).toBeNull();
    xurro().seleccionar('caja');
    await user.click(await screen.findByRole('button', { name: 'Cerrar' }));
    expect(xurro().seleccion).toBeNull();
  });
  it('arrastrar fuera no la cierra; un clic sin movimiento sí', () => {
    xurro().seleccionar('caja');
    render(<><Ficha /><div data-testid="lienzo" /></>);
    const l = screen.getByTestId('lienzo');
    fireEvent.pointerDown(l, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(l, { clientX: 140, clientY: 100 });
    fireEvent.pointerUp(l, { clientX: 140, clientY: 100 });
    expect(xurro().seleccion).toBe('caja');
    fireEvent.pointerDown(l, { clientX: 100, clientY: 100 });
    fireEvent.pointerUp(l, { clientX: 101, clientY: 100 });
    expect(xurro().seleccion).toBeNull();
  });
});
