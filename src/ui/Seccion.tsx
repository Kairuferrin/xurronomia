import type { ReactNode } from 'react';
import { useXurro, type SeccionId } from '../estado/store';

export function Seccion({ id, titulo, children }: { id: SeccionId; titulo: string; children?: ReactNode }) {
  const abierta = useXurro((s) => s.seccion);
  const abrir = useXurro((s) => s.abrirSeccion);
  if (abierta !== id) return null;
  return (
    <section className="seccion" role="dialog" aria-label={titulo}>
      <header>
        <h2>{titulo}</h2>
        <button type="button" onClick={() => abrir(null)} aria-label="Cerrar">×</button>
      </header>
      <div className="seccion-cuerpo">{children}</div>
    </section>
  );
}
