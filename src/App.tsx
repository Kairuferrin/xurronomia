import { lazy, Suspense, useEffect, useState } from 'react';
import * as webgl from './escena/webgl';
import { useXurro, xurro, type SeccionId } from './estado/store';
import { Ficha } from './ui/Ficha';
import { BarraSuperior } from './ui/BarraSuperior';
import { PanelDirecto } from './ui/PanelDirecto';
import { PanelEscenario } from './ui/PanelEscenario';
import { ResumenDia } from './ui/ResumenDia';
import { Seccion } from './ui/Seccion';
import { Numeros } from './ui/secciones/Numeros';
import { Carta } from './ui/secciones/Carta';
import { Ubicacion } from './ui/secciones/Ubicacion';
import { Competencia } from './ui/secciones/Competencia';
import { Marketing } from './ui/secciones/Marketing';
import { Riesgos } from './ui/secciones/Riesgos';
import { Equipo } from './ui/secciones/Equipo';
import { Fuentes } from './ui/secciones/Fuentes';

const CONTENIDO: Partial<Record<SeccionId, () => JSX.Element>> = {
  carta: Carta, numeros: Numeros, ubicacion: Ubicacion, competencia: Competencia,
  marketing: Marketing, riesgos: Riesgos, equipo: Equipo, fuentes: Fuentes,
};

const Escena = lazy(() => import('./escena/Escena'));

const TITULOS: [SeccionId, string][] = [
  ['carta', 'Carta'], ['numeros', 'Números'], ['ubicacion', 'Ubicación'], ['competencia', 'Competencia'],
  ['marketing', 'Marketing'], ['riesgos', 'Riesgos'], ['equipo', 'Equipo'], ['fuentes', 'Fuentes y supuestos'],
];

export default function App() {
  const finDia = useXurro((s) => s.finDia);
  const [cajon, setCajon] = useState<'escenario' | 'directo' | null>(null);
  const [con3D] = useState(() => webgl.soportaWebGL());

  useEffect(() => {
    let id = 0;
    let previo = performance.now();
    const bucle = (ahora: number) => {
      const dt = (ahora - previo) / 1000;
      previo = ahora;
      if (Number.isFinite(dt)) xurro().tick(dt);
      id = requestAnimationFrame(bucle);
    };
    id = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(id);
  }, []);

  const alternar = (c: 'escenario' | 'directo') => setCajon((a) => (a === c ? null : c));

  return (
    <div className="app">
      <BarraSuperior />
      <main className="lienzo">
        {con3D ? (
          <Suspense fallback={null}><Escena /></Suspense>
        ) : (
          <div className="sin-webgl">
            <p>Tu navegador no puede mostrar el 3D. Los números y las secciones siguen disponibles en la barra superior.</p>
          </div>
        )}
      </main>
      <aside className={`lateral izq ${cajon === 'escenario' ? 'abierto' : ''}`}><PanelEscenario /></aside>
      <aside className={`lateral der ${cajon === 'directo' ? 'abierto' : ''}`}><PanelDirecto /></aside>
      <nav className="pestanas">
        <button type="button" aria-pressed={cajon === 'escenario'} className={cajon === 'escenario' ? 'activo' : ''} onClick={() => alternar('escenario')}>Escenario</button>
        <button type="button" aria-pressed={cajon === 'directo'} className={cajon === 'directo' ? 'activo' : ''} onClick={() => alternar('directo')}>En directo</button>
      </nav>
      <Ficha />
      {finDia && <ResumenDia />}
      {TITULOS.map(([id, t]) => {
        const Contenido = CONTENIDO[id];
        return <Seccion key={id} id={id} titulo={t}>{Contenido && <Contenido />}</Seccion>;
      })}
    </div>
  );
}
