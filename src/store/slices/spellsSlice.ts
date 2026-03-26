import type { StateCreator } from 'zustand';
import type { Spell, SpellSlot, AbilityName } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface SpellsActions {
  setSpellSlots: (slots: SpellSlot[]) => void;
  useSpellSlot: (level: number) => void;
  addKnownSpell: (spell: Spell) => void;
  removeKnownSpell: (spellId: string) => void;
  togglePreparedSpell: (spellId: string) => void;
  addCantrip: (spell: Spell) => void;
  removeCantrip: (spellId: string) => void;
  setSpellcastingAbility: (ability: AbilityName) => void;
}

export const createSpellsSlice: StateCreator<AppState, [], [], SpellsActions> = (set, get) => ({
  setSpellSlots: (slots) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, spellSlots: slots },
    }));
  },

  useSpellSlot: (level) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: {
        ...char.spells,
        spellSlots: char.spells.spellSlots.map((s) =>
          s.level === level && s.used < s.max ? { ...s, used: s.used + 1 } : s,
        ),
      },
    }));
  },

  addKnownSpell: (spell) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, knownSpells: [...char.spells.knownSpells, spell] },
    }));
  },

  removeKnownSpell: (spellId) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: {
        ...char.spells,
        knownSpells: char.spells.knownSpells.filter((s) => s.id !== spellId),
        preparedSpellIds: char.spells.preparedSpellIds.filter((id) => id !== spellId),
      },
    }));
  },

  togglePreparedSpell: (spellId) => {
    updateActiveCharacter(set, get, (char) => {
      const prepared = char.spells.preparedSpellIds;
      return {
        spells: {
          ...char.spells,
          preparedSpellIds: prepared.includes(spellId)
            ? prepared.filter((id) => id !== spellId)
            : [...prepared, spellId],
        },
      };
    });
  },

  addCantrip: (spell) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, cantrips: [...char.spells.cantrips, spell] },
    }));
  },

  removeCantrip: (spellId) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, cantrips: char.spells.cantrips.filter((s) => s.id !== spellId) },
    }));
  },

  setSpellcastingAbility: (ability) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, spellcastingAbility: ability },
    }));
  },
});
