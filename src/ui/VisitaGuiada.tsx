import { useEffect, useMemo } from 'react';
import { DATOS } from '../datos/datos';
import { simularCurso } from '../economia/curso';
import { planActual, type EntradasPlan } from '../economia/modelo';
import { useXurro, xurro, type ObjetoId, type SeccionId } from '../estado/store';
import { fmtEur, fmtHora, fmtNum } from '../formato';
import { capacidadHora, equipoPorDefecto } from '../sim/capacidad';
import type { EscenarioId } from '../datos/tipos';

interface Paso {
  titulo: string;
  texto: string;
  escenario?: EscenarioId;
  minuto?: number;
  objeto?: ObjetoId;
  seccion?: SeccionId;
  /** velocidad del reloj en este paso (por defecto ×5) */
  velocidad?: 1 | 5;
}

const base = (escenarioId: EscenarioId): EntradasPlan => ({
  escenarioId, planRaciones: null, planTicket: null, planFoodCost: null, planCanon: null, planButano: null,
});

/** Los pasos de la visita, con las cifras calculadas del modelo (nada escrito a mano). */
export function pasosVisita(): Paso[] {
  const normal = planActual(base('normal'));
  const lluvia = planActual(base('lluvia'));
  const curso = simularCurso();
  const cap = capacidadHora(equipoPorDefecto(2));
  const inversion = DATOS.inversion.partidas.reduce((a, p) => a + p.dato.valor, 0);
  const punta = DATOS.oleadas.horaPunta;
  return [
    {
      titulo: 'Xurronomía', escenario: 'normal', minuto: DATOS.horario.abre[0][0],
      texto: `Un remolque de churros entre los edificios 690 y 696 de la Facultat d'Economia i Empresa. Abre de ${fmtHora(DATOS.horario.abre[0][0])} a ${fmtHora(DATOS.horario.abre[0][1])} y de ${fmtHora(DATOS.horario.abre[1][0])} a ${fmtHora(DATOS.horario.abre[1][1])}. Lo que ves es un día simulado: cada persona que llega es un cliente de la simulación.`,
    },
    {
      titulo: 'La hora punta', escenario: 'normal', minuto: punta - 2, velocidad: 1,
      texto: `A las ${fmtHora(punta)} sale el turno de mañana y entra el de mediodía: es el mayor cruce de gente del día. El reloj va ahora a tiempo real (1 minuto por segundo): mira cómo se forma la cola.`,
    },
    {
      titulo: 'El límite es la freidora', escenario: 'normal', minuto: punta + 4, objeto: 'freidora', velocidad: 1,
      texto: `Con cargas de ${fmtNum(DATOS.capacidad.minPorCarga.valor)} minutos (dato de la entrevista a una churrería real), una freidora da unas ${fmtNum(cap.freidoraHora)} raciones por hora. Poner más gente a cobrar no la hace ir más rápido.`,
    },
    {
      titulo: 'Un día de lluvia', escenario: 'lluvia', minuto: punta - 5,
      texto: `Con lluvia suponemos ${fmtNum(lluvia.raciones)} raciones. Además regalamos el chocolate, así que ese día pierde dinero: ${fmtEur(lluvia.plan.beneficio)} al mes si todo el mes fuera así. Lo enseñamos en vez de esconderlo.`,
    },
    {
      titulo: 'Los números', escenario: 'normal', seccion: 'numeros',
      texto: `Inversión de ${fmtEur(inversion)} y ${fmtEur(normal.fijos)} de gastos fijos al mes. Con ${fmtNum(normal.equilibrio)} raciones al día se cubren los gastos; con ${fmtNum(normal.raciones)}, el beneficio es de unos ${fmtEur(normal.plan.beneficio)} al mes. Puedes mover los controles para probar otros supuestos.`,
    },
    {
      titulo: 'Un curso entero', escenario: 'normal', seccion: 'curso',
      texto: `Mezclando días de lluvia (datos de AEMET), calor, exámenes y el lanzamiento, el curso da unos ${fmtEur(curso.beneficio)}. El inversor recibe ${fmtEur(curso.inversor)} por curso y recupera su dinero en unos ${curso.mesesRecuperacion === null ? '—' : fmtNum(curso.mesesRecuperacion / 10, 1)} cursos.`,
    },
    {
      titulo: 'Riesgos', escenario: 'normal', seccion: 'riesgos',
      texto: 'Cada riesgo tiene su respuesta, y varios se pueden ver en la simulación con un botón.',
    },
    {
      titulo: 'Ahora tú', escenario: 'normal', minuto: DATOS.horario.abre[0][0],
      texto: 'Cambia el escenario, toca la freidora o la pizarra, pon 3 personas por turno… Cada dato lleva una etiqueta que dice de dónde sale: del proyecto, de la entrevista o de un supuesto.',
    },
  ];
}

function aplicar(p: Paso) {
  const s = xurro();
  if (p.escenario && s.escenarioId !== p.escenario) s.setEscenario(p.escenario);
  if (p.minuto !== undefined) xurro().saltarA(p.minuto);
  xurro().seleccionar(p.objeto ?? null);
  xurro().abrirSeccion(p.seccion ?? null);
  xurro().setVelocidad(p.velocidad ?? 5);
}

export function VisitaGuiada() {
  const paso = useXurro((s) => s.visita);
  const pasos = useMemo(() => (paso === null ? [] : pasosVisita()), [paso === null]);
  useEffect(() => {
    if (paso !== null && pasos[paso]) aplicar(pasos[paso]);
  }, [paso, pasos]);
  if (paso === null || !pasos[paso]) return null;
  const p = pasos[paso];
  const ultimo = paso === pasos.length - 1;
  const salir = () => { xurro().setVisita(null); xurro().seleccionar(null); };
  return (
    <aside className="visita" role="dialog" aria-label="Visita guiada">
      <p className="visita-paso">Paso {paso + 1} de {pasos.length}</p>
      <h3>{p.titulo}</h3>
      <p>{p.texto}</p>
      <div className="visita-botones">
        <button type="button" onClick={salir}>Salir</button>
        <span>
          {paso > 0 && <button type="button" onClick={() => xurro().setVisita(paso - 1)}>Anterior</button>}
          <button type="button" className="primario" onClick={() => (ultimo ? salir() : xurro().setVisita(paso + 1))}>
            {ultimo ? 'Explorar' : 'Siguiente'}
          </button>
        </span>
      </div>
    </aside>
  );
}
