import type { StateCreator } from 'zustand';
import type { Override } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface CombatActions {
  takeDamage: (amount: number) => void;
  healHp: (amount: number) => void;
  setTempHp: (amount: number) => void;
  setMaxHp: (value: number) => void;
  setSpeed: (value: number) => void;
  setCombatOverride: (field: 'acOverride' | 'initiativeOverride' | 'speedOverride' | 'maxHpOverride', override: Override) => void;
  addDeathSaveSuccess: () => void;
  addDeathSaveFailure: () => void;
  resetDeathSaves: () => void;
  useHitDie: () => void;
  setHitDice: (total: number, dieType: string) => void;
  addCondition: (condition: string) => void;
  removeCondition: (condition: string) => void;
}

export const createCombatSlice: StateCreator<AppState, [], [], CombatActions> = (set, get) => ({
  takeDamage: (amount) => {
    updateActiveCharacter(set, get, (char) => {
      let remaining = amount;
      let tempHp = char.combat.tempHp;
      let currentHp = char.combat.currentHp;
      if (tempHp > 0) {
        const absorbed = Math.min(tempHp, remaining);
        tempHp -= absorbed;
        remaining -= absorbed;
      }
      currentHp = Math.max(0, currentHp - remaining);
      return { combat: { ...char.combat, currentHp, tempHp } };
    });
  },

  healHp: (amount) => {
    updateActiveCharacter(set, get, (char) => {
      const wasAtZero = char.combat.currentHp === 0;
      const currentHp = Math.min(char.combat.maxHp, char.combat.currentHp + amount);
      const deathSaves = wasAtZero && currentHp > 0
        ? { successes: 0, failures: 0 }
        : char.combat.deathSaves;
      return { combat: { ...char.combat, currentHp, deathSaves } };
    });
  },

  setTempHp: (amount) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, tempHp: amount },
    }));
  },

  setMaxHp: (value) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, maxHp: value },
    }));
  },

  setSpeed: (value) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, speed: value },
    }));
  },

  setCombatOverride: (field, override) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, [field]: override },
    }));
  },

  addDeathSaveSuccess: () => {
    updateActiveCharacter(set, get, (char) => ({
      combat: {
        ...char.combat,
        deathSaves: { ...char.combat.deathSaves, successes: Math.min(3, char.combat.deathSaves.successes + 1) },
      },
    }));
  },

  addDeathSaveFailure: () => {
    updateActiveCharacter(set, get, (char) => ({
      combat: {
        ...char.combat,
        deathSaves: { ...char.combat.deathSaves, failures: Math.min(3, char.combat.deathSaves.failures + 1) },
      },
    }));
  },

  resetDeathSaves: () => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, deathSaves: { successes: 0, failures: 0 } },
    }));
  },

  useHitDie: () => {
    updateActiveCharacter(set, get, (char) => {
      const hd = char.combat.hitDice;
      if (hd.used >= hd.total) return {};
      return { combat: { ...char.combat, hitDice: { ...hd, used: hd.used + 1 } } };
    });
  },

  setHitDice: (total, dieType) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, hitDice: { ...char.combat.hitDice, total, dieType } },
    }));
  },

  addCondition: (condition) => {
    updateActiveCharacter(set, get, (char) => {
      if (char.combat.conditions?.includes(condition)) return {};
      return { combat: { ...char.combat, conditions: [...(char.combat.conditions || []), condition] } };
    });
  },

  removeCondition: (condition) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, conditions: (char.combat.conditions || []).filter((c) => c !== condition) },
    }));
  },
});
