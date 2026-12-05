import { DATOS } from '../../datos/datos';
import { valorPartida } from '../../economia/modelo';
import { fmtEur, fmtNum, fmtPct } from '../../formato';
import { Etiqueta } from '../Etiqueta';
import { PanelQueSiPasaria } from '../PanelQueSiPasaria';
import { usePlan } from '../usePlan';

const N = DATOS.negocio;
const RC = DATOS.gastosFijos.refCanonPct;

export function Numeros() {
  const { raciones, ticket, foodCost, canon, butano, fijos, margen, equilibrio, plan, extraCosteVenta } = usePlan();

  const iva = 1 + N.iva.valor;
  const sinIva = ticket / iva;
  const food = (foodCost * ticket) / iva;
  const totalInv = DATOS.inversion.partidas.reduce((a, p) => a + p.dato.valor, 0);
  const est = DATOS.facultad.estudiantes;

  return (
    <div className="numeros">
      <PanelQueSiPasaria />

      <h3>Inversión</h3>
      <table>
        <tbody>
          {DATOS.inversion.partidas.map((p) => (
            <tr key={p.nombre}>
              <td>{p.nombre}</td><td>{fmtEur(p.dato.valor)}</td><td><Etiqueta fuente={p.dato.fuente} nota={p.dato.nota} /></td>
            </tr>
          ))}
          <tr><th>Total</th><th>{fmtEur(totalInv)}</th><td><Etiqueta fuente="derivado" /></td></tr>
        </tbody>
      </table>
      <p>El inversor aporta ≈{fmtEur(N.inversionInversor.valor)} a cambio del {fmtPct(N.partInversor.valor)}.</p>

      <h3>Gastos fijos al mes</h3>
      <table>
        <tbody>
          {DATOS.gastosFijos.partidas.map((p) => (
            <tr key={p.nombre}>
              <td>{p.nombre}</td><td>{fmtEur(valorPartida(p.nombre, p.dato.valor, { canon, butano }))}</td><td><Etiqueta fuente={p.dato.fuente} nota={p.dato.nota} /></td>
            </tr>
          ))}
          <tr><th>Total</th><th>{fmtEur(fijos)}</th><td><Etiqueta fuente="derivado" /></td></tr>
        </tbody>
      </table>
      <p className="nota" data-testid="ref-canon">
        Referencia para el canon: la UB pide a las cafeterías de sus facultades un mínimo del {fmtPct(RC.valor)} de la facturación{' '}
        <Etiqueta fuente={RC.fuente} nota={RC.nota} />. Con {fmtNum(raciones)} raciones/día serían ≈{fmtEur(raciones * N.diasMes.valor * (ticket / (1 + N.iva.valor)) * RC.valor)}/mes
        (sobre la facturación sin IVA) <Etiqueta fuente="derivado" />.
      </p>

      <h3>Margen por venta, paso a paso</h3>
      <ol>
        <li>Ticket medio con IVA: {fmtEur(ticket, 2)} <Etiqueta fuente={N.ticketMedio.fuente} nota={N.ticketMedio.nota} /> (ya incluye el −5 % UB)</li>
        <li>Sin IVA ({fmtPct(N.iva.valor)}): {fmtEur(sinIva, 2)} <Etiqueta fuente="derivado" /></li>
        <li>Food cost ({fmtPct(foodCost)}): −{fmtEur(food, 2)} <Etiqueta fuente={N.foodCost.fuente} nota={N.foodCost.nota} /></li>
        <li>Envase: −{fmtEur(N.envase.valor, 2)} <Etiqueta fuente={N.envase.fuente} /></li>
        <li>Datáfono: −{fmtEur(N.datafono.valor, 2)} <Etiqueta fuente={N.datafono.fuente} /></li>
        {extraCosteVenta > 0 && (
          <li>Chocolate y vaso regalados (día de lluvia): −{fmtEur(extraCosteVenta, 2)} <Etiqueta fuente="supuesto" nota="chocolate derivado + vaso supuesto" /></li>
        )}
        <li><strong>Margen: {fmtEur(margen, 2)}</strong> <Etiqueta fuente="derivado" /></li>
      </ol>

      <h3>Punto de equilibrio</h3>
      <p>
        {fmtEur(fijos)} ÷ ({fmtNum(N.diasMes.valor)} días × {fmtEur(margen, 2)}) = {fmtNum(equilibrio)} raciones/día{' '}
        <Etiqueta fuente="derivado" />
      </p>

      <h3>Reparto con {fmtNum(raciones)} raciones/día</h3>
      <p>
        Beneficio {fmtEur(plan.beneficio)}/mes · inversor ({fmtPct(N.partInversor.valor)}) {fmtEur(plan.inversorMes)}/mes · cada socio ({fmtPct(1 - N.partInversor.valor)} ÷ {N.socios.valor}){' '}
        {fmtEur(plan.socioMes)}/mes <Etiqueta fuente="derivado" />
      </p>
      <p className="aviso">
        Ojo: el negocio genera los {fmtEur(N.inversionInversor.valor)} en ≈{plan.mesesGenerarInversion === null ? '—' : fmtNum(plan.mesesGenerarInversion)} meses lectivos,
        pero eso no es lo que tarda el inversor en recuperar su dinero: a él solo le toca el {fmtPct(N.partInversor.valor)}
        {plan.mesesRecuperacionInversor === null ? '' : ` (≈ ${fmtNum(plan.mesesRecuperacionInversor)} meses lectivos, ≈ ${fmtNum(plan.mesesRecuperacionInversor / 10, 1)} cursos)`}.
      </p>

      <h3>Referencia de mercado</h3>
      <p>
        Churrerías reales venden {N.refMercadoRacionesDia.valor} raciones/día (El Español); {fmtNum(raciones)} es una cifra prudente{' '}
        <Etiqueta fuente={N.refMercadoRacionesDia.fuente} nota={N.refMercadoRacionesDia.nota} />
      </p>
      <p>
        La facultad tiene {fmtNum(est.valor)} estudiantes <Etiqueta fuente={est.fuente} nota={est.nota} />: {fmtNum(raciones)} raciones/día son{' '}
        <strong>{fmtPct(raciones / est.valor)}</strong> de ellos al día <Etiqueta fuente="derivado" />.
      </p>
    </div>
  );
}
