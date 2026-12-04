import { DATOS } from '../../datos/datos';
import { margenPorVenta } from '../../economia/modelo';
import { fmtEur, fmtNum, fmtPct } from '../../formato';
import { Etiqueta } from '../Etiqueta';

const C = DATOS.carta;

export function Carta() {
  const kit = C.kitExamenes;
  return (
    <div className="carta">
      <p>Precios de lista, IVA incluido. Con el carnet UB pagas un {fmtPct(DATOS.negocio.descuentoUB.valor)} menos <Etiqueta fuente={DATOS.negocio.descuentoUB.fuente} nota={DATOS.negocio.descuentoUB.nota} />.</p>
      <div className="tabla-scroll"><table>
        <thead><tr><th>Producto</th><th>Churros</th><th>Precio</th><th>Margen por venta</th></tr></thead>
        <tbody>
          {C.productos.map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}{p.nota ? ` (${p.nota})` : ''}</td>
              <td>{fmtNum(p.churros)}</td>
              <td>{fmtEur(p.precio.valor, 2)} <Etiqueta fuente={p.precio.fuente} nota={p.precio.nota} /></td>
              <td>{fmtEur(margenPorVenta(p.precio.valor), 2)} <Etiqueta fuente="derivado" /></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <p>{C.notaSinGluten}</p>
      <p>
        El margen se calcula sobre el precio de lista; el descuento UB ya está dentro del ticket medio de {fmtEur(DATOS.negocio.ticketMedio.valor, 2)}{' '}
        <Etiqueta fuente={DATOS.negocio.ticketMedio.fuente} nota={DATOS.negocio.ticketMedio.nota} />.
      </p>
      <h3>Kit de exámenes ({kit.meses})</h3>
      <p>
        {kit.contenido}: {fmtEur(kit.precio.valor, 2)} <Etiqueta fuente={kit.precio.fuente} nota={kit.precio.nota} /> frente a{' '}
        {fmtEur(kit.sueltos.valor, 2)} por separado <Etiqueta fuente={kit.sueltos.fuente} />.
      </p>
    </div>
  );
}
