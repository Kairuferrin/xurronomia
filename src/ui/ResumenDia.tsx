import { DATOS } from '../datos/datos';
import { margenPorVenta, planMensual, puntoEquilibrio } from '../economia/modelo';
import { useXurro, xurro } from '../estado/store';
import { fmtEur, fmtNum } from '../formato';
import { Etiqueta } from './Etiqueta';

export function ResumenDia() {
  const snap = useXurro((s) => s.snapshot);
  const escenarioId = useXurro((s) => s.escenarioId);
  const planRaciones = useXurro((s) => s.planRaciones);
  const planTicket = useXurro((s) => s.planTicket);

  const esc = DATOS.escenarios.find((e) => e.id === escenarioId)!;
  const raciones = planRaciones ?? esc.racionesDia.valor;
  const ticket = planTicket ?? DATOS.negocio.ticketMedio.valor;
  const margen = margenPorVenta(ticket);
  const plan = planMensual(raciones, margen);
  const equilibrio = puntoEquilibrio(margen);

  return (
    <div className="panel resumen" role="dialog" aria-label="Resumen del día">
      <h3>Fin del día · {esc.nombre}</h3>
      <div className="resumen-cols">
        <div data-testid="resumen-plan">
          <h4>Plan</h4>
          <p>{fmtNum(raciones)} raciones <Etiqueta fuente={esc.racionesDia.fuente} nota={esc.racionesDia.nota} /></p>
          <p>Margen diario: {fmtEur(raciones * margen, 2)} <Etiqueta fuente={DATOS.negocio.ticketMedio.fuente} nota="margen por venta calculado con el ticket medio" /></p>
          <p>Beneficio mensual: {fmtEur(plan.beneficio)} <Etiqueta fuente="derivado" nota="margen mensual − gastos fijos" /></p>
        </div>
        <div data-testid="resumen-sim">
          <h4>Simulación <Etiqueta fuente="supuesto" nota="valores supuestos de demanda y capacidad" /></h4>
          <p>{fmtNum(snap.vendidas)} raciones</p>
          <p>Margen diario: {fmtEur(snap.margen, 2)}</p>
          <p>Ingresos: {fmtEur(snap.ingresos, 2)}</p>
          <p>Ventas perdidas: {fmtNum(snap.perdidas)} · cola máxima: {fmtNum(snap.colaMax)}</p>
          {snap.regalados > 0 && <p>Regalados: {fmtNum(snap.regalados)}</p>}
        </div>
      </div>
      <p className="nota">{snap.vendidas >= equilibrio ? 'Supera' : 'No llega a'} las {fmtNum(equilibrio)} raciones del equilibrio <Etiqueta fuente="derivado" nota="gastos fijos ÷ (días al mes × margen por venta)" />.</p>
      <button type="button" className="destacado" onClick={() => xurro().setVelocidad(5)}>Repetir el día</button>
    </div>
  );
}
