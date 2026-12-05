import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { DATOS } from '../datos/datos';
import type { EscenarioDef, EscenarioId } from '../datos/tipos';
import { estaAbierto, useXurro } from '../estado/store';
import type { Equipo } from '../sim/capacidad';
import type { EstadoSim, EventoSim } from '../sim/motor';
import { mulberry32 } from '../sim/rng';
import { PUNTOS } from './puntos';
import { ASIENTOS, BORDES, destinoTrasCompra, posicionColaXZ, rutaTranseunte } from './rutas';

/**
 * Personas de la plaza: clientes (siguen los eventos y la cola de la simulación),
 * transeúntes y el equipo del remolque. Todo con InstancedMesh y sin crear objetos por fotograma.
 */

const MAX = 300;
const MAX_HUMO = 24;
const MAX_WP = 6;
const PASO_ANDAR = 1.4; // m/s
/** Factor sobre el paso normal según la velocidad de la simulación (con ×20 no deben parecer corredores). */
const FACTOR: Record<number, number> = { 0: 0, 1: 1.3, 5: 2.2, 20: 3.2 };
/** Segundos reales máximos que tarda un cliente en llegar a la cola desde que aparece. */
const T_LLEGADA: Record<number, number> = { 0: 6, 1: 6, 5: 2.5, 20: 1 };
/** Eventos más antiguos que esto (minutos simulados) se resuelven sin animación. */
const RETRASO_MAX = 10;
/**
 * Minutos simulados por encima de los cuales un lote de eventos viene de un salto y no de un tick.
 * El store limita cada tick a dt ≤ 0,25 s reales; a ×20 eso son 20 · 0,25 = 5 min, así que
 * cualquier avance mayor (con un margen de 0,5) solo puede venir de `saltarA`.
 */
const SALTO_TICK = 5.5;
/** Segundos reales en los que alguien de la cola alcanza su hueco cuando la cola avanza. */
const T_HUECO = 0.25;
/** Escala de las esperas en tiempo real (recoger, mirar la cola) según la velocidad. */
const ESPERA: Record<number, number> = { 0: 1, 1: 1, 5: 0.4, 20: 0.15 };
/** Quien está más lejos que esto de la ventanilla cuando lo atienden no pasa a recoger. */
const DIST_RECOGER = 1.6;
/** Como mucho, tantos a la vez junto a la ventanilla recogiendo; el resto se lleva el cono sin pararse. */
const MAX_RECOGIENDO = 2;
/** Media anchura del pasillo de la cola y cuántos que ya no están en ella toleramos dentro. */
const PASILLO_X = 1.5;
const MAX_EN_PASILLO = 3;
/** Bordes por los que se sale desde cada banco (índices de BORDES). */
const SALIDA_BANCO = [[2, 0], [4, 1], [3, 0], [1, 1]];

const ROPA = ['#3d5a80', '#c8553d', '#2a9d8f', '#e9c46a', '#6d597a', '#8d99ae', '#f4a261', '#264653',
  '#b56576', '#457b9d', '#588157', '#d4a373', '#9a031e', '#495057', '#ffb4a2', '#22333b'];
const PIEL = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#d9a066'];
const MOCHILA = ['#222831', '#5c374c', '#1d3557', '#7f5539', '#2b2d42'];
const PARAGUAS = ['#1d3557', '#e63946', '#2a9d8f', '#222222', '#f4a261', '#6d597a'];
const DELANTAL = '#7a3e1d';
const CAMISA_EQUIPO = new THREE.Color('#f4e3c3');
const PIEL_EQUIPO = [1, 4, 2, 0].map((i) => new THREE.Color(PIEL[i]));

// Tipos de persona, qué hacen al acabar su ruta y en qué fase están.
const CLIENTE = 0;
const TRANSEUNTE = 1;
const FIN_QUITAR = 0;
const FIN_COLA = 1; // último tramo dinámico: su hueco en la cola, la ventanilla o la recogida
const FIN_SENTAR = 2;
const FIN_MIRAR = 3;
const ANDAR = 0;
const RECOGER = 1;
const SENTADO = 2;
const MIRAR = 3;

