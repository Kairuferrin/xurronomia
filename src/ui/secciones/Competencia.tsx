import { DATOS } from '../../datos/datos';
import { fmtNum } from '../../formato';
import { distanciaM } from '../../mapa/distancia';
import { Etiqueta } from '../Etiqueta';

const racion = DATOS.carta.productos.find((p) => p.id === 'racion')!;

/**
 * Churros que te llevas por el precio de un café; null si aún no hay precio observado.
 * Acepta el formato del README ("1,50 €") y también "1.50".
 */
export function churrosPorCafe(precio?: string): number | null {
  if (!precio) return null;
  const limpio = precio.replace(/[^\d,.]/g, '').replace(',', '.');
  if (!limpio) return null;
  const n = Number(limpio);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n / (racion.precio.valor / racion.churros);
}

export function Competencia() {
  const filas = DATOS.competidores.map((c) => ({ c, d: distanciaM(DATOS.facultad.ubicacion, c) })).sort((a, b) => a.d - b.d);
  const conIndice = filas.filter(({ c }) => churrosPorCafe(c.precio?.valor) !== null);
  return (
    <div className="competencia">
      <p className="clave"><strong>No aparece ninguna churrería en ~800 m</strong> (pendiente de confirmar en Google Maps).</p>
      <div className="tabla-scroll"><table>
        <thead><tr><th>Competidor</th><th>Tipo</th><th>Distancia</th><th>Qué vende</th><th>Precio</th><th>Diferenciación</th></tr></thead>
        <tbody>
          {filas.map(({ c, d }) => (
            <tr key={c.nombre}>
              <td>{c.nombre} <small>({c.categoria})</small></td>
              <td>{c.tipo}</td>
              <td>≈ {fmtNum(Math.round(d / 10) * 10)} m en línea recta <Etiqueta fuente="observado" nota={DATOS.competenciaFuente.nota} /></td>
              <td>{c.vende}</td>
              <td>{c.precio?.valor === 'pendiente' || !c.precio ? <span>pendiente</span> : c.precio.valor} <Etiqueta fuente={c.precio?.fuente ?? 'por-verificar'} nota={c.precio?.nota} /></td>
              <td>{c.tipo === 'directa' ? 'Churros calientes, hechos al momento' : 'Producto distinto: no es un churro'}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <h3>Índice Xurronomía</h3>
      {conIndice.length === 0 ? (
        <p>Índice: <span>pendiente</span> <Etiqueta fuente="por-verificar" nota="falta el trabajo de campo de precios" />. Cuando haya precios observados con fecha, dirá «con lo que cuesta un café en X, te llevas N churros».</p>
      ) : (
        <ul>
          {conIndice.map(({ c }) => (
            <li key={c.nombre}>Con lo que cuesta un café en {c.nombre}, te llevas {fmtNum(churrosPorCafe(c.precio?.valor)!, 1)} churros <Etiqueta fuente={c.precio!.fuente} nota={c.precio!.nota} /></li>
          ))}
        </ul>
      )}
    </div>
  );
}
