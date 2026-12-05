import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { DATOS } from '../../src/datos/datos';
import { xurro } from '../../src/estado/store';
import { pasosVisita, VisitaGuiada } from '../../src/ui/VisitaGuiada';

describe('visita guiada', () => {
  beforeEach(() => {
    xurro().setVisita(null);
    xurro().setEscenario('normal');
    xurro().abrirSeccion(null);
  });

  it('8 pasos con cifras calculadas (sin NaN ni undefined)', () => {
    const p = pasosVisita();
    expect(p).toHaveLength(8);
    for (const x of p) expect(x.texto).not.toMatch(/NaN|undefined|Infinity/);
    expect(p[3].texto).toMatch(/−2\d\d €/); // lluvia pierde dinero
  });

  it('avanza por los pasos y cada uno prepara la escena', async () => {
    const user = userEvent.setup();
    xurro().setVisita(0);
    render(<VisitaGuiada />);
    expect(screen.getByText('Paso 1 de 8')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(xurro().minuto).toBe(DATOS.oleadas.horaPunta - 2);
    expect(xurro().velocidad).toBe(1);
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(xurro().seleccion).toBe('freidora');
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(xurro().escenarioId).toBe('lluvia');
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(xurro().seccion).toBe('numeros');
    expect(xurro().escenarioId).toBe('normal');
    await user.click(screen.getByRole('button', { name: 'Anterior' }));
    expect(xurro().seccion).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Salir' }));
    expect(xurro().visita).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Visita guiada' })).toBeNull();
  });
});
