import { DATOS } from '../datos/datos';
import { fmtEur } from '../formato';
import { ENCIMERA, PUNTOS, SUELO_INTERIOR } from './puntos';
import { useXurro } from '../estado/store';
import { mensajePizarra, textoXrn, xrn } from './marketingLogica';
import { FUENTE, rotulo, useTextura, useTexturaClave } from './rotulos';

const ACERO = '#b4b8bb';
const ACEITE = '#c9922e';

function EtiquetaSinGluten() {
  const etiqueta = useTextura(() => rotulo([{ texto: 'SIN GLUTEN', tam: 0.6, peso: 800 }], {
    ancho: 512, alto: 112, fondo: '#2e8b57',
  }));
  return (
    <>
      <mesh position={[0, 0.15, 0.277]}>
        <planeGeometry args={[0.62, 0.14]} />
        <meshStandardMaterial map={etiqueta} />
      </mesh>
      <mesh position={[0, 0.305, -0.255]}>
        <boxGeometry args={[0.7, 0.03, 0.04]} />
        <meshStandardMaterial color="#2e8b57" />
      </mesh>
    </>
  );
}

function Freidora({ x, sinGluten }: { x: number; sinGluten?: boolean }) {
  const z = PUNTOS.freidora.z;
  return (
    <group position={[x, ENCIMERA, z]}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.3, 0.55]} />
        <meshStandardMaterial color={ACERO} metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.302, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.58, 0.4]} />
        <meshStandardMaterial color={ACEITE} roughness={0.15} emissive="#5a3000" emissiveIntensity={0.25} />
      </mesh>
      {sinGluten && <EtiquetaSinGluten />}
    </group>
  );
}

/** Encimera de la pared trasera con las dos freidoras, la dosificadora y la olla de chocolate. */
export function Freidoras() {
  const alto = ENCIMERA - SUELO_INTERIOR;
  return (
    <group>
      <mesh position={[0, SUELO_INTERIOR + alto / 2, -0.6]} receiveShadow>
        <boxGeometry args={[3.3, alto, 0.74]} />
        <meshStandardMaterial color="#d9cdb8" />
      </mesh>
      <Freidora x={PUNTOS.freidora.x} />
      <Freidora x={PUNTOS.freidoraSG.x} sinGluten />
      <mesh position={[1.15, ENCIMERA + 0.25, -0.7]} castShadow>
        <cylinderGeometry args={[0.12, 0.09, 0.5, 10]} />
        <meshStandardMaterial color={ACERO} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[-1.4, ENCIMERA + 0.1, -0.65]} castShadow>
        <cylinderGeometry args={[0.14, 0.13, 0.2, 12]} />
        <meshStandardMaterial color="#8d8a86" metalness={0.5} />
      </mesh>
      <mesh position={[-1.4, ENCIMERA + 0.201, -0.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 12]} />
        <meshStandardMaterial color="#4a2410" roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Caja registradora y datáfono sobre el mostrador. */
export function Caja() {
  const p = PUNTOS.caja;
  return (
    <group position={[p.x, p.y - 0.03, p.z]}>
      <mesh position={[0, 0.05, 0]} castShadow>
        <boxGeometry args={[0.32, 0.1, 0.26]} />
        <meshStandardMaterial color="#3a3633" />
      </mesh>
      <mesh position={[0, 0.17, -0.06]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[0.26, 0.17, 0.02]} />
        <meshStandardMaterial color="#1f2a33" emissive="#3c6e8f" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.28, 0.04, 0.04]} rotation={[-0.2, 0.3, 0]} castShadow>
        <boxGeometry args={[0.08, 0.06, 0.15]} />
        <meshStandardMaterial color="#222" />
      </mesh>
    </group>
  );
}

/** Pizarra de caballete delante del remolque, con la carta y los precios de DATOS. */
export function Pizarra() {
  const escenarioId = useXurro((s) => s.escenarioId);
  // Solo cambia al cruzar una hora simulada, no en cada fotograma.
  const hora = useXurro((s) => Math.floor(s.minuto / 60));
  const tex = useTexturaClave(() => {
    const lineas = DATOS.carta.productos.slice(0, 4).map((p) => ({
      texto: `${p.nombre}  ${fmtEur(p.precio.valor, 2)}`, tam: 0.068, peso: 600, fuente: FUENTE,
    }));
    const cot = xrn(escenarioId, hora);
    return rotulo([
      { texto: 'XURROS', tam: 0.13, peso: 900, color: '#f6d77a' },
      ...lineas,
      { texto: 'sin gluten, mismo precio', tam: 0.055, peso: 500, color: '#9fe0b4' },
      ...mensajePizarra(escenarioId).map((texto) => ({ texto, tam: 0.062, peso: 800, color: '#ffd1c2' })),
      ...textoXrn(cot).map((texto) => ({ texto, tam: 0.055, peso: 700, color: cot.baja ? '#ff9b8a' : '#9fe0b4' })),
    ], { ancho: 512, alto: 768, fondo: '#2f3a33', borde: '#8a5a35', color: '#f4efe4' });
  }, `${escenarioId}|${hora}`);
  const p = PUNTOS.pizarra;
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, -0.45, 0]}>
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0.46, s * 0.14]} rotation={[s * -0.17, s === 1 ? 0 : Math.PI, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.62, 0.92, 0.03]} />
            <meshStandardMaterial color="#8a5a35" />
          </mesh>
          <mesh position={[0, 0, 0.016]}>
            <planeGeometry args={[0.6, 0.9]} />
            <meshStandardMaterial map={tex} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Bombona de butano (naranja) detrás del remolque. */
export function Bombona() {
  const p = PUNTOS.bombona;
  return (
    <group position={[p.x, 0, p.z]}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.56, 14]} />
        <meshStandardMaterial color="#e8731c" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.63, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.1, 8]} />
        <meshStandardMaterial color="#8d8a86" metalness={0.5} />
      </mesh>
    </group>
  );
}

/** Generador portátil (gasolina) detrás del remolque. */
export function Generador() {
  const p = PUNTOS.generador;
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, 0.15, 0]}>
      <mesh position={[0, 0.23, 0]} castShadow>
        <boxGeometry args={[0.58, 0.46, 0.34]} />
        <meshStandardMaterial color="#c9372c" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[0.44, 0.05, 0.08]} />
        <meshStandardMaterial color="#2b2725" />
      </mesh>
      <mesh position={[0, 0.2, -0.172]}>
        <planeGeometry args={[0.4, 0.22]} />
        <meshStandardMaterial color="#5e5a55" />
      </mesh>
    </group>
  );
}
