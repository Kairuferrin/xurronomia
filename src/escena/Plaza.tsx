import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { useSueloMojado } from './Clima';
import { BANCOS } from './puntos';
import { baldosas, useTextura } from './rotulos';

const SUELO = '#c9c3b6';
const CAMINO = '#ddd5c4';
const ENTORNO = '#b5ad9d';
const ASFALTO = '#6e6964';
const MADERA = '#8a5a35';
const HIERRO = '#4a4440';
const HOJA = ['#7d9a55', '#6f8f4c', '#8aa35f'];
const TRONCO = '#6b4a30';

const ARBOLES: [number, number, number][] = [
  [-13, -14, 1.1], [-3, -16, 0.9], [7, -15, 1.05], [14, -11, 0.95], [-15, 12, 1], [16, -2, 1.15],
];

function Arbol({ x, z, s, i }: { x: number; z: number; s: number; i: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 2, 6]} />
        <meshStandardMaterial color={TRONCO} flatShading />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow rotation={[0, i, 0]}>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color={HOJA[i % HOJA.length]} flatShading />
      </mesh>
      <mesh position={[0.4, 3.6, 0.2]} castShadow rotation={[i, 0, 0]}>
        <icosahedronGeometry args={[0.9, 0]} />
        <meshStandardMaterial color={HOJA[(i + 1) % HOJA.length]} flatShading />
      </mesh>
    </group>
  );
}

function Banco({ x, z, r }: { x: number; z: number; r: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, r, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.08, 0.45]} />
        <meshStandardMaterial color={MADERA} />
      </mesh>
      <mesh position={[0, 0.75, -0.22]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.8, 0.35, 0.06]} />
        <meshStandardMaterial color={MADERA} />
      </mesh>
      {[-0.75, 0.75].map((dx) => (
        <mesh key={dx} position={[dx, 0.22, -0.02]} castShadow>
          <boxGeometry args={[0.07, 0.45, 0.45]} />
          <meshStandardMaterial color={HIERRO} />
        </mesh>
      ))}
    </group>
  );
}

/** Avenida Diagonal detrás de la plaza, con carriles discontinuos. */
function Avenida() {
  const marcas = useMemo(() => Array.from({ length: 26 }, (_, i) => -100 + i * 8), []);
  return (
    <group position={[0, 0, -28]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[200, 11]} />
        <meshStandardMaterial color={ASFALTO} />
      </mesh>
      {marcas.map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, 0]}>
          <planeGeometry args={[3, 0.18]} />
          <meshStandardMaterial color="#efe9dc" />
        </mesh>
      ))}
    </group>
  );
}

export function Plaza() {
  const losas = useTextura(() => {
    const t = baldosas(SUELO, '#bab3a4');
    t.repeat.set(30, 20);
    return t;
  });
  const ref = useRef<Group>(null);
  useSueloMojado(ref);
  return (
    <group ref={ref}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial color={ENTORNO} />
      </mesh>
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[60, 0.1, 40]} />
        <meshStandardMaterial attach="material-0" color={SUELO} />
        <meshStandardMaterial attach="material-1" color={SUELO} />
        <meshStandardMaterial attach="material-2" map={losas} />
        <meshStandardMaterial attach="material-3" color={SUELO} />
        <meshStandardMaterial attach="material-4" color={SUELO} />
        <meshStandardMaterial attach="material-5" color={SUELO} />
      </mesh>
      {/* Caminos: uno entre las entradas de los dos edificios y otro hacia la avenida. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 5]} receiveShadow>
        <planeGeometry args={[36, 3.2]} />
        <meshStandardMaterial color={CAMINO} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7, 0.021, -7.5]} receiveShadow>
        <planeGeometry args={[3, 25]} />
        <meshStandardMaterial color={CAMINO} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 11.5]} receiveShadow>
        <planeGeometry args={[3, 17]} />
        <meshStandardMaterial color={CAMINO} />
      </mesh>
      <Avenida />
      {ARBOLES.map(([x, z, s], i) => <Arbol key={i} x={x} z={z} s={s} i={i} />)}
      {BANCOS.map(([x, z, r], i) => <Banco key={i} x={x} z={z} r={r} />)}
    </group>
  );
}
