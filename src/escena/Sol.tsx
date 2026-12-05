import { Sky } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useRef, type ElementRef } from 'react';
import * as THREE from 'three';
import { DATOS } from '../datos/datos';
import { useXurro } from '../estado/store';
import { ambiente } from './Clima';
import { esMovil } from '../ui/useMovil';

const { diaInicio, diaFin } = DATOS.horario;
const RADIO = 40;
const MANANA = new THREE.Color('#fff0d8');
const MEDIODIA = new THREE.Color('#ffffff');
const TARDE = new THREE.Color('#ffb36b');
const CALOR = new THREE.Color('#ffcf8a');
const GRIS = new THREE.Color('#9aa1a8');
const FONDO_BASE = new THREE.Color('#e9e1d2');

/** Posición del sol (vector unitario) para un minuto del día: arco este → sur → oeste. */
export function direccionSol(minuto: number, v = new THREE.Vector3()): THREE.Vector3 {
  const t = THREE.MathUtils.clamp((minuto - diaInicio) / (diaFin - diaInicio), 0, 1);
  const a = THREE.MathUtils.lerp(0.1, 0.9, t) * Math.PI;
  const elev = 0.32 + 0.85 * Math.sin(a);
  return v.set(Math.cos(a), elev, -0.55).normalize();
}

export function Sol() {
  const scene = useThree((s) => s.scene);
  const luz = useRef<THREE.DirectionalLight>(null);
  const cielo = useRef<THREE.HemisphereLight>(null);
  const sky = useRef<ElementRef<typeof Sky>>(null);
  const dir = useRef(new THREE.Vector3());
  const tmp = useRef(new THREE.Color());

  useFrame(() => {
    const m = useXurro.getState().minuto;
    const d = direccionSol(m, dir.current);
    const t = THREE.MathUtils.clamp((m - diaInicio) / (diaFin - diaInicio), 0, 1);
    const l = luz.current;
    if (l) {
      l.position.copy(d).multiplyScalar(RADIO);
      // Por la mañana luz suave, a mediodía blanca, por la tarde cada vez más cálida.
      if (t < 0.4) l.color.copy(MANANA).lerp(MEDIODIA, t / 0.4);
      else l.color.copy(MEDIODIA).lerp(TARDE, Math.min(1, (t - 0.4) / 0.55));
      // Calor: más intensa y cálida. Lluvia: luz difusa y apagada.
      l.color.lerp(CALOR, 0.7 * ambiente.calor).lerp(GRIS, 0.6 * ambiente.lluvia);
      l.intensity = (1.3 + 1.1 * THREE.MathUtils.smoothstep(d.y, 0.2, 0.7)) * (1 + 0.45 * ambiente.calor) * (1 - 0.5 * ambiente.lluvia);
    }
    if (cielo.current) cielo.current.intensity = (0.75 + 0.35 * d.y) * (1 + 0.1 * ambiente.calor) * (1 + 0.25 * ambiente.lluvia);
    const gris = tmp.current.copy(FONDO_BASE).lerp(GRIS, ambiente.lluvia);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(gris);
    if (scene.background instanceof THREE.Color) scene.background.copy(gris);
    const mat = sky.current?.material as THREE.ShaderMaterial | undefined;
    mat?.uniforms.sunPosition.value.copy(d);
    if (mat) {
      // Cielo cubierto con lluvia (más turbio y sin dispersión azul).
      const u = mat.uniforms;
      u.turbidity.value = THREE.MathUtils.lerp(4, 20, ambiente.lluvia);
      u.rayleigh.value = THREE.MathUtils.lerp(2, 0.15, ambiente.lluvia);
      u.mieCoefficient.value = THREE.MathUtils.lerp(0.004, 0.04, ambiente.lluvia);
    }
  });

  return (
    <>
      <Sky ref={sky} distance={450} turbidity={4} rayleigh={2} mieCoefficient={0.004} mieDirectionalG={0.85}
        sunPosition={direccionSol(diaInicio + 180)} />
      <hemisphereLight ref={cielo} args={['#fdf3e1', '#a89a82', 1]} />
      <directionalLight
        ref={luz}
        castShadow
        position={[20, 30, -20]}
        shadow-mapSize={esMovil() ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={1}
        shadow-camera-far={120}
      />
    </>
  );
}
