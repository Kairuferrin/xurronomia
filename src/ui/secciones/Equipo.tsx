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
      <table>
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
      </table>
      <p>
        Reflexión: poner más gente en el turno no vende más por sí solo; las ventas dependen de cuántos estudiantes pasan, y el beneficio se reparte entre las mismas horas
        más largas. Solo compensa una persona más si la cola es el cuello de botella, es decir, si hoy se pierden ventas por esperar. Dentro del remolque caben como máximo{' '}
        {fmtNum(DATOS.capacidad.maxDentro.valor)} personas <Etiqueta fuente={DATOS.capacidad.maxDentro.fuente} nota={DATOS.capacidad.maxDentro.nota} />.
      </p>
    </div>
  );
}