interface Agente {
  activo: boolean;
  tipo: number;
  id: number;
  x: number;
  z: number;
  giro: number;
  wx: Float32Array;
  wz: Float32Array;
  n: number;
  k: number;
  alAcabar: number;
  fase: number;
  t: number;
  hasta: number;
  asiento: number;
  borde: number;
  lado: number;
  vel: number;
  paso: number;
  andando: boolean;
  aparecer: number;
  escala: number;
  ropa: THREE.Color;
  piel: THREE.Color;
  extra: THREE.Color;
  mochila: boolean;
  paraguas: boolean;
  cono: boolean;
  servido: boolean;
  abandona: boolean;
  /** desplazamiento del punto de recogida junto a la ventanilla */
  rx: number;
  rz: number;
  /** orden de aparición (para liberar primero a los más antiguos) */
  orden: number;
}

interface Humo { activo: boolean; x: number; y: number; z: number; t: number }

const nuevoAgente = (): Agente => ({
  activo: false, tipo: CLIENTE, id: -1, x: 0, z: 0, giro: 0,
  wx: new Float32Array(MAX_WP), wz: new Float32Array(MAX_WP), n: 0, k: 0,
  alAcabar: FIN_QUITAR, fase: ANDAR, t: 0, hasta: 0, asiento: -1, borde: 0, lado: 1,
  vel: 1, paso: 0, andando: false, aparecer: 1, escala: 1,
  ropa: new THREE.Color(), piel: new THREE.Color(), extra: new THREE.Color(),
  mochila: false, paraguas: false, cono: false, servido: false, abandona: false, rx: 0, rz: 0, orden: 0,
});

