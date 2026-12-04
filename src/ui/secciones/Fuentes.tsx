import { DATOS } from '../../datos/datos';
import type { Fuente } from '../../datos/tipos';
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
  'Entrevista a la churrería de temporada: capacidad, tiempos, personas por puesto, curva por horas, efecto de la lluvia y el calor, umbral de abandono, butano, permisos y canon.',
  'Medición propia con cronómetro (en casa o en la churrería en hora punta).',
  'Trabajo de campo de precios de la competencia directa.',
  'Confirmar en Google Maps que no hay ninguna churrería cerca.',
  'Horario real de cierre de la facultad y horas de cambio de clase.',
];

const OCULTOS = ['dato', 'valor', 'partidas', 'productos', 'competidores'];
const ETIQUETAS: Record<string, string> = {
  negocio: 'Negocio', inversion: 'Inversión', gastosFijos: 'Gastos fijos', carta: 'Carta', capacidad: 'Capacidad',
  facultad: 'Facultad', lluvia: 'Lluvia', lanzamiento: 'Lanzamiento', curvaHoraria: 'Curva horaria', oleadas: 'Oleadas',
  escenarios: 'Escenarios', marketing: 'Marketing', riesgos: 'Riesgos', racionesDia: 'raciones/día', precio: 'precio',
  kitExamenes: 'Kit de exámenes', ticketMedio: 'ticket medio', foodCost: 'food cost', estudiantes: 'estudiantes',
};

interface Item { ruta: string; valor: string; fuente: Fuente; nota?: string }

const esFuente = (v: unknown): v is Fuente => typeof v === 'string' && LEYENDA.some(([f]) => f === v);

/** Recorre DATOS y recoge todo valor con fuente supuesto o por-verificar. */
export function recogerSupuestos(nodo: unknown, ruta: string[] = [], salida: Item[] = []): Item[] {
  if (Array.isArray(nodo)) {
    nodo.forEach((x, i) => {
      const o = x as { nombre?: string; id?: string };
      recogerSupuestos(x, [...ruta, o?.nombre ?? o?.id ?? String(i + 1)], salida);
    });
  } else if (nodo && typeof nodo === 'object') {
    const o = nodo as Record<string, unknown>;
    if (esFuente(o.fuente) && (o.fuente === 'supuesto' || o.fuente === 'por-verificar')) {
      const v = o.valor;
      if (v !== 'pendiente') {
        salida.push({ ruta: ruta.filter((r) => !OCULTOS.includes(r)).map((r) => ETIQUETAS[r] ?? r).join(': '), valor: v === undefined ? '' : String(v), fuente: o.fuente, nota: o.nota as string | undefined });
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
      <p>El Español, Qamarero, Demócrata, Wikipedia, TFG de la Universidad de Zaragoza (2017) y anuncio de Wallapop, citados en las notas de cada dato.</p>
      <h3>Créditos</h3>
      <p>Mapa y competencia: © OpenStreetMap contributors (licencia ODbL), consultado el 4/12/2026.</p>
      <p>Personas y escena modeladas en código.</p>
    </div>
  );
}
