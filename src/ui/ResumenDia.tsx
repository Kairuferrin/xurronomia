import { DATOS } from '../datos/datos';
import { useXurro, xurro } from '../estado/store';
import { fmtEur, fmtNum, fmtPct } from '../formato';
import { Etiqueta } from './Etiqueta';
import { NotaExtraCoste } from './PanelQueSiPasaria';
import { usePlan } from './usePlan';

const L = DATOS.lanzamiento;
const UMBRAL = DATOS.capacidad.umbralAbandono;

export function ResumenDia() {
  const snap = useXurro((s) => s.snapshot);
  const { esc, raciones, margen, plan, equilibrio, campana, extraCosteVenta } = usePlan();

  // Explicación de la diferencia entre el plan y la simulación (spec §7.5 bis).
  const dif = raciones - snap.vendidas;
  const partes: string[] = [];
  partes.push(
    dif > 0
      ? `Se vendieron ${fmtNum(dif)} raciones menos que el plan.`
      : dif < 0
        ? `Se vendieron ${fmtNum(-dif)} raciones más que el plan.`
        : 'Se vendió justo lo que decía el plan.',
  );
  partes.push(
    snap.perdidas > 0
      ? `${fmtNum(snap.perdidas)} se perdieron porque la cola llegó a ${fmtNum(UMBRAL.valor)} personas y la gente se fue: ahí manda la capacidad.`
      : `Nadie se fue por la cola (se va quien la ve con ${fmtNum(UMBRAL.valor)} personas).`,
  );
  if (snap.vendidasDescuento > 0) {
    partes.push(`${fmtNum(snap.vendidasDescuento)} se vendieron con el −${fmtPct(DATOS.descuentoFinal.pct)} de la última media hora del día (18:30–19:00), que el plan no incluye.`);
  }
  if (extraCosteVenta > 0) {
    partes.push(`Con la lluvia se regaló el chocolate con cada ración, así que cada venta deja ${fmtEur(extraCosteVenta, 2)} menos.`);
  }
  if (snap.regalados > 0) partes.push(`Además se regalaron ${fmtNum(snap.regalados)} churros a seguidores nuevos.`);

  return (
    <div className="panel resumen" role="dialog" aria-label="Resumen del día">
      <h3>Fin del día · {esc.nombre}</h3>
      <div className="resumen-cols">
        <div data-testid="resumen-plan">
          <h4>Plan</h4>
          <p>{fmtNum(raciones)} raciones <Etiqueta fuente={esc.racionesDia.fuente} nota={esc.racionesDia.nota} /></p>
          <p>Margen diario: {fmtEur(raciones * margen, 2)} <Etiqueta fuente="derivado" nota="raciones × margen por venta del plan" /></p>
          {campana ? (
            <>
              <p>Coste de la campaña: {fmtEur(campana.coste)} <Etiqueta fuente="derivado" nota={`${fmtNum(campana.regalos)} churros × ${fmtEur(L.costeRegalo.valor, 2)}`} /></p>
              <p>Seguidores nuevos: {fmtNum(campana.regalos)} <Etiqueta fuente={L.regalos.fuente} nota={L.regalos.nota} /></p>
            </>
          ) : (
            <p>Beneficio mensual: {fmtEur(plan.beneficio)} <Etiqueta fuente="derivado" nota="si todo el mes fuera así: margen mensual − gastos fijos" /></p>
          )}
        </div>
        <div data-testid="resumen-sim">
          <h4>Simulación <Etiqueta fuente="supuesto" nota="valores supuestos de demanda y capacidad" /></h4>
          <p>{fmtNum(snap.vendidas)} raciones</p>
          <p>Margen diario: {fmtEur(snap.margen, 2)}</p>
          <p>Ingresos: {fmtEur(snap.ingresos, 2)}</p>
          <p>Ventas perdidas: {fmtNum(snap.perdidas)} · cola máxima: {fmtNum(snap.colaMax)}</p>
          {snap.regalados > 0 && (
            <p>Regalados: {fmtNum(snap.regalados)} (coste: {fmtEur(snap.regalados * L.costeRegalo.valor)}) <Etiqueta fuente="derivado" nota={`churros regalados × ${fmtEur(L.costeRegalo.valor, 2)}`} /></p>
          )}
        </div>
      </div>
      <p className="nota" data-testid="resumen-explicacion">{partes.join(' ')}</p>
      <NotaExtraCoste extra={extraCosteVenta} />
      <p className="nota">{snap.vendidas >= equilibrio ? 'Supera' : 'No llega a'} las {fmtNum(equilibrio)} raciones del equilibrio <Etiqueta fuente="derivado" nota="gastos fijos ÷ (días al mes × margen por venta)" />.</p>
      <button type="button" className="destacado" onClick={() => xurro().setVelocidad(5)}>Repetir el día</button>
    </div>
  );
}
