import { useEffect, useRef } from 'react';
import { useXurro } from '../estado/store';
import { Etiqueta } from './Etiqueta';
import { fichas } from './fichas';

/** Tarjeta de información del objeto seleccionado. Escritorio: junto al objeto; móvil: hoja inferior. */
export function Ficha() {
  const id = useXurro((s) => s.seleccion);
  // Se vuelve a pintar si cambian los datos vivos que usan las fichas.
  useXurro((s) => s.equipo);
  useXurro((s) => s.escenarioId);
  useXurro((s) => s.aprendizaje);
  const seleccionar = useXurro((s) => s.seleccionar);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!id) return;
    const alTeclear = (e: KeyboardEvent) => { if (e.key === 'Escape') seleccionar(null); };
    const alPulsar = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest?.('.ficha-obj, .hotspot')) return;
      seleccionar(null);
    };
    document.addEventListener('keydown', alTeclear);
    document.addEventListener('pointerdown', alPulsar);
    return () => {
      document.removeEventListener('keydown', alTeclear);
      document.removeEventListener('pointerdown', alPulsar);
    };
  }, [id, seleccionar]);

  if (!id) return null;
  const f = fichas[id]();
  return (
    <section ref={ref} className="ficha-obj" role="dialog" aria-label={f.titulo}>
      <header>
        <h3>{f.titulo}</h3>
        <button type="button" onClick={() => seleccionar(null)} aria-label="Cerrar">×</button>
      </header>
      <dl>
        {f.filas.map((r) => (
          <div key={r.etiqueta} className="ficha-fila">
            <dt>{r.etiqueta}</dt>
            <dd>
              {r.valor} {r.fuente && <Etiqueta fuente={r.fuente} nota={r.nota} />}
              {r.nota && !r.fuente && <small>{r.nota}</small>}
            </dd>
          </div>
        ))}
      </dl>
      {f.texto && <p className="ficha-texto">{f.texto}</p>}
    </section>
  );
}