/** Número en [0, 1) a partir de `n` (primer valor de mulberry32, sin crear cierres: se usa en cada fotograma). */
const hash = (n: number) => {
  let t = (Math.floor(n * 2246822519) + 3266489917 + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const girarHacia = (a: Agente, objetivo: number, k: number) => {
  const d = objetivo - a.giro;
  a.giro += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, k);
};

/**
 * Estado de la multitud. Se reconcilia cada fotograma con el store: los eventos solo se
 * leen cuando cambia el array; tras un reinicio o un salto grande se recoloca la cola
 * directamente desde la instantánea de la simulación.
 */
export class Multitud {
  agentes = Array.from({ length: MAX }, nuevoAgente);
  libres = this.agentes.slice().reverse();
  clientes = new Map<number, Agente>();
  humo = Array.from({ length: MAX_HUMO }, (): Humo => ({ activo: false, x: 0, y: 0, z: 0, t: 0 }));
  asientos = new Array<boolean>(ASIENTOS.length).fill(false);
  eventos: EventoSim[] | null = null;
  minuto = -1;
  escId: EscenarioId | null = null;
  equipo: Equipo | null = null;
  aprendizaje = false;
  esc: EscenarioDef = DATOS.escenarios[0];
  acumTranseuntes = 0;
  semillaTranseunte = 1;
  contador = 0;
  // contexto del fotograma
  v = 0;
  factor = 1;
  lluvia = false;
  xz = { x: 0, z: 0 };

  soltar(a: Agente) {
    if (!a.activo) return;
    a.activo = false;
    if (a.tipo === CLIENTE && this.clientes.get(a.id) === a) this.clientes.delete(a.id);
    if (a.asiento >= 0) this.asientos[a.asiento] = false;
    a.asiento = -1;
    this.libres.push(a);
  }

  tomar(tipo: number, semilla: number): Agente | null {
    const a = this.libres.pop();
    if (!a) return null;
    const r = mulberry32(semilla * 2654435761 + 11);
    a.activo = true;
    a.tipo = tipo;
    a.id = -1;
    a.n = a.k = 0;
    a.alAcabar = FIN_QUITAR;
    a.fase = ANDAR;
    a.t = 0;
    a.asiento = -1;
    a.vel = 0.85 + r() * 0.3;
    a.paso = r() * 10;
    a.andando = false;
    a.aparecer = 0;
    a.escala = 0.92 + r() * 0.16;
    a.ropa.set(ROPA[Math.floor(r() * ROPA.length)]);
    a.piel.set(PIEL[Math.floor(r() * PIEL.length)]);
    a.mochila = r() < 0.45;
    a.paraguas = this.lluvia && r() < 0.5;
    a.extra.set(a.paraguas ? PARAGUAS[Math.floor(r() * PARAGUAS.length)] : MOCHILA[Math.floor(r() * MOCHILA.length)]);
    a.cono = a.servido = a.abandona = false;
    a.orden = ++this.contador;
    return a;
  }

  wp(a: Agente, x: number, z: number) {
    if (a.n >= MAX_WP) return;
    a.wx[a.n] = x;
    a.wz[a.n] = z;
    a.n++;
  }

  ruta(a: Agente, fin: number) {
    a.n = a.k = 0;
    a.alAcabar = fin;
    a.fase = ANDAR;
  }

  /** Camino hasta el borde `b`, rodeando la cola y el remolque cuando hace falta. */
  haciaBorde(a: Agente, b: number) {
    if (b === 2 || b === 4) {
      // bordes sur: por un lado de la plaza, nunca por el pasillo de la cola
      const sx = b === 2 ? -4.5 : 4.5;
      if (Math.abs(a.x) < 4.5 && a.z < 12) {
        this.wp(a, sx, Math.max(a.z, 2.6));
        this.wp(a, sx, 12);
      }
    }
    if (b === 3 && a.z > -4) this.wp(a, -7, Math.min(a.z, 5));
    this.wp(a, BORDES[b][0], BORDES[b][2]);
  }

  reset(todos: boolean) {
    for (const a of this.agentes) if (a.activo && (todos || a.tipo === CLIENTE)) this.soltar(a);
    this.clientes.clear();
    this.asientos.fill(false);
    for (const h of this.humo) h.activo = false;
  }

  /** Hueco de la cola, ventanilla o (si no está en la cola) el final de la cola. Sin efectos. */
  objetivoCola(id: number, s: EstadoSim): { x: number; z: number } {
    if (s.atendiendo === id) {
      this.xz.x = PUNTOS.ventanilla.x;
      this.xz.z = PUNTOS.ventanilla.z;
      return this.xz;
    }
    const i = s.cola.indexOf(id);
    return posicionColaXZ(i >= 0 ? i : s.cola.length, this.xz);
  }

  /** Destino del tramo dinámico; si ya no está en la cola es que lo han atendido: a recoger. */
  destinoCola(a: Agente, s: EstadoSim): { x: number; z: number } {
    if (!a.servido) {
      if (s.atendiendo === a.id || s.cola.indexOf(a.id) >= 0) return this.objetivoCola(a.id, s);
      this.prepararSalida(a);
      if (a.alAcabar !== FIN_COLA) {
        // estaba lejos: ya sale de lado, sin pasar por la ventanilla
        this.xz.x = a.wx[0];
        this.xz.z = a.wz[0];
        return this.xz;
      }
    }
    // cada uno recoge en un punto algo distinto para que no se amontonen
    this.xz.x = PUNTOS.ventanilla.x + a.rx;
    this.xz.z = PUNTOS.ventanilla.z + a.rz;
    return this.xz;
  }

  /**
   * Decide adónde irá tras comprar (un banco libre o un borde) y por qué lado de la ventanilla sale.
   * Solo pasa a recoger quien ya está junto a la ventanilla; el resto (a ×5 o ×20 la simulación va
   * por delante de los pasos) sale ya con el cono, de lado, para no parecer una cola que no existe.
   */
  prepararSalida(a: Agente) {
    if (a.servido) return;
    a.servido = true;
    if (!this.lluvia && destinoTrasCompra(a.id) === 'banco') {
      const ini = Math.floor(hash(a.id) * ASIENTOS.length);
      for (let k = 0; k < ASIENTOS.length; k++) {
        const i = (ini + k) % ASIENTOS.length;
        if (!this.asientos[i]) {
          this.asientos[i] = true;
          a.asiento = i;
          break;
        }
      }
    }
    a.borde = Math.floor(hash(a.id + 0.5) * BORDES.length);
    a.lado = a.asiento >= 0 ? (ASIENTOS[a.asiento].x < 0 ? -1 : 1) : (a.borde === 1 || a.borde === 4 ? 1 : -1);
    a.rx = a.lado * (0.55 + hash(a.id + 0.1) * 0.5);
    a.rz = hash(a.id + 0.2) * 0.45;
    const vent = PUNTOS.ventanilla;
    if (Math.hypot(a.x - vent.x, a.z - vent.z) > DIST_RECOGER || this.recogiendo() >= MAX_RECOGIENDO) {
      // sale hacia su lado de la plaza, fuera del pasillo de la cola
      const dx = a.x - vent.x;
      const lado = Math.abs(dx) < PASILLO_X ? a.lado : Math.sign(dx);
      a.cono = true;
      this.irseTrasComprar(a, vent.x + lado * Math.max(3, Math.abs(dx)), a.z);
    }
  }

  /** Cuántos clientes van a recoger o están recogiendo junto a la ventanilla. */
  recogiendo(): number {
    let n = 0;
    for (const a of this.agentes) {
      if (a.activo && a.tipo === CLIENTE && a.servido && (a.fase === RECOGER || (a.fase === ANDAR && a.alAcabar === FIN_COLA))) n++;
    }
    return n;
  }

  /** Ruta de salida tras comprar: primero a (x, z), luego al banco o al borde. */
  irseTrasComprar(a: Agente, x: number, z: number) {
    const asiento = a.asiento;
    this.ruta(a, asiento >= 0 ? FIN_SENTAR : FIN_QUITAR);
    this.wp(a, x, z);
    // si su banco o su borde queda al otro lado de la cola, cruza por detrás del remolque
    const destinoX = asiento >= 0 ? ASIENTOS[asiento].x : BORDES[a.borde][0];
    if (Math.sign(destinoX) !== Math.sign(x) && z > PUNTOS.ventanilla.z - 0.5) {
      this.wp(a, x, -2.6);
      x = -x;
      z = -2.6;
      this.wp(a, x, z);
    }
    if (asiento >= 0) this.wp(a, ASIENTOS[asiento].x, ASIENTOS[asiento].z);
    else {
      // la ruta al borde se calcula desde el punto de salida, no desde donde está ahora
      const px = a.x;
      const pz = a.z;
      a.x = x;
      a.z = z;
      this.haciaBorde(a, a.borde);
      a.x = px;
      a.z = pz;
    }
  }

  nuevoCliente(id: number, s: EstadoSim, animar: boolean) {
    if (this.clientes.has(id)) return;
    const a = this.tomar(CLIENTE, id + 1);
    if (!a) return;
    a.id = id;
    this.clientes.set(id, a);
    this.ruta(a, FIN_COLA);
    const d = this.objetivoCola(id, s);
    if (!animar) {
      a.x = d.x;
      a.z = d.z;
      a.giro = Math.PI;
      a.aparecer = 1;
      return;
    }
    // Entra por un borde; si queda lejos, aparece más cerca para no llegar tarde a la cola.
    const b = Math.floor(hash(id) * BORDES.length);
    if (b === 3) this.wp(a, -7, 5);
    this.wp(a, d.x, d.z); // tramo final provisional, solo para medir
    const dmax = PASO_ANDAR * this.factor * a.vel * (T_LLEGADA[this.v] ?? 6);
    let x = BORDES[b][0];
    let z = BORDES[b][2];
    let resto = 0;
    for (let k = a.n - 1; k >= 0; k--) {
      const x0 = k > 0 ? a.wx[k - 1] : BORDES[b][0];
      const z0 = k > 0 ? a.wz[k - 1] : BORDES[b][2];
      const seg = Math.hypot(a.wx[k] - x0, a.wz[k] - z0);
      if (resto + seg >= dmax) {
        const f = seg > 0 ? (dmax - resto) / seg : 0;
        x = a.wx[k] + (x0 - a.wx[k]) * f;
        z = a.wz[k] + (z0 - a.wz[k]) * f;
        for (let j = k; j < a.n; j++) {
          a.wx[j - k] = a.wx[j];
          a.wz[j - k] = a.wz[j];
        }
        a.n -= k;
        break;
      }
      resto += seg;
    }
    a.n--; // el último tramo es dinámico: la cola se mueve
    a.x = x;
    a.z = z;
    a.giro = Math.atan2(d.x - x, d.z - z);
  }

  procesar(st: ReturnType<typeof useXurro.getState>) {
    const s = st.snapshot;
    // Reinicio: se borran los clientes y la cola se recrea desde la instantánea.
    const escCambia = st.escenarioId !== this.escId;
    if (st.minuto < this.minuto || escCambia || st.equipo !== this.equipo || st.aprendizaje !== this.aprendizaje) {
      this.reset(escCambia);
      this.eventos = st.eventos; // la repetición desde las 7:30 no se anima
    }
    // Un lote que abarca más minutos de los que da un tick normal (×20 · 0,25 s = 5 min) es un salto.
    const salto = this.minuto >= 0 && st.minuto - this.minuto > SALTO_TICK;
    if (escCambia) this.esc = DATOS.escenarios.find((e) => e.id === st.escenarioId) ?? DATOS.escenarios[0];
    this.minuto = st.minuto;
    this.escId = st.escenarioId;
    this.equipo = st.equipo;
    this.aprendizaje = st.aprendizaje;
    this.v = st.velocidad;
    this.factor = FACTOR[st.velocidad] ?? 1;
    this.lluvia = this.esc.clima === 'lluvia';

    if (st.eventos !== this.eventos) {
      this.eventos = st.eventos;
      const evs = st.eventos;
      for (let i = 0; i < evs.length; i++) {
        const ev = evs[i];
        if (this.v === 0 || ev.minuto < st.minuto - RETRASO_MAX) {
          // salto grande o en pausa: sin animación
          if (ev.tipo === 'abandona' || ev.tipo === 'atendido') {
            const a = this.clientes.get(ev.id);
            if (a) this.soltar(a);
          }
          continue;
        }
        if (ev.tipo === 'llega') {
          // En un salto, quien ya no está en la cola ni en la ventanilla ya compró o se fue: no se recrea.
          if (salto && s.atendiendo !== ev.id && s.cola.indexOf(ev.id) < 0) continue;
          this.nuevoCliente(ev.id, s, true);
        }
        else if (ev.tipo === 'abandona') {
          const a = this.clientes.get(ev.id);
          if (!a) continue;
          a.abandona = true;
          posicionColaXZ(Math.min(s.cola.length, 12), this.xz);
          this.wp(a, this.xz.x + 0.6, this.xz.z + 1.3); // desde aquí mira la cola
          a.alAcabar = FIN_MIRAR;
        } else if (ev.tipo === 'atendido') {
          const a = this.clientes.get(ev.id);
          if (a) this.prepararSalida(a);
        }
      }
    }

    // La cola visible siempre contiene a quien está en la cola de la simulación.
    for (let i = 0; i < s.cola.length; i++) if (!this.clientes.has(s.cola[i])) this.nuevoCliente(s.cola[i], s, false);
    if (s.atendiendo !== null && !this.clientes.has(s.atendiendo)) this.nuevoCliente(s.atendiendo, s, false);
    this.limpiarPasillo(s, estaAbierto(st.minuto));
  }

  /**
   * Red de seguridad: la cola visible nunca puede ser más larga que la simulada. Si en el pasillo
   * de la cola se acumulan más de MAX_EN_PASILLO personas que ya compraron o se van, se libera a
   * las más antiguas; con el local cerrado y la cola vacía, nadie sigue yendo hacia la ventanilla.
   */
  limpiarPasillo(s: EstadoSim, abierto: boolean) {
    const vent = PUNTOS.ventanilla;
    const sinCola = s.cola.length === 0 && s.atendiendo === null;
    let n = 0;
    for (const a of this.agentes) {
      if (!a.activo || a.tipo !== CLIENTE) continue;
      if (!abierto && sinCola && !a.servido && !a.abandona && a.alAcabar === FIN_COLA && a.fase === ANDAR) {
        this.soltar(a);
        continue;
      }
      if (this.enPasillo(a, vent)) n++;
    }
    while (n > MAX_EN_PASILLO) {
      let viejo: Agente | null = null;
      for (const a of this.agentes) {
        if (a.activo && a.tipo === CLIENTE && this.enPasillo(a, vent) && (!viejo || a.orden < viejo.orden)) viejo = a;
      }
      if (!viejo) break;
      this.soltar(viejo);
      n--;
    }
  }

  private enPasillo(a: Agente, vent: { x: number; z: number }) {
    return (a.servido || a.abandona) && a.fase !== SENTADO && a.fase !== RECOGER &&
      Math.abs(a.x - vent.x) < PASILLO_X && a.z > vent.z + 0.6;
  }

  transeuntes(dt: number) {
    if (dt <= 0) return;
    // transeuntesHora marca la densidad: con ×20 no caben cientos de personas a la vez.
    const concurrencia = Math.min(25, Math.max(3, this.esc.transeuntesHora / 8));
    this.acumTranseuntes += (dt * concurrencia * PASO_ANDAR * this.factor) / 36;
    while (this.acumTranseuntes >= 1) {
      this.acumTranseuntes -= 1;
      const sem = this.semillaTranseunte++;
      const a = this.tomar(TRANSEUNTE, 100000 + sem);
      if (!a) break;
      const r = rutaTranseunte(sem);
      a.x = r[0][0];
      a.z = r[0][2];
      for (let i = 1; i < r.length; i++) this.wp(a, r[i][0], r[i][2]);
      a.giro = Math.atan2(a.wx[0] - a.x, a.wz[0] - a.z);
    }
  }

  mover(dt: number, s: EstadoSim, minuto: number) {
    const vent = PUNTOS.ventanilla;
    const espera = ESPERA[this.v] ?? 1;
    for (const a of this.agentes) {
      if (!a.activo) continue;
      a.aparecer = Math.min(1, a.aparecer + dt * 3);
      a.andando = false;
      if (a.fase === ANDAR) {
        let dinamico = a.k >= a.n && a.alAcabar === FIN_COLA;
        let tx = a.x;
        let tz = a.z;
        if (a.k < a.n) {
          tx = a.wx[a.k];
          tz = a.wz[a.k];
        } else if (dinamico) {
          const d = this.destinoCola(a, s);
          tx = d.x;
          tz = d.z;
          dinamico = a.alAcabar === FIN_COLA; // puede haber salido de lado al saberse atendido
        }
        const dx = tx - a.x;
        const dz = tz - a.z;
        const dist = Math.hypot(dx, dz);
        let paso = PASO_ANDAR * this.factor * a.vel * dt;
        // en la cola se alcanza el hueco en ≈0,25 s reales: la cola visible sigue a la simulada
        // (con un mínimo de 2 m/s para que el último tramo no se alargue)
        if (dinamico) paso = Math.max(paso, dist * Math.min(1, dt / T_HUECO), 2 * dt);
        if (dist > 0.02) {
          const f = Math.min(1, paso / dist);
          a.x += dx * f;
          a.z += dz * f;
          a.paso += Math.min(paso, dist);
          a.andando = paso > 0;
          girarHacia(a, Math.atan2(dx, dz), dt * 10);
        } else if (a.k < a.n) {
          a.k++;
        } else if (dinamico) {
          if (a.servido) {
            a.fase = RECOGER; // pasa por la ventanilla y se lleva el cono
            a.t = 0;
            a.cono = true;
          } else girarHacia(a, Math.atan2(vent.x - a.x, vent.z - a.z), dt * 6);
        } else if (a.alAcabar === FIN_SENTAR) {
          a.fase = SENTADO;
          a.giro = ASIENTOS[a.asiento].giro;
          a.t = 0;
          a.hasta = minuto + 8 + hash(a.id + 0.25) * 14;
        } else if (a.alAcabar === FIN_MIRAR) {
          a.fase = MIRAR;
          a.t = 0;
        } else this.soltar(a);
      } else if (a.fase === RECOGER) {
        a.t += dt;
        if (a.t > 0.6 * espera) this.irseTrasComprar(a, a.lado * 2.3, 2.6);
      } else if (a.fase === SENTADO) {
        a.t += dt;
        if (minuto >= a.hasta && a.t > 4) {
          const b = SALIDA_BANCO[Math.floor(a.asiento / 3)][hash(a.id + 0.75) < 0.5 ? 0 : 1];
          const seat = ASIENTOS[a.asiento];
          a.x = seat.x;
          a.z = seat.z;
          this.asientos[a.asiento] = false;
          a.asiento = -1;
          this.ruta(a, FIN_QUITAR);
          this.haciaBorde(a, b);
        }
      } else if (a.fase === MIRAR) {
        a.t += dt;
        girarHacia(a, Math.atan2(vent.x - a.x, vent.z - a.z), dt * 6);
        if (a.t > 1.3 * espera) {
          for (const h of this.humo) {
            if (h.activo) continue;
            h.activo = true;
            h.x = a.x;
            h.y = 2.0 * a.escala;
            h.z = a.z;
            h.t = 0;
            break;
          }
          this.ruta(a, FIN_QUITAR);
          this.haciaBorde(a, Math.floor(hash(a.id + 0.33) * BORDES.length));
        }
      }
    }
  }
}

/** Matrices locales (origen en los pies) de cada pieza de una persona. */
const local = (x: number, y: number, z: number, sy = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(1, sy, 1));
const L = {
  cuerpo: local(0, 0.685, 0),
  cabeza: local(0, 1.52, 0),
  cuerpoSentado: local(0, 0.915, 0.02, 0.65),
  cabezaSentado: local(0, 1.47, 0.02),
  mochila: local(0, 1.0, -0.27),
  paraguas: local(0.05, 2.02, 0.05),
  cono: local(0.24, 0.98, 0.2),
  churros: local(0.24, 1.1, 0.2),
  conoSentado: local(0.2, 0.72, 0.3),
  churrosSentado: local(0.2, 0.84, 0.3),
  delantal: local(0, 0.82, 0.2),
};

/** Textura con el icono 💨 para quien se marcha por la cola. */
function texturaHumo(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    g.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('💨', 64, 70);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const fijar = (mesh: THREE.InstancedMesh, n: number) => {
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
};

export function Personas() {
  const cuerpos = useRef<THREE.InstancedMesh>(null);
  const cabezas = useRef<THREE.InstancedMesh>(null);
  const mochilas = useRef<THREE.InstancedMesh>(null);
  const paraguas = useRef<THREE.InstancedMesh>(null);
  const conos = useRef<THREE.InstancedMesh>(null);
  const churros = useRef<THREE.InstancedMesh>(null);
  const delantales = useRef<THREE.InstancedMesh>(null);
  const humos = useRef<THREE.InstancedMesh>(null);

  const geo = useMemo(() => {
    const cono = new THREE.ConeGeometry(0.075, 0.22, 6);
    cono.rotateX(Math.PI); // punta hacia abajo
    return {
      cuerpo: new THREE.CapsuleGeometry(0.21, 0.95, 3, 8),
      cabeza: new THREE.SphereGeometry(0.14, 8, 6),
      mochila: new THREE.BoxGeometry(0.3, 0.38, 0.15),
      paraguas: new THREE.ConeGeometry(0.6, 0.26, 8),
      cono,
      churros: new THREE.CylinderGeometry(0.06, 0.06, 0.12, 6),
      delantal: new THREE.BoxGeometry(0.36, 0.6, 0.04),
      humo: new THREE.PlaneGeometry(0.55, 0.55),
    };
  }, []);
  const texHumo = useMemo(texturaHumo, []);
  useEffect(() => () => {
    Object.values(geo).forEach((g) => g.dispose());
    texHumo.dispose();
  }, [geo, texHumo]);

  const mundo = useMemo(() => new Multitud(), []);
  const tmp = useMemo(() => ({
    p: new THREE.Matrix4(), m: new THREE.Matrix4(), pos: new THREE.Vector3(),
    q: new THREE.Quaternion(), e: new THREE.Euler(), s: new THREE.Vector3(),
  }), []);

  useFrame((state, dtReal) => {
    const st = useXurro.getState();
    const dt = st.velocidad > 0 ? Math.min(dtReal, 0.1) : 0;
    mundo.procesar(st);
    mundo.transeuntes(dt);
    mundo.mover(dt, st.snapshot, st.minuto);

    const mc = cuerpos.current;
    const mh = cabezas.current;
    const mm = mochilas.current;
    const mp = paraguas.current;
    const mo = conos.current;
    const mch = churros.current;
    const md = delantales.current;
    const mhu = humos.current;
    if (!mc || !mh || !mm || !mp || !mo || !mch || !md || !mhu) return;
    const { p, m, pos, q, e, s } = tmp;
    let nc = 0;
    let nm = 0;
    let np = 0;
    let no = 0;
    let nd = 0;

    // Equipo: tantas figuras como personas; la 4.ª fuera, junto a la cola.
    const nEquipo = Math.min(st.equipo.length, PUNTOS.personal.length);
    for (let i = 0; i < nEquipo; i++) {
      const pt = PUNTOS.personal[i];
      const vaiven = Math.sin(state.clock.elapsedTime * 1.3 + i * 1.7) * 0.03;
      pos.copy(pt);
      e.set(0, (i === 3 ? -Math.PI / 2 : 0) + vaiven, vaiven * 0.5);
      q.setFromEuler(e);
      s.setScalar(1);
      p.compose(pos, q, s);
      mc.setMatrixAt(nc, m.multiplyMatrices(p, L.cuerpo));
      mh.setMatrixAt(nc, m.multiplyMatrices(p, L.cabeza));
      mc.setColorAt(nc, CAMISA_EQUIPO);
      mh.setColorAt(nc, PIEL_EQUIPO[i]);
      nc++;
      md.setMatrixAt(nd++, m.multiplyMatrices(p, L.delantal));
    }

    for (const a of mundo.agentes) {
      if (!a.activo) continue;
      if (nc >= MAX) break;
      const sentado = a.fase === SENTADO;
      const ciclo = (a.paso / 0.75) * Math.PI;
      const bote = a.andando ? Math.abs(Math.sin(ciclo)) * 0.05 : 0;
      const balanceo = a.andando ? Math.sin(ciclo) * 0.07 : 0;
      if (sentado) pos.set(ASIENTOS[a.asiento].x, 0, ASIENTOS[a.asiento].z);
      else pos.set(a.x, bote, a.z);
      e.set(0, a.giro, balanceo);
      q.setFromEuler(e);
      s.setScalar(a.escala * (0.3 + 0.7 * a.aparecer));
      p.compose(pos, q, s);
      mc.setMatrixAt(nc, m.multiplyMatrices(p, sentado ? L.cuerpoSentado : L.cuerpo));
      mh.setMatrixAt(nc, m.multiplyMatrices(p, sentado ? L.cabezaSentado : L.cabeza));
      mc.setColorAt(nc, a.ropa);
      mh.setColorAt(nc, a.piel);
      nc++;
      if (a.paraguas) {
        mp.setMatrixAt(np, m.multiplyMatrices(p, L.paraguas));
        mp.setColorAt(np++, a.extra);
      } else if (a.mochila && !sentado) {
        mm.setMatrixAt(nm, m.multiplyMatrices(p, L.mochila));
        mm.setColorAt(nm++, a.extra);
      }
      if (a.cono) {
        mo.setMatrixAt(no, m.multiplyMatrices(p, sentado ? L.conoSentado : L.cono));
        mch.setMatrixAt(no++, m.multiplyMatrices(p, sentado ? L.churrosSentado : L.churros));
      }
    }

    // 💨 breve sobre quien se marcha por la cola (siempre de cara a la cámara)
    let nh = 0;
    for (const h of mundo.humo) {
      if (!h.activo) continue;
      h.t += dt;
      if (h.t > 1.6) {
        h.activo = false;
        continue;
      }
      const k = h.t < 0.25 ? h.t / 0.25 : 1 - (h.t - 0.25) / 1.35;
      pos.set(h.x, h.y + h.t * 0.35, h.z);
      s.setScalar(0.2 + 0.8 * Math.max(0, k));
      mhu.setMatrixAt(nh++, p.compose(pos, state.camera.quaternion, s));
    }

    fijar(mc, nc);
    fijar(mh, nc);
    fijar(mm, nm);
    fijar(mp, np);
    fijar(mo, no);
    fijar(mch, no);
    fijar(md, nd);
    fijar(mhu, nh);
  });

  return (
    <group>
      <instancedMesh ref={cuerpos} args={[geo.cuerpo, undefined, MAX]} castShadow frustumCulled={false}>
        <meshStandardMaterial flatShading roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={cabezas} args={[geo.cabeza, undefined, MAX]} castShadow frustumCulled={false}>
        <meshStandardMaterial flatShading roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={mochilas} args={[geo.mochila, undefined, MAX]} castShadow frustumCulled={false}>
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={paraguas} args={[geo.paraguas, undefined, MAX]} castShadow frustumCulled={false}>
        <meshStandardMaterial flatShading side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={conos} args={[geo.cono, undefined, MAX]} frustumCulled={false}>
        <meshStandardMaterial color="#f6ead2" flatShading />
      </instancedMesh>
      <instancedMesh ref={churros} args={[geo.churros, undefined, MAX]} frustumCulled={false}>
        <meshStandardMaterial color="#b9752f" flatShading />
      </instancedMesh>
      <instancedMesh ref={delantales} args={[geo.delantal, undefined, PUNTOS.personal.length]} frustumCulled={false}>
        <meshStandardMaterial color={DELANTAL} />
      </instancedMesh>
      <instancedMesh ref={humos} args={[geo.humo, undefined, MAX_HUMO]} frustumCulled={false} renderOrder={5}>
        <meshBasicMaterial map={texHumo} transparent depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
