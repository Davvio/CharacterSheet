import type { StateCreator } from 'zustand';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface RestActions {
  shortRest: (hitDiceToSpend: number) => void;
  longRest: () => void;
}

export const createRestSlice: StateCreator<AppState, [], [], RestActions> = (set, get) => ({
  shortRest: (hitDiceToSpend) => {
    updateActiveCharacter(set, get, (char) => {
      const hd = char.combat.hitDice;
      const available = hd.total - hd.used;
      const actualSpend = Math.min(hitDiceToSpend, available);

      return {
        combat: {
          ...char.combat,
          hitDice: { ...hd, used: hd.used + actualSpend },
        },
        features: char.features.map((f) =>
          f.rechargeOn === 'short' && f.usesMax !== null
            ? { ...f, usesRemaining: f.usesMax }
            : f,
        ),
      };
    });
  },

  longRest: () => {
    updateActiveCharacter(set, get, (char) => {
      const hd = char.combat.hitDice;
      const recover = Math.ceil(hd.total / 2);
      const newUsed = Math.max(0, hd.used - recover);

      return {
        combat: {
          ...char.combat,
          currentHp: char.combat.maxHp,
          tempHp: 0,
          deathSaves: { successes: 0, failures: 0 },
          hitDice: { ...hd, used: newUsed },
          conditions: [],
        },
        spells: {
          ...char.spells,
          spellSlots: char.spells.spellSlots.map((s) => ({ ...s, used: 0 })),
        },
        features: char.features.map((f) =>
          (f.rechargeOn === 'short' || f.rechargeOn === 'long') && f.usesMax !== null
            ? { ...f, usesRemaining: f.usesMax }
            : f,
        ),
      };
    });
  },
});
