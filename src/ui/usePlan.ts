import { useMemo } from 'react';
import { planActual, type PlanActual } from '../economia/modelo';
import { useXurro } from '../estado/store';

/** Plan con los ajustes actuales del panel (se recalcula solo cuando cambian). */
export function usePlan(): PlanActual {
  const escenarioId = useXurro((s) => s.escenarioId);
  const planRaciones = useXurro((s) => s.planRaciones);
  const planTicket = useXurro((s) => s.planTicket);
  const planFoodCost = useXurro((s) => s.planFoodCost);
  const planCanon = useXurro((s) => s.planCanon);
  const planButano = useXurro((s) => s.planButano);
  return useMemo(
    () => planActual({ escenarioId, planRaciones, planTicket, planFoodCost, planCanon, planButano }),
    [escenarioId, planRaciones, planTicket, planFoodCost, planCanon, planButano],
  );
}
