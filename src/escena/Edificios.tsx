import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rotulo, useTextura } from './rotulos';

/** Entrada del bar de la facultad (planta baja del 690, frente a la plaza). */
export const PUNTO_BAR = new THREE.Vector3(-17.2, 0, 5);

const MURO = '#d9d2c4';
const ZOCALO = '#bfb5a4';
const CORNISA = '#cbc2b1';
const VIDRIO = '#56656e';
const PLANTA = 3.4;
const ANCHO = 12; // eje X
const FONDO = 30; // eje Z

type Ventana = [number, number, number, number]; // x, y, z, rotación Y

function Ventanas({ lista, w = 1.4, h = 1.7 }: { lista: Ventana[]; w?: number; h?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    lista.forEach(([x, y, z, r], i) => {
      o.position.set(x, y, z);
      o.rotation.set(0, r, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [lista]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, lista.length]}>
      <boxGeometry args={[w, h, 0.12]} />
      <meshStandardMaterial color={VIDRIO} roughness={0.35} metalness={0.2} />
    </instancedMesh>
  );
}

function Placa({ texto, ancho, alto, fondo, color, position, rotY }: {
  texto: string; ancho: number; alto: number; fondo: string; color: string;
  position: [number, number, number]; rotY: number;
}) {
  const tex = useTextura(() => rotulo([{ texto, tam: 0.62, color, peso: 800 }], {
    ancho: Math.round(256 * (ancho / alto)), alto: 256, fondo,
  }));
  // Va separada de la fachada (las ventanas sobresalen 0,09 m) y con un marco detrás que las tapa.
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, 0.16]} castShadow>
        <boxGeometry args={[ancho + 0.24, alto + 0.24, 0.12]} />
        <meshStandardMaterial color="#3b1d0d" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.225]}>
        <planeGeometry args={[ancho, alto]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
    </group>
  );
}

interface PropsEdificio {
  numero: string;
  x: number;
  /** +1 si la fachada principal mira a +X, −1 si mira a −X. */
  lado: 1 | -1;
  plantas: number;
  children?: React.ReactNode;
}

function Edificio({ numero, x, lado, plantas, children }: PropsEdificio) {
  const alto = plantas * PLANTA;
  const fx = lado * (ANCHO / 2); // fachada a la plaza, en coordenadas locales
  const rotPlaza = lado * (Math.PI / 2);

  const ventanas = useMemo<Ventana[]>(() => {
    const v: Ventana[] = [];
    for (let p = 1; p < plantas; p++) {
      const y = p * PLANTA + 1.7;
      for (let z = -13; z <= 13.01; z += 2.6) v.push([fx + lado * 0.03, y, z, rotPlaza]);
      for (const dx of [-4.2, -1.4, 1.4, 4.2]) v.push([dx, y, FONDO / 2 + 0.03, 0]);
    }
    for (const dx of [-4.2, -1.4, 1.4, 4.2]) v.push([dx, 1.7, FONDO / 2 + 0.03, 0]);
    return v;
  }, [plantas, fx, lado, rotPlaza]);

  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, alto / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[ANCHO, alto, FONDO]} />
        <meshStandardMaterial color={MURO} />
      </mesh>
      {/* Zócalo, líneas de forjado y cornisa: aire de maqueta de arquitecto. */}
      <mesh position={[0, 0.3, 0]} receiveShadow>
        <boxGeometry args={[ANCHO + 0.2, 0.6, FONDO + 0.2]} />
        <meshStandardMaterial color={ZOCALO} />
      </mesh>
      {Array.from({ length: plantas - 1 }, (_, i) => (
        <mesh key={i} position={[0, (i + 1) * PLANTA, 0]}>
          <boxGeometry args={[ANCHO + 0.12, 0.14, FONDO + 0.12]} />
          <meshStandardMaterial color={CORNISA} />
        </mesh>
      ))}
      <mesh position={[0, alto + 0.25, 0]} castShadow>
        <boxGeometry args={[ANCHO + 0.4, 0.5, FONDO + 0.4]} />
        <meshStandardMaterial color={CORNISA} />
      </mesh>
      <Ventanas lista={ventanas} />
      {/* Planta baja acristalada hacia la plaza (se deja hueco para la entrada del bar). */}
      {[[-9.5, 9], [10.5, 7]].map(([z, largo]) => (
        <mesh key={z} position={[fx + lado * 0.05, 1.75, z]} rotation={[0, rotPlaza, 0]}>
          <boxGeometry args={[largo, 2.3, 0.1]} />
          <meshStandardMaterial color={VIDRIO} roughness={0.3} metalness={0.25} />
        </mesh>
      ))}
      <Placa texto={numero} ancho={4.2} alto={1.6} fondo="#5a2d14" color="#f4e3c3"
        position={[fx, alto - 1.3, -4]} rotY={rotPlaza} />
      <Placa texto={numero} ancho={3.2} alto={1.2} fondo="#5a2d14" color="#f4e3c3"
        position={[0, alto - 1.2, FONDO / 2]} rotY={0} />
      {children}
    </group>
  );
}

/** Puerta y letrero del bar, en coordenadas locales del 690. */
function Bar() {
  const fx = ANCHO / 2;
  const z = PUNTO_BAR.z;
  return (
    <group position={[fx, 0, z]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 1.6, 0.06]}>
        <boxGeometry args={[3.2, 2.6, 0.12]} />
        <meshStandardMaterial color="#3e3a36" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 3.05, 0.6]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[3.6, 0.06, 1.2]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
      <Placa texto="Bar" ancho={2.2} alto={0.75} fondo="#f4e3c3" color="#5a2d14"
        position={[0, 3.7, 0.08]} rotY={0} />
    </group>
  );
}

export function Edificios() {
  return (
    <group>
      <Edificio numero="690" x={-24} lado={1} plantas={4}><Bar /></Edificio>
      <Edificio numero="696" x={24} lado={-1} plantas={3} />
    </group>
  );
}
