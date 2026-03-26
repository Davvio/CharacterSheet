import type { StateCreator } from 'zustand';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface SkillsActions {
  toggleSkillProficiency: (skillName: string) => void;
  toggleSkillExpertise: (skillName: string) => void;
  setSkillOverride: (skillName: string, isOverridden: boolean, overrideValue: number) => void;
  toggleSavingThrowProficiency: (ability: string) => void;
  setSavingThrowOverride: (ability: string, isOverridden: boolean, overrideValue: number) => void;
}

export const createSkillsSlice: StateCreator<AppState, [], [], SkillsActions> = (set, get) => ({
  toggleSkillProficiency: (skillName) => {
    updateActiveCharacter(set, get, (char) => ({
      skills: char.skills.map((s) =>
        s.name === skillName ? { ...s, isProficient: !s.isProficient, isExpertise: !s.isProficient ? s.isExpertise : false } : s,
      ),
    }));
  },

  toggleSkillExpertise: (skillName) => {
    updateActiveCharacter(set, get, (char) => ({
      skills: char.skills.map((s) =>
        s.name === skillName && s.isProficient ? { ...s, isExpertise: !s.isExpertise } : s,
      ),
    }));
  },

  setSkillOverride: (skillName, isOverridden, overrideValue) => {
    updateActiveCharacter(set, get, (char) => ({
      skills: char.skills.map((s) =>
        s.name === skillName ? { ...s, overrideBonus: { isOverridden, overrideValue } } : s,
      ),
    }));
  },

  toggleSavingThrowProficiency: (ability) => {
    updateActiveCharacter(set, get, (char) => ({
      savingThrows: char.savingThrows.map((st) =>
        st.ability === ability ? { ...st, isProficient: !st.isProficient } : st,
      ),
    }));
  },

  setSavingThrowOverride: (ability, isOverridden, overrideValue) => {
    updateActiveCharacter(set, get, (char) => ({
      savingThrows: char.savingThrows.map((st) =>
        st.ability === ability ? { ...st, overrideBonus: { isOverridden, overrideValue } } : st,
      ),
    }));
  },
});
