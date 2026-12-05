import { DATOS } from '../../datos/datos';
import { fmtNum, fmtPct } from '../../formato';
import { Etiqueta } from '../Etiqueta';

const M = DATOS.marketing;

export function Marketing() {
  return (
    <div className="marketing">
      <h3>Redes</h3>
      <p>{M.redes.texto} <Etiqueta fuente={M.redes.fuente} /></p>
      <h3>{M.xrn.nombre}</h3>
      <p>{M.xrn.texto} <Etiqueta fuente={M.xrn.fuente} /> Descuento en el relleno del día: {fmtPct(M.xrn.dip.valor)} <Etiqueta fuente={M.xrn.dip.fuente} nota={M.xrn.dip.nota} /></p>
      <h3>{M.indice.nombre}</h3>
      <p>{M.indice.texto} <Etiqueta fuente={M.indice.fuente} /></p>
      <h3>Campañas</h3>
      <ul>
        {M.campanas.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <p>
        Con {fmtNum(DATOS.negocio.sellosDividendo.valor)} sellos, la tarjeta da el «dividendo» <Etiqueta fuente={DATOS.negocio.sellosDividendo.fuente} />.
        El −{fmtPct(DATOS.descuentoFinal.pct)} de la última media hora del día (18:30–19:00) solo se aplica en la simulación <Etiqueta fuente={DATOS.descuentoFinal.fuente} nota={DATOS.descuentoFinal.nota} />.
      </p>
      <h3>Fuera de redes</h3>
      <ul>
        {M.fueraDeRedes.map((c) => <li key={c}>{c}</li>)}
      </ul>
    </div>
  );
}
