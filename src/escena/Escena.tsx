import { AdaptiveDpr, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useLayoutEffect, useState } from 'react';
import { esMovil } from '../ui/useMovil';
import { PerspectiveCamera } from 'three';
import { CamaraIntro } from './CamaraIntro';
import { Clima } from './Clima';
import { Edificios } from './Edificios';
import { Hotspots } from './Hotspots';
import { MarketingEscena } from './MarketingEscena';
import { Personas } from './Personas';
import { Plaza } from './Plaza';
import { Remolque } from './Remolque';
import { Sol } from './Sol';

/** Punto al que mira la cámara: entre el remolque y la cola, para que quepan los dos. */
const OBJETIVO: [number, number, number] = [-1, 1.2, 3.5];
/** En vertical (móvil) se mira más al remolque: la pantalla es estrecha y la cola sale hacia la cámara. */
const OBJETIVO_VERTICAL: [number, number, number] = [-0.3, 2.2, 2.2];

interface Encuadre { objetivo: [number, number, number]; pos: [number, number, number]; fov: number }

/** Encuadre inicial según la forma de la pantalla. */
export function encuadre(w: number, h: number): Encuadre {
  const aspecto = w / h;
  // Vista 3/4 desde el lado +X (≈55° desde +Z respecto al objetivo): la cola, que sale hacia +Z, se ve de perfil.
  // Sin pasar de x ≈ 16 para no meter la cámara en el edificio del 696.
  if (aspecto >= 1.2) return { objetivo: OBJETIVO, pos: [14, 11, 14], fov: 50 };
  // Casi cuadrada o vertical: se mira al remolque y se baja un poco el objetivo para que el rótulo
  // quede en el centro, lejos de los paneles de las esquinas superiores.
  const [ox, oy, oz] = OBJETIVO_VERTICAL;
  const dir = [0.62, 0.5, 0.6];
  const n = Math.hypot(...dir);
  const dist = aspecto >= 0.8 ? 17 : Math.min(26, 11 / Math.max(aspecto, 0.4));
  const fov = aspecto >= 0.8 ? 46 : 55;
  return { objetivo: OBJETIVO_VERTICAL, pos: [ox + (dir[0] / n) * dist, oy + (dir[1] / n) * dist, oz + (dir[2] / n) * dist], fov };
}

function CamaraInicial({ e }: { e: Encuadre }) {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(...e.pos);
    if (camera instanceof PerspectiveCamera) {
      camera.fov = e.fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(...e.objetivo);
  }, [camera, e]);
  return null;
}

export default function Escena() {
  const [e] = useState(() => encuadre(window.innerWidth, window.innerHeight));
  const [movil] = useState(esMovil);
  return (
    <Canvas
      className="escena"
      shadows
      dpr={[1, movil ? 1.5 : 2]}
      performance={{ min: 0.5 }}
      camera={{ position: [12, 7.5, 21], fov: 42, near: 0.1, far: 1200 }}
    >
      <color attach="background" args={['#e9e1d2']} />
      <fog attach="fog" args={['#e9e1d2', 70, 160]} />
      <CamaraInicial e={e} />
      <CamaraIntro objetivo={e.objetivo} />
      <Clima />
      <Sol />
      <Plaza />
      <Edificios />
      <Remolque />
      <Personas />
      <MarketingEscena />
      <Hotspots />
      <OrbitControls
        makeDefault
        regress
        target={e.objetivo}
        enableDamping
        minDistance={6}
        maxDistance={45}
        maxPolarAngle={Math.PI / 2 - 0.12}
      />
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
