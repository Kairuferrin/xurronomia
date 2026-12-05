import { useMemo, useState } from 'react';
import { DATOS } from '../../datos/datos';
import { simularCurso, TIPOS, type TipoDia } from '../../economia/curso';
import { eurHoraSocio } from '../../economia/modelo';
import { capacidadHora, equipoPorDefecto } from '../../sim/capacidad';
import { fmtEur, fmtNum, fmtPct } from '../../formato';
import { Etiqueta } from '../Etiqueta';

const NOMBRE_TIPO: Record<TipoDia, string> = {
  normal: 'Normal', lluvia: 'Lluvia', calor: 'Calor', examenes: 'Exámenes', lanzamiento: 'Lanzamiento',
};
const CORTO = (n: string) => n.slice(0, 3);

/** Barras del beneficio de cada mes y línea del acumulado. */
function Grafico({ meses }: { meses: ReturnType<typeof simularCurso>['meses'] }) {
  const W = 360, H = 190, PAD_I = 44, PAD_D = 8, PAD_A = 10, PAD_B = 24;
  const maxAcum = Math.max(...meses.map((m) => m.acumulado), 1);
  const minVal = Math.min(0, ...meses.map((m) => Math.min(m.beneficio, m.acumulado)));
  const y = (v: number) => PAD_A + ((maxAcum - v) / (maxAcum - minVal)) * (H - PAD_A - PAD_B);
  const paso = (W - PAD_I - PAD_D) / meses.length;
  const x = (i: number) => PAD_I + paso * i + paso / 2;
  const marcas = [0, maxAcum / 2, maxAcum].map((v) => Math.round(v / 1000) * 1000);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="grafico-curso" role="img"
      aria-label="Beneficio de cada mes (barras) y beneficio acumulado del curso (línea)">
      {marcas.map((v) => (
        <g key={v}>
          <line x1={PAD_I} x2={W - PAD_D} y1={y(v)} y2={y(v)} className="rejilla" />
          <text x={PAD_I - 4} y={y(v) + 3} textAnchor="end" className="eje">{fmtNum(v / 1000)} k€</text>
        </g>
      ))}
      {meses.map((m, i) => (
        <g key={m.id}>
          <rect x={x(i) - paso * 0.3} width={paso * 0.6} y={Math.min(y(m.beneficio), y(0))}
            height={Math.abs(y(m.beneficio) - y(0))} className={m.beneficio >= 0 ? 'barra-pos' : 'barra-neg'}>
            <title>{`${m.nombre}: ${fmtEur(m.beneficio)} (acumulado ${fmtEur(m.acumulado)})`}</title>
          </rect>
          <text x={x(i)} y={H - 8} textAnchor="middle" className="eje">{CORTO(m.nombre)}</text>
        </g>
      ))}
      <polyline className="linea-acum" points={meses.map((m, i) => `${x(i)},${y(m.acumulado)}`).join(' ')} />
      {meses.map((m, i) => <circle key={m.id} cx={x(i)} cy={y(m.acumulado)} r={2.5} className="punto-acum" />)}
    </svg>
  );
}

