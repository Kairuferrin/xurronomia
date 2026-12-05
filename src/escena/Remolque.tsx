import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { estaAbierto, useXurro } from '../estado/store';
import { ambiente } from './Clima';
import { Bombona, Caja, Freidoras, Generador, Pizarra } from './Equipo';
import { BASE, E, L, TOP, VX, VY0, VY1, W } from './puntos';
import { ilustracionChurros, lamas, rayas, rotulo, useTextura } from './rotulos';

export { PUNTOS } from './puntos';

const CREMA = '#f4e3c3';
const MARRON = '#7a3e1d';
const CHOCOLATE = '#5a2d14';
const NEUMATICO = '#2b2725';
const ROJO = '#c0392b';

function Caja3({ p, s, color, sombra = true }: {
  p: [number, number, number]; s: [number, number, number]; color: string; sombra?: boolean;
}) {
  return (
    <mesh position={p} castShadow={sombra} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Carroceria() {
  const yc = (BASE + TOP) / 2;
  const zf = W / 2 - E / 2;
  return (
    <group>
      {/* suelo, paredes trasera y laterales, techo */}
      <Caja3 p={[0, BASE + 0.015, 0]} s={[L, 0.03, W]} color="#cdb48f" />
      <Caja3 p={[0, yc, -zf]} s={[L, 2, E]} color={CREMA} />
      <Caja3 p={[-(L / 2 - E / 2), yc, 0]} s={[E, 2, W]} color={CREMA} />
      <Caja3 p={[L / 2 - E / 2, yc, 0]} s={[E, 2, W]} color={CREMA} />
      {/* fachada +Z con el hueco de la ventanilla */}
      <Caja3 p={[0, (BASE + VY0) / 2, zf]} s={[L, VY0 - BASE, E]} color={CREMA} />
      <Caja3 p={[0, (VY1 + TOP) / 2, zf]} s={[L, TOP - VY1, E]} color={CREMA} />
      {[-1, 1].map((s) => (
        <Caja3 key={s} p={[s * (L / 2 + VX) / 2, (VY0 + VY1) / 2, zf]} s={[L / 2 - VX, VY1 - VY0, E]} color={CREMA} />
      ))}
      {/* bordes marrones: alero del techo, faldón y aristas */}
      <Caja3 p={[0, TOP + 0.03, 0]} s={[L + 0.14, 0.06, W + 0.14]} color={MARRON} />
      <Caja3 p={[0, BASE + 0.09, 0]} s={[L + 0.03, 0.18, W + 0.03]} color={MARRON} />
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <Caja3 key={`${sx}${sz}`} p={[sx * (L / 2), yc, sz * (W / 2)]} s={[0.08, 2, 0.08]} color={MARRON} />
      )))}
      {/* marco de la ventanilla */}
      <Caja3 p={[0, VY1 + 0.03, W / 2 + 0.01]} s={[2 * VX + 0.1, 0.06, 0.04]} color={MARRON} sombra={false} />
      {[-1, 1].map((s) => (
        <Caja3 key={s} p={[s * (VX + 0.03), (VY0 + VY1) / 2, W / 2 + 0.01]} s={[0.06, VY1 - VY0, 0.04]} color={MARRON} sombra={false} />
      ))}
      {/* mostrador que sobresale hacia la cola */}
      <Caja3 p={[0, VY0 + 0.02, W / 2 + 0.1]} s={[2 * VX + 0.1, 0.05, 0.5]} color={CHOCOLATE} />
      {/* puerta lateral (+X) */}
      <Caja3 p={[L / 2 + 0.005, BASE + 0.95, -0.45]} s={[0.02, 1.75, 0.75]} color="#ead4ae" sombra={false} />
    </group>
  );
}

