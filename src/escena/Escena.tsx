import { AdaptiveDpr, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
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

/** Encuadre inicial según la forma de la pantalla: en horizontal caben los dos edificios. */
function CamaraInicial() {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    const { innerWidth: w, innerHeight: h } = window;
    // Vista 3/4 desde el lado +X (≈55° desde +Z respecto al objetivo): la cola, que sale hacia +Z, se ve de perfil.
    // Sin pasar de x ≈ 16 para no meter la cámara en el edificio del 696.
    if (w / h >= 1.2) {
      camera.position.set(14, 11, 14);
      if (camera instanceof PerspectiveCamera) {
        camera.fov = 50;
        camera.updateProjectionMatrix();
      }
    } else camera.position.set(13, 9, 13.5);
    camera.lookAt(...OBJETIVO);
  }, [camera]);
  return null;
}

export default function Escena() {
  return (
    <Canvas
      className="escena"
      shadows
      dpr={[1, 2]}
      performance={{ min: 0.5 }}
      camera={{ position: [12, 7.5, 21], fov: 42, near: 0.1, far: 1200 }}
    >
      <color attach="background" args={['#e9e1d2']} />
      <fog attach="fog" args={['#e9e1d2', 70, 160]} />
      <CamaraInicial />
      <CamaraIntro objetivo={OBJETIVO} />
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
        target={OBJETIVO}
        enableDamping
        minDistance={6}
        maxDistance={45}
        maxPolarAngle={Math.PI / 2 - 0.12}
      />
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