export function Curso() {
  const [personas, setPersonas] = useState<2 | 3>(2);
  const [formacion, setFormacion] = useState(true);
  const c = useMemo(() => simularCurso({ personas, formacionPrevia: formacion }), [personas, formacion]);
  const N = DATOS.negocio;
  const C = DATOS.curso;
  const diferencia = c.beneficio - c.beneficioPlan;
  const eurHora = eurHoraSocio(c.socio / c.meses.length, personas);
  const cap2 = capacidadHora(equipoPorDefecto(2));
  const cap3 = capacidadHora(equipoPorDefecto(3));
  const mismaCapacidad = Math.abs(cap2.totalHora - cap3.totalHora) < 1e-9;

  return (
    <div className="curso">
      <p>
        Un día no es un curso. Aquí se simula de septiembre a junio, mezclando días normales con lluvia, calor, exámenes y el lanzamiento.
        Cada tipo de día pasa por la misma simulación que la escena, con colas, ventas perdidas y el −{fmtPct(DATOS.descuentoFinal.pct)} de las 18:30.
      </p>
      <div className="fichas" role="group" aria-label="Opciones del curso">
        <button type="button" className={personas === 2 ? 'activo' : ''} aria-pressed={personas === 2} onClick={() => setPersonas(2)}>2 por turno</button>
        <button type="button" className={personas === 3 ? 'activo' : ''} aria-pressed={personas === 3} onClick={() => setPersonas(3)}>3 por turno</button>
      </div>
      {mismaCapacidad && (
        <p className="aviso-suave" data-testid="curso-aviso-personas">
          Con 2 o 3 por turno se vende lo mismo: el límite es la freidora (unas {fmtNum(cap2.freidoraHora)} raciones/hora), no la caja.
          La tercera persona no añade ventas; solo reparte las mismas ganancias entre más horas, así que baja el €/hora de cada socio.
          Para vender más haría falta una segunda freidora (inversión no presupuestada).
        </p>
      )}
      <label className="casilla">
        <input type="checkbox" checked={formacion} onChange={(e) => setFormacion(e.target.checked)} /> Nos formamos en verano (si no, de septiembre a noviembre vamos más lentos){' '}
        <Etiqueta fuente={C.mesesAprendizaje.fuente} nota={C.mesesAprendizaje.nota} />
      </label>

      <dl className="cifras curso-cifras">
        <dt>Beneficio del curso</dt><dd data-testid="curso-beneficio">{fmtEur(c.beneficio)}</dd>
        <dt>Si todos los días fueran normales</dt><dd>{fmtEur(c.beneficioPlan)}</dd>
        <dt>Diferencia</dt><dd data-testid="curso-diferencia">{fmtEur(diferencia)} ({fmtPct(diferencia / c.beneficioPlan)})</dd>
        <dt>Al inversor ({fmtPct(N.partInversor.valor)})</dt><dd>{fmtEur(c.inversor)}</dd>
        <dt>A cada socio</dt><dd>{fmtEur(c.socio)}</dd>
        <dt>€/hora de cada socio</dt><dd data-testid="curso-eurhora">{fmtEur(eurHora, 2)}/h</dd>
        <dt>Ventas perdidas por colas</dt><dd>{fmtNum(c.perdidas)}</dd>
        <dt>El inversor recupera sus {fmtEur(N.inversionInversor.valor)}</dt>
        <dd data-testid="curso-recuperacion">
          {c.mesesRecuperacion === null ? 'no los recupera' : `≈ ${fmtNum(c.mesesRecuperacion)} meses lectivos (≈ ${fmtNum(c.mesesRecuperacion / 10, 1)} cursos)`}
        </dd>
      </dl>
      <p className="nota">Todo derivado de los supuestos de abajo <Etiqueta fuente="derivado" />. No es una previsión: es el plan con días malos incluidos.</p>

      <Grafico meses={c.meses} />
      <p className="nota">Barras: beneficio de cada mes. Línea: beneficio acumulado del curso.</p>

      <div className="tabla-scroll"><table className="tabla-curso">
        <thead>
          <tr><th>Mes</th>{TIPOS.map((t) => <th key={t}>{NOMBRE_TIPO[t]}</th>)}<th>Raciones</th><th>Beneficio</th></tr>
        </thead>
        <tbody>
          {c.meses.map((m) => (
            <tr key={m.id}>
              <td>{m.nombre}{m.aprendiendo ? ' *' : ''}</td>
              {TIPOS.map((t) => <td key={t}>{m.dias[t] ? fmtNum(m.dias[t], Number.isInteger(m.dias[t]) ? 0 : 1) : '—'}</td>)}
              <td>{fmtNum(m.vendidas)}</td>
              <td className={m.beneficio < 0 ? 'negativo' : ''}>{fmtEur(m.beneficio)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {!formacion && <p className="nota">* Meses aprendiendo: todos los tiempos ×{fmtNum(DATOS.capacidad.factorAprendizaje.valor, 1)}.</p>}

      <h3>De dónde salen los días</h3>
      <ul>
        <li>{fmtNum(N.diasMes.valor)} días lectivos al mes, como en el informe <Etiqueta fuente={N.diasMes.fuente} />.</li>
        <li>Lluvia: días con lluvia de cada mes en Barcelona, pasados a días lectivos (× 20/30) <Etiqueta fuente={C.fuenteLluvia.fuente} nota={C.fuenteLluvia.nota} />.</li>
        <li>Calor: 5 días en septiembre y junio y 2 en mayo, los meses más cálidos del curso según AEMET <Etiqueta fuente="supuesto" />.</li>
        <li>Exámenes: 10 días en enero y 10 en junio <Etiqueta fuente="supuesto" />.</li>
        <li>Lanzamiento: 1 día en septiembre; el resto son días normales.</li>
        <li>Gastos fijos: {fmtEur(c.meses[0].fijos)} todos los meses, también los flojos.</li>
      </ul>
    </div>
  );
}
