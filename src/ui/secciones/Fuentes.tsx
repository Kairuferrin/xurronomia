import { DATOS } from '../../datos/datos';
import type { Fuente } from '../../datos/tipos';
import { fmtEur, fmtHora, fmtNum, fmtPct } from '../../formato';
import { Etiqueta } from '../Etiqueta';

const LEYENDA: [Fuente, string][] = [
  ['proyecto', 'Dato del plan de negocio del grupo.'],
  ['derivado', 'Calculado con una fórmula a partir de otros datos.'],
  ['supuesto', 'Valor razonable pero no comprobado; se cambiará cuando haya datos.'],
  ['entrevista', 'Dato aportado por una entrevista a una churrería real.'],
  ['medido', 'Dato medido por el grupo, por ejemplo con cronómetro.'],
  ['observado', 'Dato visto en una fuente pública, con fecha.'],
  ['por-verificar', 'Dato que aún hay que confirmar.'],
];

const PENDIENTES = [
  'Segunda ronda con la churrería: cuánto tarda hacer la masa del día, potencia de la freidora eléctrica y del generador, consumo eléctrico, permisos y canon.',
  'Medición propia con cronómetro (en casa o en la churrería en hora punta).',
  'Trabajo de campo de precios de la competencia directa.',
  'Confirmar en Google Maps que no hay ninguna churrería cerca.',
  'Recuento propio de gente que pasa por el remolque por franjas (la curva horaria y el embudo de demanda son supuestos; Google Maps no da horas punta de la facultad).',
];

const OCULTOS = ['dato', 'valor', 'partidas', 'productos', 'competidores'];
const ETIQUETAS: Record<string, string> = {
  negocio: 'Negocio', inversion: 'Inversión', gastosFijos: 'Gastos fijos', carta: 'Carta', capacidad: 'Capacidad',
  facultad: 'Facultad', lluvia: 'Lluvia', lanzamiento: 'Lanzamiento', curvaHoraria: 'Curva horaria', oleadas: 'Oleadas',
  escenarios: 'Escenarios', marketing: 'Marketing', riesgos: 'Riesgos', racionesDia: 'raciones/día', precio: 'precio',
  kitExamenes: 'Kit de exámenes', ticketMedio: 'ticket medio', foodCost: 'food cost', estudiantes: 'estudiantes',
  freidoraSG: 'Freidora sin gluten', costeVaso: 'coste del vaso', regalos: 'churros regalados',
  costeRegalo: 'coste por churro regalado', churrosPorCarga: 'churros por carga', minPorCarga: 'minutos por carga',
  churrosPorRacion: 'churros por ración', segCobrar: 'tiempo de cobrar', segEmplatar: 'tiempo de emplatar',
  factorApoyo: 'tiempos con persona de apoyo', maxDentro: 'personas como máximo dentro del remolque',
  umbralAbandono: 'cola a partir de la cual la gente se va', factorAprendizaje: 'tiempos los primeros 3 meses',
  pctSinGluten: 'pedidos sin gluten', factorServicioRegalo: 'tiempo de atención de un regalo',
  factorFreirMultitarea: 'tiempo en la freidora si también cobra o emplata', xrn: 'Cotización XRN',
  dip: 'descuento del dip', embudo: 'Embudo de demanda', presentes: 'presentes un día lectivo',
  pasan: 'pasan por el remolque', compran: 'compran', pctPack: 'clientes que piden el pack de 18',
};

type Formato = (v: number) => string;
const eur2: Formato = (v) => fmtEur(v, 2);
const num: Formato = (v) => fmtNum(v);
const veces: Formato = (v) => `× ${fmtNum(v, 1)}`;
/** Cómo se muestra el valor de cada clave hoja (sin formato no se muestra ningún número). */
const FORMATOS: Record<string, Formato> = {
  ticketMedio: eur2, foodCost: fmtPct, freidoraSG: (v) => fmtEur(v), costeVaso: eur2, costeRegalo: eur2,
  racionesDia: num, regalos: num, churrosPorCarga: num, minPorCarga: (v) => `${fmtNum(v)} min`, churrosPorRacion: num,
  segCobrar: (v) => `${fmtNum(v)} s`, segEmplatar: (v) => `${fmtNum(v)} s`, factorApoyo: veces, maxDentro: num,
  umbralAbandono: (v) => `${fmtNum(v)} personas`, factorAprendizaje: veces, pctSinGluten: fmtPct,
  factorServicioRegalo: (v) => `${fmtPct(v)} del de una venta`, factorFreirMultitarea: fmtPct, estudiantes: num,
  presentes: fmtPct, pasan: fmtPct, compran: fmtPct, pctPack: fmtPct,
  dip: fmtPct, precio: eur2,
};

