import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { MapaIntro } from './mapa/MapaIntro';
import * as webgl from './escena/webgl';
import { useXurro, xurro, type SeccionId } from './estado/store';
import { Ficha } from './ui/Ficha';
import { VisitaGuiada } from './ui/VisitaGuiada';
import { ObjetosMovil, ResumenPestana } from './ui/BarraMovil';
import { BarraSuperior } from './ui/BarraSuperior';
import { PanelDirecto } from './ui/PanelDirecto';
import { PanelEscenario } from './ui/PanelEscenario';
import { ResumenDia } from './ui/ResumenDia';
import { Seccion } from './ui/Seccion';
import { Numeros } from './ui/secciones/Numeros';
import { Curso } from './ui/secciones/Curso';
import { Carta } from './ui/secciones/Carta';
import { Ubicacion } from './ui/secciones/Ubicacion';
import { Competencia } from './ui/secciones/Competencia';
import { Marketing } from './ui/secciones/Marketing';
import { Riesgos } from './ui/secciones/Riesgos';
import { Equipo } from './ui/secciones/Equipo';
import { Fuentes } from './ui/secciones/Fuentes';

const CONTENIDO: Partial<Record<SeccionId, () => JSX.Element>> = {
  carta: Carta, numeros: Numeros, curso: Curso, ubicacion: Ubicacion, competencia: Competencia,
  marketing: Marketing, riesgos: Riesgos, equipo: Equipo, fuentes: Fuentes,
};

const cargarEscena = () => import('./escena/Escena');
const Escena = lazy(cargarEscena);

const TITULOS: [SeccionId, string][] = [
  ['carta', 'Carta'], ['numeros', 'Números'], ['curso', 'Un curso entero'], ['ubicacion', 'Ubicación'], ['competencia', 'Competencia'],
  ['marketing', 'Marketing'], ['riesgos', 'Riesgos'], ['equipo', 'Equipo'], ['fuentes', 'Fuentes y supuestos'],
];

export default function App() {
  const finDia = useXurro((s) => s.finDia);
  const [cajon, setCajon] = useState<'escenario' | 'directo' | null>(null);
  const introVista = useXurro((s) => s.introVista);
  const visitaActiva = useXurro((s) => s.visita !== null);
  const [saliendo, setSaliendo] = useState(false);
  const [con3D] = useState(() => webgl.soportaWebGL());

  // El reloj de la simulación espera mientras se ve el mapa.
  const introRef = useRef(introVista);
  introRef.current = introVista;
  useEffect(() => {
    let id = 0;
    let previo = performance.now();
    const bucle = (ahora: number) => {
      const dt = (ahora - previo) / 1000;
      previo = ahora;
      if (Number.isFinite(dt) && introRef.current) xurro().tick(dt);
      id = requestAnimationFrame(bucle);
    };
    id = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(id);
  }, []);

  // Precarga el 3D mientras se ve el mapa.
  useEffect(() => { if (!introVista && con3D) void cargarEscena(); }, [introVista, con3D]);

  // El mapa se desvanece solo cuando la intro termina durante la sesión (false -> true).
  const previaIntro = useRef(introVista);
  useEffect(() => {
    const antes = previaIntro.current;
    previaIntro.current = introVista;
    if (!introVista) { setSaliendo(false); return; }
    if (antes) return;
    setSaliendo(true);
    const t = setTimeout(() => setSaliendo(false), 1000);
    return () => clearTimeout(t);
  }, [introVista]);

  const alternar = (c: 'escenario' | 'directo') => setCajon((a) => (a === c ? null : c));

  return (
    <div className="app">
      <BarraSuperior />
      <main className="lienzo">
        {con3D && introVista ? (
          <Suspense fallback={null}><Escena /></Suspense>
        ) : !con3D ? (
          <div className="sin-webgl">
            <p>Tu navegador no puede mostrar el 3D. Los números y las secciones siguen disponibles en la barra superior.</p>
          </div>
        ) : null}
      </main>
      {(!introVista || saliendo) && <MapaIntro saliendo={introVista} />}
      <aside className={`lateral izq ${cajon === 'escenario' ? 'abierto' : ''}`}><PanelEscenario /></aside>
      <aside className={`lateral der ${cajon === 'directo' ? 'abierto' : ''}`}><PanelDirecto /></aside>
      {con3D && introVista && cajon === null && !visitaActiva && <ObjetosMovil />}
      <nav className="pestanas">
        <button type="button" aria-pressed={cajon === 'escenario'} className={cajon === 'escenario' ? 'activo' : ''} onClick={() => alternar('escenario')}><ResumenPestana cual="escenario" /></button>
        <button type="button" aria-pressed={cajon === 'directo'} className={cajon === 'directo' ? 'activo' : ''} onClick={() => alternar('directo')}><ResumenPestana cual="directo" /></button>
      </nav>
      <Ficha />
      <VisitaGuiada />
      {finDia && <ResumenDia />}
      {TITULOS.map(([id, t]) => {
        const Contenido = CONTENIDO[id];
        return <Seccion key={id} id={id} titulo={t}>{Contenido && <Contenido />}</Seccion>;
      })}
    </div>
  );
}
