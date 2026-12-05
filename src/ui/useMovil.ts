import { useEffect, useState } from 'react';

export const CONSULTA_MOVIL = '(max-width: 767px)';

export const esMovil = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(CONSULTA_MOVIL).matches;

/** true en pantallas estrechas (móvil); se actualiza al girar o redimensionar. */
export function useMovil(): boolean {
  const [movil, setMovil] = useState(esMovil);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(CONSULTA_MOVIL);
    const cambio = () => setMovil(mq.matches);
    mq.addEventListener?.('change', cambio);
    return () => mq.removeEventListener?.('change', cambio);
  }, []);
  return movil;
}
