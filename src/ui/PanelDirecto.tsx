import { DATOS } from '../datos/datos';
import { margenPorVenta, puntoEquilibrio } from '../economia/modelo';
import { useXurro } from '../estado/store';
import { Etiqueta } from './Etiqueta';
import { fmtEur, fmtNum } from '../formato';
import { capacidadHora } from '../sim/capacidad';

export function PanelDirecto() {
  const snap = useXurro((s) => s.snapshot);
  const minuto = useXurro((s) => s.minuto);
  const escenarioId = useXurro((s) => s.escenarioId);
  const equipo = useXurro((s) => s.equipo);
  const aprendizaje = useXurro((s) => s.aprendizaje);
  const planRaciones = useXurro((s) => s.planRaciones);
  const planTicket = useXurro((s) => s.planTicket);

  const esc = DATOS.escenarios.find((e) => e.id === escenarioId)!;
  const objetivo = planRaciones ?? esc.racionesDia.valor;
  const ticket = planTicket ?? DATOS.negocio.ticketMedio.valor;
  const equilibrio = puntoEquilibrio(margenPorVenta(ticket));
  const cap = capacidadHora(equipo, { aprendizaje });
  const descuento = DATOS.descuentoFinal.ventanas.some(([a, b]) => minuto >= a && minuto < b);
  const pct = (n: number, d: number) => `${Math.min(100, d > 0 ? (n / d) * 100 : 0)}%`;
  const superado = snap.vendidas >= equilibrio;

  return (
    <div className="panel panel-directo">
      <h3>Hoy, en directo</h3>
      {descuento && <p className="aviso">−20 % activo</p>}
      <dl className="cifras">
        <dt>Raciones vendidas</dt><dd data-testid="vendidas">{fmtNum(snap.vendidas)}</dd>
        <dt>Ingresos (IVA incl.)</dt><dd>{fmtEur(snap.ingresos, 2)}</dd>
        <dt>Margen acumulado</dt><dd>{fmtEur(snap.margen, 2)}</dd>
        <dt>Cola ahora</dt><dd>{fmtNum(snap.cola.length)}</dd>
        <dt>Ventas perdidas</dt><dd>{fmtNum(snap.perdidas)}</dd>
        <dt>Capacidad por hora <Etiqueta fuente="supuesto" nota="pendiente de entrevista" /></dt><dd>{fmtNum(cap.totalHora, 1)}</dd>
        <dt>Cuello de botella</dt><dd>{cap.cuello === 'freidora' ? 'freidora' : 'atención'}</dd>
      </dl>
      <p className="barra-texto">
        <span>Punto de equilibrio: {fmtNum(equilibrio)} {superado ? '✓' : ''}</span>{' '}
        <Etiqueta fuente="derivado" nota="gastos fijos ÷ (días al mes × margen por venta)" />
      </p>
      <div className="progreso"><div className={superado ? 'ok' : ''} style={{ width: pct(snap.vendidas, equilibrio) }} /></div>
      <div className="progreso"><div style={{ width: pct(snap.vendidas, objetivo) }} /></div>
      <p className="nota">{fmtNum(snap.vendidas)} / {fmtNum(objetivo)} raciones objetivo <Etiqueta fuente={esc.racionesDia.fuente} nota={esc.racionesDia.nota} /></p>
      <p className="nota">Ticket medio {fmtEur(ticket, 2)} <Etiqueta fuente={DATOS.negocio.ticketMedio.fuente} nota={DATOS.negocio.ticketMedio.nota} /></p>
      <p className="nota">Simulación con valores supuestos <Etiqueta fuente="supuesto" nota="ventas, cola y pérdidas salen de supuestos de demanda y capacidad" /></p>
    </div>
  );
}
