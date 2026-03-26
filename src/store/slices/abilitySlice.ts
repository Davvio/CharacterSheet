import type { StateCreator } from 'zustand';
import type { AbilityName, Override } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface AbilityActions {
  setAbilityScore: (ability: AbilityName, value: number) => void;
  setAbilityOverride: (ability: AbilityName, override: Override) => void;
  setProficiencyBonusOverride: (override: Override) => void;
}

export const createAbilitySlice: StateCreator<AppState, [], [], AbilityActions> = (set, get) => ({
  setAbilityScore: (ability, value) => {
    updateActiveCharacter(set, get, (char) => ({
      abilityScores: { ...char.abilityScores, [ability]: value },
    }));
  },

  setAbilityOverride: (ability, override) => {
    updateActiveCharacter(set, get, (char) => ({
      abilityOverrides: { ...char.abilityOverrides, [ability]: override },
    }));
  },

  setProficiencyBonusOverride: (override) => {
    updateActiveCharacter(set, get, (char) => ({
      proficiencyBonusOverride: override,
    }));
  },
});
