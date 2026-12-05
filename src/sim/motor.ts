import { DATOS } from '../datos/datos';
import type { EscenarioDef } from '../datos/tipos';
import { margenPorVenta } from '../economia/modelo';
import { capacidadHora, type Capacidad, type Equipo } from './capacidad';
import { generarLlegadas, type Llegada } from './demanda';

export interface EventoSim {
  tipo: 'llega' | 'abandona' | 'empieza' | 'atendido';
  id: number;
  minuto: number;
  regalo: boolean;
}

export interface EstadoSim {
  minuto: number;
  /** ids de las llegadas que esperan (sin contar a quien se atiende) */
  cola: number[];
  atendiendo: number | null;
  vendidas: number;
  /** de las vendidas, cuántas con el −20 % de la última media hora */
  vendidasDescuento: number;
  regalados: number;
  /** solo clientes que pagan y se van por la cola */
  perdidas: number;
  /** € cobrados, IVA incluido */
  ingresos: number;
  margen: number;
  colaMax: number;
}

export interface Simulacion {
  avanzar(hastaMinuto: number): EventoSim[];
  estado(): EstadoSim;
  capacidad: Capacidad;
  /** llegadas de clientes que pagan en el día */
  esperadas: number;
}

const enVentana = (m: number, ventanas: [number, number][]) => ventanas.some(([a, b]) => m >= a && m < b);

export function crearSimulacion(esc: EscenarioDef, equipo: Equipo, opts: { aprendizaje?: boolean } = {}): Simulacion {
  const capacidad = capacidadHora(equipo, opts);
  const llegadas = generarLlegadas(esc);
  const porId = new Map<number, Llegada>(llegadas.map((l) => [l.id, l]));
  const servicio = capacidad.totalHora > 0 ? 60 / capacidad.totalHora : Infinity;
  // Un pack ocupa la freidora como varias raciones; la atención sigue siendo una.
  const racPack = DATOS.capacidad.racionesPorPack.valor;
  const servicioPack = capacidad.totalHora > 0
    ? Math.max((60 / capacidad.freidoraHora) * racPack, 60 / capacidad.atencionHora)
    : Infinity;
  const umbral = DATOS.capacidad.umbralAbandono.valor;
  const ticket = DATOS.negocio.ticketMedio.valor;
  const { pct, ventanas } = DATOS.descuentoFinal;
  const factorRegalo = DATOS.capacidad.factorServicioRegalo.valor;
  const costeRegalo = DATOS.lanzamiento.costeRegalo.valor;
  const fin = DATOS.horario.diaFin;

  const st: EstadoSim = {
    minuto: DATOS.horario.diaInicio, cola: [], atendiendo: null,
    vendidas: 0, vendidasDescuento: 0, regalados: 0, perdidas: 0, ingresos: 0, margen: 0, colaMax: 0,
  };
  let siguiente = 0;          // índice de la próxima llegada
  let finServicio = Infinity; // minuto en que termina el servicio en curso

  function empezar(m: number, ev: EventoSim[]) {
    if (st.atendiendo !== null || st.cola.length === 0) return;
    const id = st.cola.shift()!;
    const l = porId.get(id)!;
    st.atendiendo = id;
    finServicio = m + (l.tipo === 'regalo' ? servicio * factorRegalo : l.pack ? servicioPack : servicio);
    ev.push({ tipo: 'empieza', id, minuto: m, regalo: l.tipo === 'regalo' });
  }

  function terminar(m: number, ev: EventoSim[]) {
    const id = st.atendiendo!;
    const l = porId.get(id)!;
    if (l.tipo === 'regalo') {
      st.regalados++;
      st.margen -= costeRegalo;
    } else {
      const descuento = enVentana(m, ventanas);
      const cobrado = descuento ? ticket * (1 - pct) : ticket;
      st.vendidas++;
      if (descuento) st.vendidasDescuento++;
      st.ingresos += cobrado;
      st.margen += margenPorVenta(cobrado, ticket) - esc.extraCosteVenta;
    }
    st.atendiendo = null;
    finServicio = Infinity;
    ev.push({ tipo: 'atendido', id, minuto: m, regalo: l.tipo === 'regalo' });
    empezar(m, ev);
  }

  function llegar(l: Llegada, ev: EventoSim[]) {
    const regalo = l.tipo === 'regalo';
    ev.push({ tipo: 'llega', id: l.id, minuto: l.minuto, regalo });
    if (st.cola.length >= umbral) {
      if (!regalo) st.perdidas++;
      ev.push({ tipo: 'abandona', id: l.id, minuto: l.minuto, regalo });
      return;
    }
    st.cola.push(l.id);
    st.colaMax = Math.max(st.colaMax, st.cola.length);
    empezar(l.minuto, ev);
  }

  return {
    capacidad,
    esperadas: llegadas.filter((l) => l.tipo === 'cliente').length,
    avanzar(hastaMinuto: number): EventoSim[] {
      const hasta = Math.min(hastaMinuto, fin);
      const ev: EventoSim[] = [];
      if (hasta <= st.minuto) return ev;
      for (;;) {
        const tLlegada = siguiente < llegadas.length && llegadas[siguiente].minuto < fin ? llegadas[siguiente].minuto : Infinity;
        // A igualdad de minuto, primero se libera el puesto y luego llega el siguiente.
        if (finServicio <= hasta && finServicio <= tLlegada) terminar(finServicio, ev);
        else if (tLlegada <= hasta) llegar(llegadas[siguiente++], ev);
        else break;
      }
      // Al cierre ya no llega nadie, pero se atiende a quien queda (eventos con minuto > diaFin).
      if (hasta >= fin) while (finServicio < Infinity) terminar(finServicio, ev);
      st.minuto = hasta;
      return ev;
    },
    estado(): EstadoSim {
      return { ...st, cola: [...st.cola] };
    },
  };
}

export function simularDia(esc: EscenarioDef, equipo: Equipo, opts: { aprendizaje?: boolean } = {}): EstadoSim {
  const s = crearSimulacion(esc, equipo, opts);
  s.avanzar(DATOS.horario.diaFin);
  return s.estado();
}
