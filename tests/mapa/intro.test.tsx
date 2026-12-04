import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('react-leaflet', async () => (await import('./mockLeaflet')).mockLeaflet);
import App from '../../src/App';
import * as webgl from '../../src/escena/webgl';
import { xurro } from '../../src/estado/store';

beforeEach(() => {
  vi.spyOn(webgl, 'soportaWebGL').mockReturnValue(false);
  localStorage.clear();
  xurro().abrirMapa();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('mapa de entrada', () => {
  it('primera visita: muestra el mapa y "Saltar intro" termina la intro', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('button', { name: /Entrar en la churrería/ })).toBeInTheDocument();
    expect(screen.getByText(/Entre los edificios 690 y 696/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Saltar intro/ }));
    expect(xurro().introVista).toBe(true);
    expect(localStorage.getItem('xurronomia.introVista')).toBe('1');
  });

  it('"Entrar en la churrería" también termina la intro', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Entrar en la churrería/ }));
    expect(xurro().introVista).toBe(true);
  });

  it('con localStorage bloqueado la app sigue funcionando', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqueado'); });
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('button', { name: /Saltar intro/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Saltar intro/ }));
    expect(xurro().introVista).toBe(true);
  });

  it('"Ver en el mapa" reabre el mapa', async () => {
    const user = userEvent.setup();
    xurro().terminarIntro();
    xurro().abrirSeccion('ubicacion');
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Ver en el mapa/ }));
    expect(xurro().introVista).toBe(false);
    expect(screen.getByRole('button', { name: /Saltar intro/ })).toBeInTheDocument();
  });

  it('con la intro ya vista no se monta el mapa', () => {
    xurro().terminarIntro();
    render(<App />);
    expect(screen.queryByRole('button', { name: /Saltar intro/ })).not.toBeInTheDocument();
  });

  it('el reloj no avanza mientras se ve el mapa', async () => {
    const m0 = xurro().minuto;
    render(<App />);
    await new Promise((r) => setTimeout(r, 120));
    expect(xurro().minuto).toBe(m0);
  });
});
