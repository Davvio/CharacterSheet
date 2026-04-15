import type { StateCreator } from 'zustand';
import type { BackstorySection, CharacterIdentity, PersonalityTraits } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface IdentityActions {
  updateIdentity: (updates: Partial<CharacterIdentity>) => void;
  updatePersonality: (updates: Partial<PersonalityTraits>) => void;
  addBackstorySection: (section: BackstorySection) => void;
  removeBackstorySection: (sectionId: string) => void;
  updateBackstorySection: (sectionId: string, updates: Partial<BackstorySection>) => void;
}

export const createIdentitySlice: StateCreator<AppState, [], [], IdentityActions> = (set, get) => ({
  updateIdentity: (updates) => {
    updateActiveCharacter(set, get, (char) => ({
      identity: { ...char.identity, ...updates },
    }));
  },

  updatePersonality: (updates) => {
    updateActiveCharacter(set, get, (char) => ({
      identity: {
        ...char.identity,
        personality: { ...(char.identity.personality || { traits: '', ideal: '', bond: '', flaw: '' }), ...updates },
      },
    }));
  },

  addBackstorySection: (section) => {
    updateActiveCharacter(set, get, (char) => ({
      identity: {
        ...char.identity,
        backstory: [...(char.identity.backstory || []), section],
      },
    }));
  },

  removeBackstorySection: (sectionId) => {
    updateActiveCharacter(set, get, (char) => ({
      identity: {
        ...char.identity,
        backstory: (char.identity.backstory || []).filter((s) => s.id !== sectionId),
      },
    }));
  },

  updateBackstorySection: (sectionId, updates) => {
    updateActiveCharacter(set, get, (char) => ({
      identity: {
        ...char.identity,
        backstory: (char.identity.backstory || []).map((s) =>
          s.id === sectionId ? { ...s, ...updates } : s,
        ),
      },
    }));
  },
});
