import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { Vector3 } from 'three';
import type { OrbitControls as Controles } from 'three-stdlib';
import { useXurro, xurro, type ObjetoId } from '../estado/store';
import { DATOS } from '../datos/datos';
import { fichas } from '../ui/fichas';
import { PUNTO_BAR } from './Edificios';
import { BASE, L, PUNTOS, VY0 } from './puntos';

const v = (p: Vector3, dy = 0) => new Vector3(p.x, p.y + dy, p.z);

/** Posición de cada marcador y punto al que se acerca la cámara. */
const HOTSPOTS: Record<ObjetoId, Vector3> = {
  // Los marcadores del remolque quedan dentro de la ventanilla o en el lateral, para no tapar el rótulo del techo.
  freidora: v(PUNTOS.freidora, 0.2),
  'freidora-sg': v(PUNTOS.freidoraSG, 0.2),
  pizarra: v(PUNTOS.pizarra, 1.9),
  caja: v(PUNTOS.caja, 0.3),
  remolque: new Vector3(L / 2 + 0.08, BASE + 0.55, 0.55),
  bombona: v(PUNTOS.bombona, 1.2),
  equipo: v(PUNTOS.personal[1], 1.25),
  'vaso-qr': new Vector3(-0.6, VY0 + 0.4, 1.15),
  toldo: new Vector3(PUNTOS.toldo.x - 1.1, PUNTOS.toldo.y - 0.15, PUNTOS.toldo.z + 0.4),
  'bar-facultad': v(PUNTO_BAR, 3),
};

const DURACION = 0.8;
const DISTANCIA = 7;
/** En móvil la hoja inferior tapa ~55vh: el objeto debe quedar en el centro del 45 % de arriba. */
const MOVIL_PX = 768;
const SUBIR_MOVIL = 0.5 - 0.45 / 2;
const ARRIBA = new Vector3(0, 1, 0);
const suave = (t: number) => t * t * (3 - 2 * t);

interface Vista { pos: Vector3; objetivo: Vector3 }

/** Acerca la cámara al objeto seleccionado y la devuelve a la vista previa al cerrar la ficha. */
function CamaraFoco() {
  const camera = useThree((s) => s.camera);
  const controles = useThree((s) => s.controls) as Controles | null;
  const seleccion = useXurro((s) => s.seleccion);
  const previa = useRef<Vista | null>(null);
  const anim = useRef<{ t: number; de: Vista; a: Vista; retorno?: boolean } | null>(null);

  useEffect(() => {
    if (!controles) return;
    const ahora: Vista = { pos: camera.position.clone(), objetivo: controles.target.clone() };
    if (seleccion) {
      // Durante el regreso la pose actual es de paso: la vista original es el destino de esa animación.
      if (!previa.current) previa.current = anim.current?.retorno ? anim.current.a : ahora;
      const foco = HOTSPOTS[seleccion];
      const dir = previa.current.pos.clone().sub(previa.current.objetivo).normalize();
      const objetivo = foco.clone();
      if (window.innerWidth < MOVIL_PX) {
        // apunta por debajo del objeto (en el "arriba" de la pantalla) para que quede sobre la hoja inferior
        const fov = 'fov' in camera ? (camera.fov as number) : 50;
        const alto = 2 * DISTANCIA * Math.tan(((fov * Math.PI) / 180) / 2);
        const arribaPantalla = ARRIBA.clone().addScaledVector(dir, -dir.dot(ARRIBA)).normalize();
        objetivo.addScaledVector(arribaPantalla, -alto * SUBIR_MOVIL);
      }
      anim.current = { t: 0, de: ahora, a: { pos: objetivo.clone().addScaledVector(dir, DISTANCIA), objetivo } };
    } else if (previa.current) {
      anim.current = { t: 0, de: ahora, a: previa.current, retorno: true };
      previa.current = null;
    }
    // Si el usuario cierra la ficha a mitad de animación, también vuelve a la vista previa guardada.
  }, [seleccion, controles, camera]);

  useFrame((_, dt) => {
    const a = anim.current;
    if (!a || !controles) return;
    a.t = Math.min(a.t + dt / DURACION, 1);
    const k = suave(a.t);
    controles.enabled = false;
    camera.position.lerpVectors(a.de.pos, a.a.pos, k);
    controles.target.lerpVectors(a.de.objetivo, a.a.objetivo, k);
    controles.update();
    if (a.t >= 1) {
      anim.current = null;
      controles.enabled = true;
    }
  });
  return null;
}

/** Copia la posición en pantalla del objeto seleccionado a la ficha (variables CSS --fx, --fy). */
function SeguirFicha() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const p = useRef(new Vector3());
  useFrame(() => {
    const id = xurro().seleccion;
    const el = document.querySelector<HTMLElement>('.ficha-obj');
    if (!id || !el) return;
    p.current.copy(HOTSPOTS[id]).project(camera);
    el.style.setProperty('--fx', `${((p.current.x + 1) / 2) * size.width}px`);
    el.style.setProperty('--fy', `${((1 - p.current.y) / 2) * size.height}px`);
  });
  return null;
}

export function Hotspots() {
  const lluvia = useXurro((s) => DATOS.escenarios.find((e) => e.id === s.escenarioId)?.clima === 'lluvia');
  const seleccion = useXurro((s) => s.seleccion);
  useEffect(() => {
    if (!lluvia && xurro().seleccion === 'toldo') xurro().seleccionar(null);
  }, [lluvia]);
  const ids = (Object.keys(HOTSPOTS) as ObjetoId[]).filter((id) => id !== 'toldo' || lluvia);
  return (
    <>
      <CamaraFoco />
      <SeguirFicha />
      {ids.map((id) => (
        <Html key={id} position={HOTSPOTS[id]} center zIndexRange={[8, 0]}>
          <button
            type="button"
            className={`hotspot${seleccion === id ? ' activo' : ''}`}
            aria-label={`Ver ficha: ${fichas[id]().titulo}`}
            data-hotspot={id}
            onClick={() => xurro().seleccionar(seleccion === id ? null : id)}
          >
            +
          </button>
        </Html>
      ))}
    </>
  );
}
