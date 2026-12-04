import { DATOS } from '../../datos/datos';
import { fmtNum, fmtPct } from '../../formato';
import { xurro } from '../../estado/store';
import { Etiqueta } from '../Etiqueta';

export function Ubicacion() {
  const est = DATOS.facultad.estudiantes;
  const raciones = DATOS.escenarios[0].racionesDia.valor;
  return (
    <div className="ubicacion">
      <p>
        El remolque se coloca entre los edificios 690 y 696 de Av. Diagonal, dentro del recinto de la facultad, con acuerdo o concesión de la UB.
        La ordenanza de Barcelona prohíbe la venta ambulante en la vía pública, así que el sitio solo es posible con ese permiso{' '}
        <Etiqueta fuente="proyecto" />. Hay bancos y mucho paso de estudiantes.
      </p>
      <p>
        La facultad tiene {fmtNum(est.valor)} estudiantes <Etiqueta fuente={est.fuente} nota={est.nota} />. Con {fmtNum(raciones)} raciones al día
        (día normal), vendemos a <strong>{fmtPct(raciones / est.valor)}</strong> de ellos cada día <Etiqueta fuente="por-verificar" />.
      </p>
      <p>
        Coordenadas aproximadas: {fmtNum(DATOS.facultad.ubicacion.lat, 4)}, {fmtNum(DATOS.facultad.ubicacion.lon, 4)} <Etiqueta fuente="observado" nota="OpenStreetMap" />.
      </p>
      <p><button type="button" onClick={() => xurro().abrirMapa()}>Ver en el mapa</button></p>
    </div>
  );
}
