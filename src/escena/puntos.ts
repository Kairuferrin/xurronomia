import * as THREE from 'three';

/**
 * Medidas del remolque (3,5 × 2 × 2 m) y puntos de referencia de la escena.
 * Origen en el centro del remolque a ras de suelo; +Z mira hacia la cola. Metros.
 */
export const L = 3.5;
export const W = 2;
export const BASE = 0.5; // altura del suelo del remolque
export const TOP = BASE + 2;
export const E = 0.06; // grosor de pared
export const VX = 1.25; // media anchura de la ventanilla
export const VY0 = 1.4; // altura del mostrador
export const VY1 = 2.15; // dintel de la ventanilla
export const SUELO_INTERIOR = BASE + 0.03;
export const ENCIMERA = 1.42; // encimera interior (pared trasera)

export const PUNTOS = {
  /** Punto en el suelo delante de la ventanilla: aquí se pide. */
  ventanilla: new THREE.Vector3(0, 0, 1.75),
  freidora: new THREE.Vector3(-0.75, 1.72, -0.5),
  freidoraSG: new THREE.Vector3(0.25, 1.72, -0.5),
  pizarra: new THREE.Vector3(2.45, 0, 1.7),
  caja: new THREE.Vector3(0.95, VY0 + 0.05, 1.05),
  bombona: new THREE.Vector3(-0.9, 0, -1.4),
  generador: new THREE.Vector3(0.75, 0, -1.45),
  toldo: new THREE.Vector3(0, 2.25, 1.45),
  /** Tres puestos dentro del remolque y uno fuera, junto a la cola. */
  personal: [
    new THREE.Vector3(-0.6, SUELO_INTERIOR, 0.3),
    new THREE.Vector3(0.55, SUELO_INTERIOR, 0.3),
    new THREE.Vector3(1.35, SUELO_INTERIOR, -0.1),
    new THREE.Vector3(2.6, 0, 2.3),
  ],
};

/** Bancos de la plaza: [x, z, giro]. El asiento mira hacia +Z local. */
export const BANCOS: [number, number, number][] = [
  [-6.5, 9, Math.PI], [6.5, 9, Math.PI], [-10, -6, Math.PI / 2], [10, -6, -Math.PI / 2],
];
