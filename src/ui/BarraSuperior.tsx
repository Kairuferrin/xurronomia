import { useXurro, type SeccionId } from '../estado/store';
import { fmtHora } from '../formato';

const SECCIONES: [SeccionId, string][] = [
  ['carta', 'Carta'], ['numeros', 'Números'], ['curso', 'Curso entero'], ['ubicacion', 'Ubicación'], ['competencia', 'Competencia'],
  ['marketing', 'Marketing'], ['riesgos', 'Riesgos'], ['equipo', 'Equipo'], ['fuentes', 'Fuentes y supuestos'],
];

export function BarraSuperior() {
  const minuto = useXurro((s) => s.minuto);
  const seccion = useXurro((s) => s.seccion);
  const abrir = useXurro((s) => s.abrirSeccion);
  return (
    <header className="barra">
      <img className="logo" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={26} height={26} />
      <strong className="marca">Xurronomía</strong>
      <nav className="barra-nav">
        <button type="button" className={seccion === null ? 'activo' : ''} onClick={() => abrir(null)}>Escena</button>
        {SECCIONES.map(([id, nombre]) => (
          <button type="button" key={id} className={seccion === id ? 'activo' : ''} onClick={() => abrir(id)}>
            {nombre}
          </button>
        ))}
      </nav>
      <button type="button" className="boton-visita" onClick={() => useXurro.getState().setVisita(0)}>Visita guiada</button>
      <span className="reloj">Martes {fmtHora(minuto)}</span>
    </header>
  );
}
