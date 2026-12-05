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

/** roundRect con alternativa para navegadores antiguos (Safari < 16). */
function redondeado(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (typeof g.roundRect === 'function') g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
}

/** Panel lateral del remolque: el monograma «X» (dos churros cruzados) y la marca. */
export function ilustracionChurros(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const g = c.getContext('2d');
  if (!g) return textura(c);
  const r = 36;
  g.fillStyle = '#fbf3e2';
  g.beginPath();
  redondeado(g, 8, 8, 624, 384, r);
  g.fill();
  g.lineWidth = 12;
  g.strokeStyle = '#7a3e1d';
  g.stroke();

  // monograma: dos churros cruzados forman la «X» sobre un círculo chocolate (logo, concepto B)
  const churro = (ang: number) => {
    g.save();
    g.translate(195, 200);
    g.rotate(ang);
    const largo = 230;
    g.fillStyle = '#d9993f';
    g.beginPath();
    redondeado(g, -17, -largo / 2, 34, largo, 17);
    g.fill();
    g.strokeStyle = '#a8681f';
    g.lineWidth = 3;
    for (const dx of [-8, 0, 8]) {
      g.beginPath();
      g.moveTo(dx, -largo / 2 + 14);
      g.lineTo(dx, largo / 2 - 14);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 7; i++) g.fillRect(-10 + ((i * 7) % 20), -largo / 2 + 20 + i * 30, 3, 3);
    g.restore();
  };
  g.fillStyle = '#5a2d14';
  g.beginPath();
  g.arc(195, 200, 150, 0, Math.PI * 2);
  g.fill();
  churro(-0.66);
  churro(0.66);

  // texto
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillStyle = '#7a3e1d';
  g.font = `900 58px ${FUENTE}`;
  g.fillText('XURRO', 360, 150, 250);
  g.fillText('NOMÍA', 360, 210, 250);
  g.fillStyle = '#c0392b';
  g.font = `700 30px ${FUENTE}`;
  g.fillText('churros', 362, 268, 250);
  g.fillText('xocolata', 362, 304, 250);
  return textura(c);
}
