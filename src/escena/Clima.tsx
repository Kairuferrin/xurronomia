import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { DATOS } from '../datos/datos';
import type { EscenarioId } from '../datos/tipos';
import { useXurro } from '../estado/store';

/** Intensidad suavizada (0–1) de cada clima; la actualiza `Clima` y la leen sol, suelo y toldo. */
export const ambiente = { lluvia: 0, calor: 0 };

const climaDe = (id: EscenarioId) => DATOS.escenarios.find((e) => e.id === id)?.clima ?? 'sol';

const ALTO = 14;
const X0 = -16, ANCHO = 34, Z0 = -12, FONDO = 32;
const VEL = 15;

/** Lluvia: un único Points con búfer preasignado; ~800 partículas en pantallas pequeñas. */
function Lluvia() {
  const n = useMemo(() => (window.innerWidth < 768 ? 800 : 2000), []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = X0 + Math.random() * ANCHO;
      pos[i * 3 + 1] = Math.random() * ALTO;
      pos[i * 3 + 2] = Z0 + Math.random() * FONDO;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [n]);
  useEffect(() => () => geo.dispose(), [geo]);
  const pts = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);

  useFrame((_, dt) => {
    const p = pts.current;
    if (!p) return;
    const k = ambiente.lluvia;
    p.visible = k > 0.01;
    if (!p.visible) return;
    if (mat.current) mat.current.opacity = 0.65 * k;
    const a = geo.attributes.position as THREE.BufferAttribute;
    const v = a.array as Float32Array;
    const d = Math.min(dt, 0.05) * VEL;
    for (let i = 1; i < v.length; i += 3) {
      v[i] -= d * (0.85 + ((i * 7) % 5) * 0.075);
      if (v[i] < 0) v[i] += ALTO;
    }
    a.needsUpdate = true;
  });

  return (
    <points ref={pts} geometry={geo} frustumCulled={false} visible={false}>
      <pointsMaterial ref={mat} color="#cfe2f3" size={0.07} sizeAttenuation transparent opacity={0} depthWrite={false} />
    </points>
  );
}

/** Suaviza el clima del escenario actual y dibuja la lluvia. */
export function Clima() {
  const clima = useXurro((s) => climaDe(s.escenarioId));
  const objetivo = useRef(clima);
  objetivo.current = clima;
  useFrame((_, dt) => {
    const f = Math.min(1, dt * 1.8);
    ambiente.lluvia += ((objetivo.current === 'lluvia' ? 1 : 0) - ambiente.lluvia) * f;
    ambiente.calor += ((objetivo.current === 'calor' ? 1 : 0) - ambiente.calor) * f;
    if (Math.abs(ambiente.lluvia - (objetivo.current === 'lluvia' ? 1 : 0)) < 0.002) ambiente.lluvia = objetivo.current === 'lluvia' ? 1 : 0;
    if (Math.abs(ambiente.calor - (objetivo.current === 'calor' ? 1 : 0)) < 0.002) ambiente.calor = objetivo.current === 'calor' ? 1 : 0;
  }, -2);
  return <Lluvia />;
}

/** Suelo mojado: oscurece los materiales del grupo y los vuelve brillantes con la lluvia. */
export function useSueloMojado(grupo: RefObject<THREE.Group | null>) {
  const mats = useRef<{ m: THREE.MeshStandardMaterial; color: THREE.Color; r: number }[]>([]);
  const ultimo = useRef(-1);
  useEffect(() => {
    const out: typeof mats.current = [];
    grupo.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      for (const mm of Array.isArray(m) ? m : m ? [m] : []) {
        if (mm instanceof THREE.MeshStandardMaterial && !out.some((x) => x.m === mm)) out.push({ m: mm, color: mm.color.clone(), r: mm.roughness });
      }
    });
    mats.current = out;
    ultimo.current = -1;
  }, [grupo]);
  useFrame(() => {
    const k = ambiente.lluvia;
    if (Math.abs(k - ultimo.current) < 0.002) return;
    ultimo.current = k;
    for (const { m, color, r } of mats.current) {
      m.color.copy(color).multiplyScalar(1 - 0.38 * k);
      m.roughness = r + (0.22 - r) * k;
      m.metalness = 0.15 * k;
    }
  });
}
