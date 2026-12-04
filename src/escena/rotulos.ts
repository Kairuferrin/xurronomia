import * as THREE from 'three';
import { useEffect, useMemo } from 'react';

/** Fuentes del sistema: nada de fuentes remotas. */
export const FUENTE = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export interface Linea {
  texto: string;
  /** Tamaño relativo a la altura del lienzo (0–1). */
  tam: number;
  color?: string;
  peso?: number | string;
  fuente?: string;
}

export interface OpcionesRotulo {
  ancho?: number;
  alto?: number;
  fondo?: string | null;
  borde?: string;
  color?: string;
}

const textura = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** Pinta una o varias líneas centradas en un lienzo 2D y lo devuelve como textura. */
export function rotulo(lineas: Linea[], op: OpcionesRotulo = {}): THREE.CanvasTexture {
  const { ancho = 512, alto = 128, fondo = null, borde, color = '#ffffff' } = op;
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  const g = c.getContext('2d');
  if (!g) return textura(c);
  if (fondo) {
    g.fillStyle = fondo;
    g.fillRect(0, 0, ancho, alto);
  }
  if (borde) {
    const b = Math.round(alto * 0.06);
    g.strokeStyle = borde;
    g.lineWidth = b;
    g.strokeRect(b / 2, b / 2, ancho - b, alto - b);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const total = lineas.reduce((s, l) => s + l.tam * 1.25, 0);
  let y = (1 - total) / 2;
  for (const l of lineas) {
    const px = l.tam * alto;
    y += l.tam * 0.625;
    g.font = `${l.peso ?? 700} ${px}px ${l.fuente ?? FUENTE}`;
    g.fillStyle = l.color ?? color;
    g.fillText(l.texto, ancho / 2, y * alto, ancho * 0.94);
    y += l.tam * 0.625;
  }
  return textura(c);
}

/** Rayas verticales alternas (toldo). */
export function rayas(colores: string[], n = 12): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 16;
  const g = c.getContext('2d');
  if (g) {
    const w = c.width / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = colores[i % colores.length];
      g.fillRect(i * w, 0, Math.ceil(w), c.height);
    }
  }
  return textura(c);
}

/** Lamas horizontales (persiana metálica). */
export function lamas(base: string, linea: string, n = 14): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = base;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = linea;
    const h = c.height / n;
    for (let i = 0; i < n; i++) g.fillRect(0, i * h + h - 3, c.width, 3);
  }
  return textura(c);
}

/** Losas de pavimento: una baldosa con junta, para repetir. */
export function baldosas(base: string, junta: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = junta;
    g.fillRect(0, 0, 128, 3);
    g.fillRect(0, 0, 3, 128);
  }
  const t = textura(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Crea una textura una sola vez y la libera al desmontar. */
export function useTextura<T extends THREE.Texture>(crear: () => T): T {
  const t = useMemo(crear, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => t.dispose(), [t]);
  return t;
}

/** Como `useTextura`, pero la rehace (y libera la anterior) cuando cambia `clave`. */
export function useTexturaClave<T extends THREE.Texture>(crear: () => T, clave: string): T {
  const t = useMemo(crear, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => t.dispose(), [t]);
  return t;
}