/** Techo abombado, franja de color y faldón oscuro: aire de remolque clásico. */
function Acabados() {
  const zf = W / 2 + 0.012;
  const xf = L / 2 + 0.012;
  const yFaldon = (BASE + 0.2 + VY0 - 0.12) / 2;
  const hFaldon = VY0 - 0.12 - (BASE + 0.2);
  return (
    <group>
      <mesh position={[0, TOP + 0.06, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.24, 1, 1]} castShadow receiveShadow>
        <cylinderGeometry args={[W / 2 + 0.07, W / 2 + 0.07, L + 0.14, 28, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={CREMA} side={THREE.DoubleSide} />
      </mesh>
      {/* faldón marrón y franja roja en los cuatro lados (la ventanilla queda encima) */}
      <Caja3 p={[0, yFaldon, zf]} s={[L, hFaldon, 0.01]} color={CHOCOLATE} sombra={false} />
      <Caja3 p={[0, yFaldon, -zf]} s={[L, hFaldon, 0.01]} color={CHOCOLATE} sombra={false} />
      <Caja3 p={[-xf, yFaldon, 0]} s={[0.01, hFaldon, W]} color={CHOCOLATE} sombra={false} />
      <Caja3 p={[xf, yFaldon, 0.55]} s={[0.01, hFaldon, 0.9]} color={CHOCOLATE} sombra={false} />
      <Caja3 p={[0, VY0 - 0.08, zf + 0.002]} s={[L, 0.07, 0.012]} color={ROJO} sombra={false} />
      <Caja3 p={[0, VY0 - 0.08, -zf - 0.002]} s={[L, 0.07, 0.012]} color={ROJO} sombra={false} />
      <Caja3 p={[-xf - 0.002, VY0 - 0.08, 0]} s={[0.012, 0.07, W]} color={ROJO} sombra={false} />
      <Caja3 p={[xf + 0.002, VY0 - 0.08, 0.55]} s={[0.012, 0.07, 0.9]} color={ROJO} sombra={false} />
    </group>
  );
}

/** Guirnalda de bombillas en el borde del techo, encendida cuando está abierto. */
function Guirnalda() {
  const abierto = useXurro((s) => estaAbierto(s.minuto));
  const n = 11;
  const colores = ['#ffd27a', '#ffb3a0', '#fff1c1'];
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        const x = -L / 2 + 0.1 + t * (L - 0.2);
        const caida = 0.07 * Math.sin(((t * (n - 1)) % 2) * (Math.PI / 2)); // pequeña comba entre puntos
        return (
          <mesh key={i} position={[x, TOP - 0.1 - caida, W / 2 + 0.1]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color={colores[i % 3]} emissive={colores[i % 3]} emissiveIntensity={abierto ? 1.4 : 0.05} />
          </mesh>
        );
      })}
      <mesh position={[0, TOP - 0.08, W / 2 + 0.1]}>
        <boxGeometry args={[L - 0.2, 0.01, 0.01]} />
        <meshStandardMaterial color="#3a3330" />
      </mesh>
    </group>
  );
}

function Chasis() {
  return (
    <group>
      <Caja3 p={[0, BASE - 0.08, 0]} s={[L - 0.3, 0.12, W - 0.4]} color={NEUMATICO} />
      {[-1, 1].map((s) => (
        <group key={s} position={[0.2, 0.32, s * 1.1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.2, 14]} />
            <meshStandardMaterial color={NEUMATICO} roughness={0.9} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, s * 0.105]}>
            <cylinderGeometry args={[0.15, 0.15, 0.01, 10]} />
            <meshStandardMaterial color="#b9b4ac" metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.36, 0]} castShadow>
            <boxGeometry args={[0.85, 0.04, 0.26]} />
            <meshStandardMaterial color={MARRON} />
          </mesh>
        </group>
      ))}
      {/* lanza de enganche hacia −X y rueda jockey */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-L / 2 - 0.5, 0.42, s * 0.25]} rotation={[0, s * 0.42, 0]} castShadow>
          <boxGeometry args={[1.15, 0.08, 0.08]} />
          <meshStandardMaterial color={NEUMATICO} />
        </mesh>
      ))}
      <Caja3 p={[-L / 2 - 1.05, 0.42, 0]} s={[0.22, 0.1, 0.12]} color={NEUMATICO} />
      <Caja3 p={[-L / 2 - 0.85, 0.22, 0]} s={[0.06, 0.4, 0.06]} color="#77706a" />
      {/* patas estabilizadoras */}
      {[-1, 1].map((s) => <Caja3 key={s} p={[L / 2 - 0.25, 0.22, s * 0.7]} s={[0.07, 0.44, 0.07]} color="#77706a" />)}
    </group>
  );
}

