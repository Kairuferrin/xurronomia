import { DATOS } from '../../datos/datos';
import { useXurro } from '../../estado/store';
import { Etiqueta } from '../Etiqueta';

export function Riesgos() {
  const setEscenario = useXurro((s) => s.setEscenario);
  const abrir = useXurro((s) => s.abrirSeccion);
  return (
    <ol className="riesgos">
      {DATOS.riesgos.map((r) => {
        const esc = r.escenario ? DATOS.escenarios.find((e) => e.id === r.escenario) : undefined;
        return (
          <li key={r.id}>
            <h3>{r.riesgo}</h3>
            <p>{r.respuesta} <Etiqueta fuente={r.fuente} /></p>
            {r.coste && <p className="nota">Coste: {r.coste.valor} <Etiqueta fuente={r.coste.fuente} nota={r.coste.nota} /></p>}
            {esc && (
              <button type="button" onClick={() => { setEscenario(esc.id); abrir(null); }}>
                Ver escenario: {esc.nombre}
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
