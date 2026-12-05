import { create } from 'zustand';
import { DATOS } from '../datos/datos';
import type { EscenarioId } from '../datos/tipos';
import { equipoPorDefecto, type Equipo } from '../sim/capacidad';
import { crearSimulacion, type EstadoSim, type EventoSim, type Simulacion } from '../sim/motor';

export type ObjetoId =
  | 'freidora' | 'freidora-sg' | 'pizarra' | 'caja' | 'remolque'
  | 'bombona' | 'equipo' | 'vaso-qr' | 'toldo' | 'bar-facultad';
export type SeccionId =
  | 'carta' | 'numeros' | 'curso' | 'ubicacion' | 'competencia'
  | 'marketing' | 'riesgos' | 'equipo' | 'fuentes';
export type Velocidad = 0 | 1 | 5 | 20;

const INICIO = DATOS.horario.diaInicio;
const FIN = DATOS.horario.diaFin;
const DT_MAX = 0.25;
const CLAVE_INTRO = 'xurronomia.introVista';

const leerIntro = (): boolean => {
  try { return localStorage.getItem(CLAVE_INTRO) === '1'; } catch { return false; }
};

export const estaAbierto = (m: number): boolean =>
  DATOS.horario.abre.some(([a, b]) => m >= a && m < b);

interface Estado {
  escenarioId: EscenarioId;
  equipo: Equipo;
  aprendizaje: boolean;
  velocidad: Velocidad;
  minuto: number;
  snapshot: EstadoSim;
  eventos: EventoSim[];
  finDia: boolean;
  seleccion: ObjetoId | null;
  seccion: SeccionId | null;
  introVista: boolean;
  /** paso de la visita guiada (null = sin visita) */
  visita: number | null;
  planRaciones: number | null;
  planTicket: number | null;
  planFoodCost: number | null;
  planCanon: number | null;
  planButano: number | null;

  setEscenario(id: EscenarioId): void;
  setEquipo(e: Equipo): void;
  setAprendizaje(b: boolean): void;
  setVelocidad(v: Velocidad): void;
  tick(dtSegReal: number): void;
  saltarA(minuto: number): void;
  reiniciarDia(): void;
  seleccionar(id: ObjetoId | null): void;
  abrirSeccion(id: SeccionId | null): void;
  terminarIntro(): void;
  abrirMapa(): void;
  setVisita(paso: number | null): void;
  setPlan(p: { raciones?: number; ticket?: number; foodCost?: number; canon?: number; butano?: number }): void;
}

// La simulación vive fuera del estado serializable.
let sim: Simulacion;

const nueva = (escenarioId: EscenarioId, equipo: Equipo, aprendizaje: boolean): Simulacion => {
  const esc = DATOS.escenarios.find((e) => e.id === escenarioId)!;
  return crearSimulacion(esc, equipo, { aprendizaje });
};

export const useXurro = create<Estado>()((set, get) => {
  sim = nueva('normal', equipoPorDefecto(2), false);

  /** Recrea la simulación y deja el reloj en el minuto inicial (o en `hasta`). */
  const reiniciar = (parcial: Partial<Estado> = {}, hasta = INICIO) => {
    const s = { ...get(), ...parcial };
    sim = nueva(s.escenarioId, s.equipo, s.aprendizaje);
    const eventos = hasta > INICIO ? sim.avanzar(hasta) : [];
    const snapshot = sim.estado();
    const finDia = snapshot.minuto >= FIN;
    set({
      ...parcial, eventos, snapshot, minuto: snapshot.minuto, finDia,
      velocidad: finDia ? 0 : (parcial.velocidad ?? get().velocidad),
    });
  };

  return {
    escenarioId: 'normal',
    equipo: equipoPorDefecto(2),
    aprendizaje: false,
    velocidad: 5,
    minuto: INICIO,
    snapshot: sim.estado(),
    eventos: [],
    finDia: false,
    seleccion: null,
    seccion: null,
    introVista: leerIntro(),
    visita: null,
    planRaciones: null,
    planTicket: null,
    planFoodCost: null,
    planCanon: null,
    planButano: null,

    setEscenario: (escenarioId) =>
      reiniciar({ escenarioId, planRaciones: null, planFoodCost: null, planCanon: null, planButano: null }),
    setEquipo: (equipo) => reiniciar({ equipo }),
    setAprendizaje: (aprendizaje) => reiniciar({ aprendizaje }),
    setVelocidad: (v) => {
      if (v > 0) {
        if (get().finDia) reiniciar({ velocidad: v });
        else set({ velocidad: v });
      } else {
        set({ velocidad: 0 });
      }
    },
    tick: (dtSegReal) => {
      const { velocidad, finDia, minuto } = get();
      if (finDia || velocidad === 0) return;
      const dt = Math.min(Math.max(dtSegReal, 0), DT_MAX);
      const objetivo = Math.min(minuto + velocidad * dt, FIN);
      const eventos = sim.avanzar(objetivo);
      const snapshot = sim.estado();
      const fin = snapshot.minuto >= FIN;
      set({ eventos, snapshot, minuto: snapshot.minuto, finDia: fin, velocidad: fin ? 0 : velocidad });
    },
    saltarA: (m) => {
      const objetivo = Math.min(Math.max(m, INICIO), FIN);
      if (objetivo < get().minuto) {
        reiniciar({}, objetivo);
        return;
      }
      const eventos = sim.avanzar(objetivo);
      const snapshot = sim.estado();
      const fin = snapshot.minuto >= FIN;
      set({
        eventos, snapshot, minuto: snapshot.minuto, finDia: fin,
        velocidad: fin ? 0 : get().velocidad,
      });
    },
    reiniciarDia: () => reiniciar(),
    seleccionar: (seleccion) => set({ seleccion }),
    abrirSeccion: (seccion) => set({ seccion }),
    terminarIntro: () => {
      try { localStorage.setItem(CLAVE_INTRO, '1'); } catch { /* almacenamiento bloqueado: seguimos */ }
      set({ introVista: true });
    },
    // Reabre el mapa solo en esta sesión; no borra lo guardado.
    abrirMapa: () => set({ introVista: false, seccion: null, visita: null }),
    setVisita: (visita) => set({ visita }),
    setPlan: ({ raciones, ticket, foodCost, canon, butano }) =>
      set((s) => ({
        planRaciones: raciones ?? s.planRaciones,
        planTicket: ticket ?? s.planTicket,
        planFoodCost: foodCost ?? s.planFoodCost,
        planCanon: canon ?? s.planCanon,
        planButano: butano ?? s.planButano,
      })),
  };
});

export const xurro = () => useXurro.getState();
