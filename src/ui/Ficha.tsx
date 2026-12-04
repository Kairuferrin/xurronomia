import { useEffect } from 'react';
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

  useEffect(() => {
    if (!id) return;
    const alTeclear = (e: KeyboardEvent) => { if (e.key === 'Escape') seleccionar(null); };
    // Solo un clic de verdad (sin arrastre) fuera de la ficha la cierra: arrastrar orbita la cámara.
    let inicio: { x: number; y: number } | null = null;
    const fuera = (e: Event) => !(e.target as Element | null)?.closest?.('.ficha-obj, .hotspot');
    const alBajar = (e: PointerEvent) => { inicio = fuera(e) ? { x: e.clientX, y: e.clientY } : null; };
    const alSubir = (e: PointerEvent) => {
      const i = inicio;
      inicio = null;
      if (i && fuera(e) && Math.hypot(e.clientX - i.x, e.clientY - i.y) < 5) seleccionar(null);
    };
    document.addEventListener('keydown', alTeclear);
    document.addEventListener('pointerdown', alBajar);
    document.addEventListener('pointerup', alSubir);
    return () => {
      document.removeEventListener('keydown', alTeclear);
      document.removeEventListener('pointerdown', alBajar);
      document.removeEventListener('pointerup', alSubir);
    };
  }, [id, seleccionar]);

  if (!id) return null;
  const f = fichas[id]();
  return (
    <section className="ficha-obj" role="dialog" aria-label={f.titulo}>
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
