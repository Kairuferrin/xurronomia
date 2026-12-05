import { type ReactNode } from 'react';
import { DATOS } from '../datos/datos';
import type { Fuente } from '../datos/tipos';
import { costeDescuentoFinalMes, eurHoraSocio } from '../economia/modelo';
import { useXurro, xurro } from '../estado/store';
import { fmtEur, fmtNum, fmtPct } from '../formato';
import { capacidadHora, equipoPorDefecto } from '../sim/capacidad';
import { Etiqueta } from './Etiqueta';
import { usePlan } from './usePlan';

const N = DATOS.negocio;
const BUTANO = DATOS.gastosFijos.partidas.find((p) => p.nombre === 'Butano')!.dato;
const L = DATOS.lanzamiento;
const LL = DATOS.lluvia;

/** Nota del coste extra por venta de un escenario (con lluvia: chocolate y vaso regalados). */
export function NotaExtraCoste({ extra }: { extra: number }) {
  if (extra <= 0) return null;
  return (
    <p className="nota">
      Con lluvia se regala un vaso de chocolate con cada ración: el margen por venta baja {fmtEur(extra, 2)}{' '}
      (chocolate {fmtEur(LL.costeChocolate.valor, 2)} <Etiqueta fuente={LL.costeChocolate.fuente} nota={LL.costeChocolate.nota} /> y
      vaso {fmtEur(LL.costeVaso.valor, 2)} <Etiqueta fuente={LL.costeVaso.fuente} nota={LL.costeVaso.nota} />).
    </p>
  );
}

function Deslizador(p: {
  id: string; etiqueta: string; valor: number; min: number; max: number; paso: number;
  texto: string; fuente: Fuente; nota?: string; onChange: (v: number) => void;
}) {
  return (
    <div className="deslizador">
      <label htmlFor={p.id}>{p.etiqueta}</label>
      <input
        id={p.id} type="range" min={p.min} max={p.max} step={p.paso} value={p.valor}
        onChange={(e) => p.onChange(Number(e.target.value))}
      />
      <output htmlFor={p.id}>{p.texto}</output> <Etiqueta fuente={p.fuente} nota={p.nota} />
    </div>
  );
}

function Resultado(p: { id: string; titulo: string; children: ReactNode; fuente?: Fuente }) {
  return (
    <div className="resultado">
      <dt>{p.titulo}</dt>
      <dd data-testid={p.id}>{p.children} <Etiqueta fuente={p.fuente ?? 'derivado'} /></dd>
    </div>
  );
}

