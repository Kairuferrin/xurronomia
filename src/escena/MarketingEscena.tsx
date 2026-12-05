import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { DATOS } from '../datos/datos';
import { estaAbierto, useXurro } from '../estado/store';
import { fmtPct } from '../formato';
import { enVentana } from './marketingLogica';
import { VY0, W } from './puntos';
import { rotulo, useTextura } from './rotulos';

const MARRON = '#7a3e1d';
const CREMA = '#f4e3c3';

/** Cartel sobre un poste, girado hacia la cámara. `escala` anima su aparición. */
function Cartel({ textura, pos, giro = 0.75, ancho = 1.1, alto = 0.75, escala }: {
  textura: THREE.Texture; pos: [number, number, number]; giro?: number; ancho?: number; alto?: number;
  escala?: React.Ref<THREE.Group>;
}) {
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <group ref={escala}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 1.1, 6]} />
          <meshStandardMaterial color="#5b514a" />
        </mesh>
        <group position={[0, 1.1 + alto / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[ancho, alto, 0.04]} />
            <meshStandardMaterial color={MARRON} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[ancho - 0.06, alto - 0.06]} />
            <meshStandardMaterial map={textura} />
          </mesh>
          <mesh position={[0, 0, -0.022]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[ancho - 0.06, alto - 0.06]} />
            <meshStandardMaterial map={textura} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Aparece y desaparece con una escala suave. */
function useAparicion(visible: boolean) {
  const g = useRef<THREE.Group>(null!);
  const k = useRef(visible ? 1 : 0);
  const listo = useRef(false);
  const objetivo = useRef(visible);
  objetivo.current = visible;
  useFrame((_, dt) => {
    const o = g.current;
    if (!o) return;
    const t = objetivo.current ? 1 : 0;
    if (k.current === t && listo.current) return;
    listo.current = true;
    k.current += (t - k.current) * Math.min(1, dt * 6);
    if (Math.abs(k.current - t) < 0.01) k.current = t;
    o.scale.setScalar(Math.max(0.001, k.current));
    o.visible = k.current > 0.01;
  });
  return g;
}

/** Dos carteles fijos junto a los caminos. */
function CartelesCamino() {
  const redes = useTextura(() => rotulo([
    { texto: 'XURRONOMÍA', tam: 0.2, color: CREMA, peso: 900 },
    { texto: DATOS.marketing.redes.texto.replace('.', ''), tam: 0.12, color: '#f6d77a', peso: 700 },
    { texto: DATOS.equipo.eslogan, tam: 0.075, color: CREMA, peso: 500 },
  ], { ancho: 512, alto: 352, fondo: '#3b2314', borde: '#c0392b' }));
  const sellos = useTextura(() => rotulo([
    { texto: 'Acciones Xurronomía', tam: 0.13, color: '#3b2314', peso: 900 },
    { texto: '10 sellos = dividendo', tam: 0.1, color: '#c0392b', peso: 700 },
    { texto: 'pide tu tarjeta', tam: 0.075, color: '#3b2314', peso: 500 },
  ], { ancho: 512, alto: 352, fondo: '#f6d77a', borde: MARRON }));
  return (
    <>
      <Cartel textura={redes} pos={[4.3, 0, 6.9]} />
      <Cartel textura={sellos} pos={[7.6, 0, 3.0]} giro={0.9} />
    </>
  );
}

/** Patrón tipo QR determinista (solo decorativo). */
function qr() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (!g) return t;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#111';
  const n = 11, s = 128 / n;
  let a = 12345;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const esquina = (x < 3 && y < 3) || (x > n - 4 && y < 3) || (x < 3 && y > n - 4);
    a = (Math.imul(a, 1103515245) + 12345) >>> 0;
    // Esquinas: marco con hueco central (aspecto de QR); resto: ruido determinista.
    const lx = x % (n - 3), ly = y % (n - 3);
    const lleno = esquina ? !(lx === 1 && ly === 1) : ((a >>> 16) & 1) === 1;
    if (lleno) g.fillRect(x * s, y * s, s, s);
  }
  return t;
}

