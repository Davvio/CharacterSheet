import { useState, useCallback } from 'react';
import type { RollResult } from '../components/shared/SkillRollPopup';

let rollCounter = 0;

export function useSkillRolls() {
  const [rolls, setRolls] = useState<RollResult[]>([]);

  const doRoll = useCallback((label: string, bonus: number) => {
    const dieRoll = Math.floor(Math.random() * 20) + 1;
    const newRoll: RollResult = {
      id: `roll-${Date.now()}-${rollCounter++}`,
      label,
      bonus,
      dieRoll,
      total: dieRoll + bonus,
      isNat20: dieRoll === 20,
      isNat1: dieRoll === 1,
      timestamp: Date.now(),
    };

    setRolls((prev) => {
      // Keep max 3 — if adding a 4th, remove the oldest
      const next = [...prev, newRoll];
      if (next.length > 3) {
        return next.slice(-3);
      }
      return next;
    });
  }, []);

  const closeRoll = useCallback((id: string) => {
    setRolls((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { rolls, doRoll, closeRoll };
}
