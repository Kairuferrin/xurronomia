import { DATOS } from '../datos/datos';
import { useXurro, xurro, type Velocidad } from '../estado/store';
import { equipoPorDefecto } from '../sim/capacidad';
import { fmtHora } from '../formato';

const VELOCIDADES: [Velocidad, string][] = [[0, 'Pausa'], [1, '×1'], [5, '×5'], [20, '×20']];
const PERSONAS = [1, 2, 3, 4] as const;

export function PanelEscenario() {
  const escenarioId = useXurro((s) => s.escenarioId);
  const velocidad = useXurro((s) => s.velocidad);
  const equipo = useXurro((s) => s.equipo);
  const aprendizaje = useXurro((s) => s.aprendizaje);
  const s = xurro;
  return (
    <div className="panel panel-escenario">
      <h3>Escenario</h3>
      <div className="fichas">
        {DATOS.escenarios.map((e) => (
          <button type="button" key={e.id} aria-pressed={e.id === escenarioId} className={e.id === escenarioId ? 'activo' : ''} onClick={() => s().setEscenario(e.id)}>
            {e.nombre}
          </button>
        ))}
        <button type="button" className="destacado" onClick={() => s().saltarA(DATOS.oleadas.horaPunta - 5)}>Hora punta</button>
      </div>
      <h4>Velocidad del tiempo</h4>
      <div className="fichas">
        {VELOCIDADES.map(([v, t]) => (
          <button
            type="button" key={v} aria-pressed={v === velocidad} className={v === velocidad ? 'activo' : ''}
            onClick={() => s().setVelocidad(v)}
          >
            {t}
          </button>
        ))}
      </div>
      <h4>Ir a</h4>
      <div className="fichas">
        <button type="button" onClick={() => s().saltarA(480)}>{fmtHora(480)}</button>
        <button type="button" onClick={() => s().saltarA(960)}>{fmtHora(960)}</button>
        <button type="button" onClick={() => s().reiniciarDia()}>Reiniciar día</button>
      </div>
      <h4>Personas en el turno</h4>
      <div className="fichas">
        {PERSONAS.map((n) => (
          <button
            type="button" key={n} aria-label={`${n} ${n === 1 ? 'persona' : 'personas'}`}
            aria-pressed={equipo.length === n} className={equipo.length === n ? 'activo' : ''} onClick={() => s().setEquipo(equipoPorDefecto(n))}
          >
            {n}
          </button>
        ))}
      </div>
      <label className="casilla">
        <input type="checkbox" checked={aprendizaje} onChange={(e) => s().setAprendizaje(e.target.checked)} />
        primeras semanas (aprendizaje)
      </label>
    </div>
  );
}
