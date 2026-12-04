import { describe, expect, it } from 'vitest';
import { PUNTOS } from '../../src/escena/puntos';
import { ASIENTOS, destinoTrasCompra, posicionCola, rutaTranseunte } from '../../src/escena/rutas';

/** Caja del remolque con un margen: nadie debe atravesarla. */
const dentroRemolque = (x: number, z: number) => Math.abs(x) < 2.1 && Math.abs(z) < 1.9;

describe('posicionCola', () => {
  it('la primera persona espera 1,2 m delante de la ventanilla', () => {
    expect(posicionCola(0)).toEqual([PUNTOS.ventanilla.x, 0, PUNTOS.ventanilla.z + 1.2]);
  });
  it('0,8 m entre personas', () => {
    expect(posicionCola(1)[2] - posicionCola(0)[2]).toBeCloseTo(0.8);
  });
  it('quince posiciones sin solaparse', () => {
    expect(new Set(Array.from({ length: 15 }, (_, i) => posicionCola(i).join())).size).toBe(15);
  });
  it('gira 90° a partir de la 8.ª persona, manteniendo 0,8 m', () => {
    const [x6, , z6] = posicionCola(6);
    const [x7, , z7] = posicionCola(7);
    const [x8, , z8] = posicionCola(8);
    expect(x6).toBe(PUNTOS.ventanilla.x);
    expect(z8).toBeCloseTo(z7);
    expect(Math.abs(x8 - x7)).toBeCloseTo(0.8);
    expect(Math.hypot(x7 - x6, z7 - z6)).toBeCloseTo(0.8);
  });
});

describe('rutaTranseunte', () => {
  it('es determinista', () => {
    expect(rutaTranseunte(3)).toEqual(rutaTranseunte(3));
  });
  it('cruza de un extremo a otro sin pasar por el remolque', () => {
    for (let s = 0; s < 60; s++) {
      const r = rutaTranseunte(s);
      expect(r.length).toBeGreaterThanOrEqual(2);
      const a = r[0];
      const b = r[r.length - 1];
      expect(Math.hypot(b[0] - a[0], b[2] - a[2])).toBeGreaterThan(20);
      for (let i = 1; i < r.length; i++) {
        for (let t = 0; t <= 1; t += 0.05) {
          const x = r[i - 1][0] + (r[i][0] - r[i - 1][0]) * t;
          const z = r[i - 1][2] + (r[i][2] - r[i - 1][2]) * t;
          expect(dentroRemolque(x, z)).toBe(false);
        }
      }
    }
  });
  it('hay rutas variadas', () => {
    expect(new Set(Array.from({ length: 20 }, (_, s) => rutaTranseunte(s).join())).size).toBeGreaterThan(5);
  });
});

describe('destinoTrasCompra', () => {
  it('determinista y con ambos destinos', () => {
    const ds = Array.from({ length: 100 }, (_, i) => destinoTrasCompra(i));
    expect(ds).toEqual(Array.from({ length: 100 }, (_, i) => destinoTrasCompra(i)));
    const bancos = ds.filter((d) => d === 'banco').length;
    expect(bancos).toBeGreaterThan(10);
    expect(bancos).toBeLessThan(60);
  });
});

describe('ASIENTOS', () => {
  it('tres asientos por banco, separados', () => {
    expect(ASIENTOS.length).toBe(12);
    for (let i = 0; i < ASIENTOS.length; i++)
      for (let j = i + 1; j < ASIENTOS.length; j++)
        expect(Math.hypot(ASIENTOS[i].x - ASIENTOS[j].x, ASIENTOS[i].z - ASIENTOS[j].z)).toBeGreaterThan(0.4);
  });
});
