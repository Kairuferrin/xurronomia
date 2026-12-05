import { DATOS } from '../../datos/datos';
import { fmtNum, fmtPct } from '../../formato';
import { xurro } from '../../estado/store';
import { Etiqueta } from '../Etiqueta';

const F = DATOS.facultad;

export function Ubicacion() {
  const raciones = DATOS.escenarios[0].racionesDia.valor;
  const E = DATOS.embudo;
  const presentes = F.comunidad.valor * E.presentes.valor;
  const pasan = presentes * E.pasan.valor;
  const pasos = [
    { texto: 'Están en la facultad un día lectivo', dato: E.presentes, n: presentes },
    { texto: 'Pasan por delante del remolque', dato: E.pasan, n: pasan },
    { texto: 'Compran', dato: E.compran, n: pasan * E.compran.valor },
  ];
  return (
    <div className="ubicacion">
      <p>
        El remolque se coloca entre los edificios 690 y 696 de Av. Diagonal, dentro del recinto de la facultad, con acuerdo o concesión de la UB.
        La ordenanza de Barcelona prohíbe la venta ambulante en la vía pública, así que el sitio solo es posible con ese permiso{' '}
        <Etiqueta fuente="proyecto" />. Hay bancos y mucho paso de estudiantes.
      </p>
      <h3>De dónde salen las {fmtNum(raciones)} raciones al día</h3>
      <table className="embudo" data-testid="embudo">
        <tbody>
          <tr>
            <td>Comunidad de la facultad</td><td>{fmtNum(F.comunidad.valor)}</td><td><Etiqueta fuente={F.comunidad.fuente} nota={F.comunidad.nota} /></td>
          </tr>
          {pasos.map((p) => (
            <tr key={p.texto}>
              <td>{p.texto} ({fmtPct(p.dato.valor)})</td><td>≈ {fmtNum(p.n)}</td><td><Etiqueta fuente={p.dato.fuente} nota={p.dato.nota} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="nota">
        Más de {fmtNum(F.comunidad.valor)} personas: unos {fmtNum(F.estudiantes.valor)} estudiantes de grado, {fmtNum(F.postgrado.valor)} de postgrado y{' '}
        {fmtNum(F.profesores.valor)} profesores, más el personal. Las {fmtNum(raciones)} raciones del día normal son el{' '}
        <strong>{fmtPct(raciones / F.comunidad.valor)}</strong> de la comunidad <Etiqueta fuente="derivado" />. Ninguno de los porcentajes del embudo
        está medido: es un supuesto razonado.
      </p>
      <p>
        Coordenadas aproximadas: {fmtNum(DATOS.facultad.ubicacion.lat, 4)}, {fmtNum(DATOS.facultad.ubicacion.lon, 4)} <Etiqueta fuente="observado" nota="OpenStreetMap" />.
      </p>
      <p><button type="button" onClick={() => xurro().abrirMapa()}>Ver en el mapa</button></p>
    </div>
  );
}