/** Toldo: con lluvia se extiende 1 m (animado, sin saltos). */
function Toldo() {
  const tex = useTextura(() => rayas(['#c0392b', '#fbf7f0'], 14));
  const lona = useRef<THREE.Mesh>(null);
  const faldon = useRef<THREE.Mesh>(null);
  const postes = useRef<THREE.Group>(null);
  const ultimo = useRef(-1);
  const LARGO = 0.72;
  const EXTRA = 1;
  const y0 = TOP - 0.04;
  useFrame(() => {
    const k = ambiente.lluvia;
    if (k === ultimo.current) return;
    ultimo.current = k;
    const largo = LARGO + EXTRA * k;
    const ang = 0.35 - 0.1 * k; // al alargarse se inclina menos para no bajar demasiado
    const lm = lona.current;
    if (lm) {
      lm.scale.z = largo;
      lm.rotation.x = ang;
      lm.position.set(0, y0 - (largo / 2) * Math.sin(ang), W / 2 + (largo / 2) * Math.cos(ang));
    }
    const fm = faldon.current;
    if (fm) fm.position.set(0, y0 - largo * Math.sin(ang) - 0.07, W / 2 + largo * Math.cos(ang));
    const pg = postes.current;
    if (pg) {
      pg.visible = k > 0.02;
      pg.position.z = W / 2 + largo * Math.cos(ang) - 0.05;
      pg.scale.y = Math.max(0.01, k);
    }
  });
  return (
    <group>
      <mesh ref={lona} position={[0, 0, W / 2]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.03, 1]} />
        <meshStandardMaterial map={tex} />
      </mesh>
      <mesh ref={faldon} castShadow>
        <boxGeometry args={[3, 0.14, 0.02]} />
        <meshStandardMaterial map={tex} />
      </mesh>
      {/* postes que aparecen al extender el toldo */}
      <group ref={postes} visible={false}>
        {[-1.45, 1.45].map((x) => (
          <mesh key={x} position={[x, 0.9, 0]} castShadow>
            <boxGeometry args={[0.05, 1.8, 0.05]} />
            <meshStandardMaterial color="#8d8a85" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Rotulos() {
  const grande = useTextura(() => rotulo([{ texto: 'XURRONOMÍA', tam: 0.62, color: CREMA, peso: 900 }], {
    ancho: 1024, alto: 192, fondo: MARRON, borde: CREMA,
  }));
  const lateral = useTextura(ilustracionChurros);
  const frontal = useTextura(() => rotulo([
    { texto: 'CHURROS · XOCOLATA · SENSE GLUTEN', tam: 0.5, color: CREMA, peso: 800 },
  ], { ancho: 1024, alto: 96 }));
  return (
    <group>
      <group position={[0, TOP + 0.5, 0.2]}>
        <mesh castShadow>
          <boxGeometry args={[3.1, 0.6, 0.06]} />
          <meshStandardMaterial color={MARRON} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[3.1, 0.6]} />
          <meshStandardMaterial map={grande} />
        </mesh>
        <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[3.1, 0.6]} />
          <meshStandardMaterial map={grande} />
        </mesh>
        {[-1.2, 1.2].map((x) => <Caja3 key={x} p={[x, -0.35, 0]} s={[0.05, 0.25, 0.05]} color={CHOCOLATE} />)}
      </group>
      {/* paneles ilustrados en los laterales (en +X, junto a la puerta) */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (L / 2 + 0.02), (VY0 + TOP) / 2 + 0.05, s > 0 ? 0.52 : 0]} rotation={[0, s * Math.PI / 2, 0]}>
          <planeGeometry args={s > 0 ? [0.9, 0.56] : [1.5, 0.94]} />
          <meshStandardMaterial map={lateral} />
        </mesh>
      ))}
      {/* frase bajo el mostrador */}
      <mesh position={[0, (BASE + 0.2 + VY0 - 0.12) / 2, W / 2 + 0.02]}>
        <planeGeometry args={[2.6, 0.24]} />
        <meshStandardMaterial map={frontal} transparent />
      </mesh>
    </group>
  );
}

/** Persiana metálica: baja cuando la churrería está cerrada. */
function Persiana() {
  const abierto = useXurro((s) => estaAbierto(s.minuto));
  const tex = useTextura(() => lamas('#b9b6b0', '#8f8b84', 12));
  const ref = useRef<THREE.Mesh>(null);
  const k = useRef(abierto ? 0.02 : 1);
  const h = VY1 - (VY0 + 0.05);
  useFrame((_, dt) => {
    const objetivo = abierto ? 0.02 : 1;
    k.current += (objetivo - k.current) * Math.min(1, dt * 3);
    const m = ref.current;
    if (!m) return;
    m.scale.y = k.current;
    m.position.y = VY1 - (h * k.current) / 2;
    tex.repeat.y = k.current;
  });
  return (
    <group>
      <mesh ref={ref} position={[0, VY1 - h / 2, W / 2 + 0.04]} castShadow>
        <boxGeometry args={[2 * VX, h, 0.03]} />
        <meshStandardMaterial map={tex} metalness={0.3} roughness={0.6} />
      </mesh>
      <Caja3 p={[0, VY1 + 0.11, W / 2 + 0.07]} s={[2 * VX + 0.1, 0.16, 0.12]} color="#a7a39c" />
    </group>
  );
}

export function Remolque() {
  return (
    <group>
      <Chasis />
      <Carroceria />
      <Acabados />
      <Guirnalda />
      <Toldo />
      <Rotulos />
      <Persiana />
      <Freidoras />
      <Caja />
      <Pizarra />
      <Bombona />
      <Generador />
      <pointLight position={[0, TOP - 0.25, 0]} intensity={2.2} distance={3.5} decay={1.5} color="#ffd9a3" />
    </group>
  );
}
