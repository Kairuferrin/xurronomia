import { DATOS } from '../datos/datos';
import { useXurro, xurro, type ObjetoId } from '../estado/store';
import { fmtNum } from '../formato';
import { fichas } from './fichas';

/** Nombres cortos para los botones de objetos en el móvil (en la escena 3D los "+" se amontonan). */
const OBJETOS: [ObjetoId, string][] = [
  ['freidora', 'Freidora'], ['caja', 'Caja'], ['pizarra', 'Pizarra'], ['equipo', 'Equipo'],
  ['remolque', 'Remolque'], ['bombona', 'Bombona'], ['freidora-sg', 'Sin gluten'], ['vaso-qr', 'Vaso QR'],
  ['toldo', 'Toldo'], ['bar-facultad', 'Bar de la facultad'],
];

/** Tira de objetos tocables, solo en móvil (CSS). */
export function ObjetosMovil() {
  const seleccion = useXurro((s) => s.seleccion);
  const lluvia = useXurro((s) => DATOS.escenarios.find((e) => e.id === s.escenarioId)?.clima === 'lluvia');
  return (
    <nav className="objetos-movil" aria-label="Objetos de la escena">
      <span>Toca:</span>
      {OBJETOS.filter(([id]) => id !== 'toldo' || lluvia).map(([id, nombre]) => (
        <button
          type="button" key={id} aria-pressed={seleccion === id} className={seleccion === id ? 'activo' : ''}
          aria-label={`Ver ficha: ${fichas[id]().titulo}`}
          onClick={() => xurro().seleccionar(seleccion === id ? null : id)}
        >
          {nombre}
        </button>
      ))}
    </nav>
  );
}

/** Texto de las pestañas inferiores del móvil: dicen qué hay dentro sin abrirlas. */
export function ResumenPestana({ cual }: { cual: 'escenario' | 'directo' }) {
  const esc = useXurro((s) => DATOS.escenarios.find((e) => e.id === s.escenarioId)!);
  const vendidas = useXurro((s) => s.snapshot.vendidas);
  const cola = useXurro((s) => s.snapshot.cola.length);
  if (cual === 'escenario') return <><b>Escenario</b><small>{esc.nombre} ▴</small></>;
  return <><b>En directo</b><small>{fmtNum(vendidas)} vendidas · cola {fmtNum(cola)}</small></>;
}
