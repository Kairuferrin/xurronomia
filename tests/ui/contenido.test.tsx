import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DATOS } from '../../src/datos/datos';
import { xurro } from '../../src/estado/store';
import { fichas } from '../../src/ui/fichas';
import { churrosPorCafe } from '../../src/ui/secciones/Competencia';
import { recogerSupuestos } from '../../src/ui/secciones/Fuentes';

beforeEach(() => xurro().setEscenario('normal'));
afterEach(cleanup);

describe('Fuentes y supuestos: etiquetas en español y valores formateados', () => {
  const items = recogerSupuestos(DATOS);

  it('ninguna clave cruda ni número sin formato', () => {
    for (const it of items) {
      expect(it.ruta, it.ruta).not.toMatch(/[a-z][A-Z]/); // camelCase
      expect(it.valor, it.ruta).not.toBe('');
      expect(it.valor, it.ruta).not.toMatch(/\d\.\d{1,2}\b/); // decimal con punto
      expect(it.valor, it.ruta).not.toMatch(/\d{4,}/); // sin separador de miles
    }
  });

  it('ejemplos concretos', () => {
    const v = (re: RegExp) => items.find((i) => re.test(i.ruta))?.valor;
    expect(v(/pedidos sin gluten/)).toBe('5 %');
    expect(v(/vaso/i)).toBe('0,10 €');
    expect(v(/Freidora sin gluten/)).toBe('640 €');
    expect(v(/Curva horaria/)).toMatch(/08:00–09:00: 30 · 09:00–10:00: 10/);
    expect(v(/Canon UB/)).toBe('400 €/mes');
    expect(v(/dip/i)).toBe('10 %');
  });

  it('ya no aparece segEntregaRegalo (no se usa)', () => {
    expect('segEntregaRegalo' in DATOS.capacidad).toBe(false);
  });
});

describe('Índice Xurronomía', () => {
  it('acepta el formato del README ("1,50 €")', () => {
    const racion = DATOS.carta.productos.find((p) => p.id === 'racion')!;
    const porChurro = racion.precio.valor / racion.churros;
    expect(churrosPorCafe('1,50 €')).toBeCloseTo(1.5 / porChurro, 6);
    expect(churrosPorCafe('1.50')).toBeCloseTo(1.5 / porChurro, 6);
    expect(churrosPorCafe('pendiente')).toBeNull();
    expect(churrosPorCafe(undefined)).toBeNull();
  });
});

describe('ficha Freidora', () => {
  it('muestra el precio del fogón del informe', () => {
    const precio = fichas.freidora().filas.find((f) => f.etiqueta === 'Precio')!;
    expect(precio.valor).toBe('640 €');
    expect(precio.fuente).toBe('proyecto');
    expect(precio.nota).toMatch(/Zaragoza/);
  });
});

describe('Marketing y paneles sin ceros superfluos', () => {
  it('el −20 % se escribe sin ",0"', async () => {
    const { Marketing } = await import('../../src/ui/secciones/Marketing');
    const { container } = render(<Marketing />);
    expect(container.textContent).toMatch(/−20 % de la última media hora del día \(18:30–19:00\)/);
    expect(container.textContent).not.toMatch(/,0 %/);
    expect(screen.getAllByText(/10 %/).length).toBeGreaterThan(0);
  });
});
