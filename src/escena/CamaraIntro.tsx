import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import { Vector3 } from 'three';

const DURACION = 2.5;
const SALIDA = new Vector3(0, 120, 60);
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Al entrar, la cámara baja desde las alturas hasta el encuadre normal. Debe ir después de CamaraInicial. */
export function CamaraIntro({ objetivo }: { objetivo: [number, number, number] }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as { enabled: boolean; update(): void } | null;
  const destino = useRef(new Vector3());
  const t = useRef(DURACION);

  useLayoutEffect(() => {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    destino.current.copy(camera.position);
    camera.position.copy(SALIDA);
    camera.lookAt(...objetivo);
    t.current = 0;
    return () => { // si se desmonta a mitad, dejamos la cámara y los controles en orden
      if (t.current < DURACION) camera.position.copy(destino.current);
    };
  }, [camera, objetivo]);

  useFrame((_, dt) => {
    if (t.current >= DURACION) return;
    if (controls) controls.enabled = false;
    t.current = Math.min(t.current + Math.min(dt, 0.1), DURACION);
    camera.position.lerpVectors(SALIDA, destino.current, ease(t.current / DURACION));
    camera.lookAt(...objetivo);
    if (t.current >= DURACION && controls) {
      controls.enabled = true;
      controls.update();
    }
  });
  return null;
}