/** Valor legible de un nodo con fuente; `claves` es la ruta cruda (claves y nombres). */
function valorLegible(claves: string[], o: Record<string, unknown>): string {
  const v = o.valor;
  const hoja = claves.filter((c) => !OCULTOS.includes(c)).pop() ?? '';
  if (claves[0] === 'curvaHoraria') {
    const c = o as unknown as { franjas: [number, number][]; valores: number[] };
    return c.franjas.map(([a, b], i) => `${fmtHora(a)}–${fmtHora(b)}: ${fmtNum(c.valores[i])}`).join(' · ');
  }
  if (claves[0] === 'oleadas') {
    const ol = o as unknown as { minutos: number[]; duracionMin: number; fraccion: number };
    return `picos de ${fmtNum(ol.duracionMin)} min a las ${ol.minutos.map(fmtHora).join(', ')} con el ${fmtPct(ol.fraccion)} de la demanda de su franja`;
  }
  if (claves[0] === 'riesgos') return String(o.respuesta ?? '');
  if (typeof v !== 'number') return v === undefined ? '' : String(v);
  if (claves[0] === 'gastosFijos') return `${fmtEur(v)}/mes`;
  if (claves[0] === 'inversion') return fmtEur(v);
  const f = FORMATOS[hoja];
  return f ? f(v) : fmtNum(v, 2);
}

interface Item { ruta: string; valor: string; fuente: Fuente; nota?: string }

const esFuente = (v: unknown): v is Fuente => typeof v === 'string' && LEYENDA.some(([f]) => f === v);

/** Recorre DATOS y recoge todo valor con fuente supuesto o por-verificar, ya formateado. */
export function recogerSupuestos(nodo: unknown, ruta: string[] = [], salida: Item[] = []): Item[] {
  if (Array.isArray(nodo)) {
    nodo.forEach((x, i) => {
      const o = x as { nombre?: string; riesgo?: string; id?: string };
      recogerSupuestos(x, [...ruta, o?.nombre ?? o?.riesgo ?? o?.id ?? String(i + 1)], salida);
    });
  } else if (nodo && typeof nodo === 'object') {
    const o = nodo as Record<string, unknown>;
    if (esFuente(o.fuente) && (o.fuente === 'supuesto' || o.fuente === 'por-verificar')) {
      if (o.valor !== 'pendiente') {
        salida.push({
          ruta: ruta.filter((r) => !OCULTOS.includes(r)).map((r) => ETIQUETAS[r] ?? r).join(': '),
          valor: valorLegible(ruta, o),
          fuente: o.fuente,
          nota: o.nota as string | undefined,
        });
      }
    }
    for (const [k, v] of Object.entries(o)) {
      if (k !== 'fuente' && k !== 'nota' && k !== 'valor') recogerSupuestos(v, [...ruta, k], salida);
    }
  }
  return salida;
}

export function Fuentes() {
  const items = recogerSupuestos(DATOS);
  return (
    <div className="fuentes">
      <h3>Qué significa cada etiqueta</h3>
      <dl>
        {LEYENDA.map(([f, t]) => (
          <div key={f}><dt><Etiqueta fuente={f} /></dt><dd>{t}</dd></div>
        ))}
      </dl>
      <h3>Entrevista a una churrería real ({DATOS.entrevista.fecha})</h3>
      <p>
        {DATOS.entrevista.quien.charAt(0).toUpperCase() + DATOS.entrevista.quien.slice(1)} <Etiqueta fuente={DATOS.entrevista.fuente} />.
        Sus respuestas se usan donde encajan con un remolque en la facultad; donde el contexto cambia (una rambla no tiene cambios de clase) se indica en la nota del dato.
      </p>
      <dl className="entrevista" data-testid="entrevista">
        {DATOS.entrevista.respuestas.map((r) => (
          <div key={r.tema}><dt>{r.tema}</dt><dd>{r.texto}</dd></div>
        ))}
      </dl>
      <h3>Datos pendientes</h3>
      <ol>{PENDIENTES.map((p) => <li key={p}>{p}</li>)}</ol>
      <p>La web usa los valores «supuesto» hasta que lleguen; entonces se actualizan en el archivo de datos.</p>
      <h3>Supuestos y datos por verificar ({items.length})</h3>
      <div className="tabla-scroll"><table>
        <tbody>
          {items.map((it, i) => (
            <tr key={i}>
              <td>{it.ruta}</td>
              <td>{it.valor}</td>
              <td><Etiqueta fuente={it.fuente} /></td>
              <td>{it.nota ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <h3>Fuentes citadas</h3>
      <p>El Español, Qamarero, Demócrata, Informe de Gestió 2023 de la facultad, web de la UB (franjas de clase), Google Maps (horario del edificio), TFG de la Universidad de Zaragoza (2017) y anuncio de Wallapop, citados en las notas de cada dato.</p>
      <h3>Créditos</h3>
      <p>Mapa y competencia: © OpenStreetMap contributors (licencia ODbL), consultado el 4/12/2026.</p>
      <p>Personas y escena modeladas en código.</p>
    </div>
  );
}
