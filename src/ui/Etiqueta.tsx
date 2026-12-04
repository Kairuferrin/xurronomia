import type { Fuente } from '../datos/tipos';

export function Etiqueta({ fuente, nota }: { fuente: Fuente; nota?: string }) {
  return (
    <span className={`etiqueta etiqueta-${fuente}`} title={nota}>
      {fuente}
    </span>
  );
}