/** Vasos con QR sobre el mostrador. */
function VasosQR() {
  const tex = useTextura(qr);
  const y = VY0 + 0.045;
  return (
    <group>
      {[-0.95, -0.6, -0.25].map((x, i) => (
        <group key={x} position={[x, y, W / 2 + 0.12 + (i === 1 ? 0.06 : 0)]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.034, 0.12, 12]} />
            <meshStandardMaterial color="#fbf7f0" />
          </mesh>
          <mesh position={[0, 0.06, 0.0385]}>
            <planeGeometry args={[0.05, 0.05]} />
            <meshStandardMaterial map={tex} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Cartel "−20 % última media hora" durante las ventanas de descuento. */
function CartelDescuento() {
  const dentro = useXurro((s) => enVentana(s.minuto, DATOS.descuentoFinal.ventanas));
  const tex = useTextura(() => rotulo([
    { texto: `−${fmtPct(DATOS.descuentoFinal.pct)}`, tam: 0.42, color: '#fbf7f0', peso: 900 },
    { texto: 'última media hora', tam: 0.14, color: '#fbf7f0', peso: 700 },
  ], { ancho: 512, alto: 352, fondo: '#c0392b', borde: '#fbf7f0' }));
  const g = useAparicion(dentro);
  return <Cartel textura={tex} pos={[-2.1, 0, 2.7]} giro={0.5} escala={g} />;
}

/** Lanzamiento: una persona reparte vales junto al camino y, en las ventanas de regalo, hay cartel. */
function Repartidor() {
  const activo = useXurro((s) => s.escenarioId === 'lanzamiento' && estaAbierto(s.minuto));
  const regalo = useXurro((s) => s.escenarioId === 'lanzamiento' && enVentana(s.minuto, DATOS.lanzamiento.ventanas));
  const tex = useTextura(() => rotulo([
    { texto: 'Churro gratis', tam: 0.2, color: '#3b2314', peso: 900 },
    { texto: 'por seguirnos', tam: 0.16, color: '#c0392b', peso: 800 },
  ], { ancho: 512, alto: 352, fondo: '#f6d77a', borde: MARRON }));
  const gFigura = useAparicion(activo);
  const gCartel = useAparicion(regalo);
  const brazo = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (brazo.current) brazo.current.rotation.z = -1.1 + Math.sin(clock.elapsedTime * 3) * 0.3;
  });
  return (
    <>
      <group position={[-3.4, 0, 5.2]} rotation={[0, 0.9, 0]}>
        <group ref={gFigura}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <capsuleGeometry args={[0.2, 0.75, 4, 10]} />
            <meshStandardMaterial color="#c0392b" />
          </mesh>
          <mesh position={[0, 1.6, 0]} castShadow>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color="#d9a47e" />
          </mesh>
          <mesh position={[0, 1.7, 0]} castShadow>
            <sphereGeometry args={[0.165, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#3b2314" />
          </mesh>
          {/* brazo extendido con un vale */}
          <group ref={brazo} position={[0.2, 1.3, 0]}>
            <mesh position={[0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.055, 0.4, 3, 8]} />
              <meshStandardMaterial color="#c0392b" />
            </mesh>
            <mesh position={[0.55, 0.02, 0]} rotation={[0, 0, 0.3]}>
              <boxGeometry args={[0.12, 0.08, 0.01]} />
              <meshStandardMaterial color="#fbf7f0" />
            </mesh>
          </group>
        </group>
      </group>
      <Cartel textura={tex} pos={[-4.4, 0, 3.9]} giro={0.8} escala={gCartel} />
    </>
  );
}

export function MarketingEscena() {
  return (
    <group>
      <CartelesCamino />
      <VasosQR />
      <CartelDescuento />
      <Repartidor />
    </group>
  );
}
