import { DATOS } from '../../datos/datos';
import { eurHoraSocio, gastosFijosMes, margenPorVenta, planMensual } from '../../economia/modelo';
import { fmtEur, fmtNum } from '../../formato';
import { Etiqueta } from '../Etiqueta';

const E = DATOS.equipo;
const N = DATOS.negocio;

export function Equipo() {
  const raciones = DATOS.escenarios[0].racionesDia.valor;
  const plan = planMensual(raciones, margenPorVenta(N.ticketMedio.valor), gastosFijosMes());
  return (
    <div className="equipo">
      <p><strong>{E.nombre}</strong>: «{E.eslogan}»</p>
      <p>{E.texto} <Etiqueta fuente={E.fuente} /></p>
      <p>{E.calendario} <Etiqueta fuente={E.fuente} /></p>
      <h3>¿Cuánto gana cada socio por hora?</h3>
      <p>Con {fmtNum(raciones)} raciones/día, cada socio se lleva {fmtEur(plan.socioMes)} al mes <Etiqueta fuente="derivado" />.</p>
      <div className="tabla-scroll"><table>
        <thead><tr><th>Personas por turno</th><th>Horas por socio al mes</th><th>€/hora por socio</th></tr></thead>
        <tbody>
          {[1, 2, 3, 4].map((p) => (
            <tr key={p}>
              <td>{p}</td>
              <td>{fmtNum((N.horasAperturaDia.valor * N.diasMes.valor * p) / N.socios.valor)}</td>
              <td data-testid={`eurh-${p}`}>{fmtNum(eurHoraSocio(plan.socioMes, p), 1)} €/h <Etiqueta fuente="derivado" /></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p>
        Con más personas por turno, cada socio trabaja más horas al mes pero el beneficio es el mismo, así que gana menos por hora. Añadir una persona solo compensa cuando la cola es el cuello de botella: en hora punta o en días de mucha afluencia, cuando sin ella se pierden ventas. Dentro del remolque caben como máximo{' '}
        {fmtNum(DATOS.capacidad.maxDentro.valor)} personas <Etiqueta fuente={DATOS.capacidad.maxDentro.fuente} nota={DATOS.capacidad.maxDentro.nota} />.
      </p>
    </div>
  );
}
