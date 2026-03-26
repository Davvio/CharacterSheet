import type { StateCreator } from 'zustand';
import type { CharacterIdentity } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface IdentityActions {
  updateIdentity: (updates: Partial<CharacterIdentity>) => void;
}

export const createIdentitySlice: StateCreator<AppState, [], [], IdentityActions> = (set, get) => ({
  updateIdentity: (updates) => {
    updateActiveCharacter(set, get, (char) => ({
      identity: { ...char.identity, ...updates },
    }));
  },
});