export function PanelQueSiPasaria() {
  const equipo = useXurro((s) => s.equipo);
  const planRaciones = useXurro((s) => s.planRaciones);
  const { esc, raciones, ticket, canon, butano, margen, equilibrio, plan, campana, extraCosteVenta, ...p } = usePlan();
  const foodCost = Math.round(p.foodCost * 100);
  const personas = equipo.length;

  const eurHora = eurHoraSocio(plan.socioMes, personas);
  const maximo = Math.round(capacidadHora(equipo).totalHora * N.horasAperturaDia.valor);
  const recup = plan.mesesRecuperacionInversor;

  return (
    <div className="panel panel-que-si">
      <h3>Qué pasaría si…</h3>
      <Deslizador
        id="qs-raciones" etiqueta="Raciones al día" valor={raciones} min={0} max={600} paso={1}
        texto={fmtNum(raciones)} fuente={planRaciones === null ? esc.racionesDia.fuente : 'supuesto'}
        onChange={(v) => xurro().setPlan({ raciones: v })}
      />
      {raciones > maximo && (
        <p className="aviso">Con este equipo, el máximo es {fmtNum(maximo)} raciones/día.</p>
      )}
      <Deslizador
        id="qs-ticket" etiqueta="Ticket medio" valor={ticket} min={2.5} max={4} paso={0.05}
        texto={fmtEur(ticket, 2)} fuente={N.ticketMedio.fuente} nota={N.ticketMedio.nota}
        onChange={(v) => xurro().setPlan({ ticket: Math.round(v * 100) / 100 })}
      />
      <Deslizador
        id="qs-personas" etiqueta="Personas por turno" valor={personas} min={1} max={4} paso={1}
        texto={String(personas)} fuente="supuesto"
        onChange={(v) => xurro().setEquipo(equipoPorDefecto(v as 1 | 2 | 3 | 4))}
      />
      <Deslizador
        id="qs-food" etiqueta="Food cost" valor={foodCost} min={15} max={30} paso={1}
        texto={fmtPct(foodCost / 100)} fuente={N.foodCost.fuente} nota={N.foodCost.nota}
        onChange={(v) => xurro().setPlan({ foodCost: v / 100 })}
      />
      <Deslizador
        id="qs-canon" etiqueta="Canon UB" valor={canon} min={0} max={800} paso={10}
        texto={`${fmtEur(canon)}/mes`} fuente="supuesto" onChange={(v) => xurro().setPlan({ canon: v })}
      />
      <Deslizador
        id="qs-butano" etiqueta="Butano" valor={butano} min={200} max={800} paso={10}
        texto={`${fmtEur(butano)}/mes`} fuente={BUTANO.fuente} nota={BUTANO.nota}
        onChange={(v) => xurro().setPlan({ butano: v })}
      />
      <dl className="resultados">
        <Resultado id="margen" titulo="Margen por venta">{fmtEur(margen, 2)}</Resultado>
        <Resultado id="equilibrio" titulo="Punto de equilibrio">{fmtNum(equilibrio)} raciones/día</Resultado>
        {campana ? (
          <>
            <Resultado id="campana" titulo="Coste de la campaña (un solo día)">
              {fmtEur(campana.coste)} <small>({fmtNum(campana.regalos)} × {fmtEur(L.costeRegalo.valor, 2)})</small>
            </Resultado>
            <Resultado id="seguidores" titulo="Seguidores nuevos" fuente={L.regalos.fuente}>{fmtNum(campana.regalos)}</Resultado>
          </>
        ) : (
          <Resultado id="beneficio" titulo="Beneficio mensual si todo el mes fuera así">{fmtEur(plan.beneficio)}</Resultado>
        )}
        <Resultado id="inversor" titulo={`Parte del inversor (${fmtPct(N.partInversor.valor)})`}>{fmtEur(plan.inversorMes)}/mes</Resultado>
        <Resultado id="socio" titulo="Parte de cada socio">{fmtEur(plan.socioMes)}/mes</Resultado>
        <Resultado id="recuperacion" titulo={`El inversor recupera sus ${fmtEur(N.inversionInversor.valor)}`}>
          {recup === null
            ? 'No recupera la inversión'
            : `≈ ${fmtNum(recup)} meses lectivos (≈ ${fmtNum(recup / 10, 1)} cursos)`}
        </Resultado>
        <Resultado id="generar" titulo={`El negocio genera ${fmtEur(N.inversionInversor.valor)}`}>
          {plan.mesesGenerarInversion === null ? 'No llega a generarlos' : `≈ ${fmtNum(plan.mesesGenerarInversion, 1)} meses lectivos`}
        </Resultado>
        <Resultado id="eurHora" titulo="€/hora por socio">{fmtEur(eurHora, 2)}/h</Resultado>
      </dl>
      <NotaExtraCoste extra={extraCosteVenta} />
      <p className="nota">
        El −{fmtPct(DATOS.descuentoFinal.pct)} de la última media hora del día (18:30–19:00) no está incluido en el plan: es una campaña para vender lo que sobra y cuesta
        unos {fmtEur(costeDescuentoFinalMes(raciones, ticket))}/mes <Etiqueta fuente="derivado" /> (ver simulación).
      </p>
    </div>
  );
}
