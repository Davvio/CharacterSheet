import type { StateCreator } from 'zustand';
import type { Character, PanelState } from '../../types/character';
import { createDefaultCharacter } from '../../utils/defaults';

export interface CharacterManagementState {
  characters: Record<string, Character>;
  activeCharacterId: string | null;
  openPanels: PanelState[];
  expandedCards: string[];
  recentSections: string[];
}

export interface CharacterManagementActions {
  createCharacter: () => string;
  deleteCharacter: (id: string) => void;
  duplicateCharacter: (id: string) => string;
  setActiveCharacter: (id: string) => void;
  importCharacter: (character: Character) => void;
}

export type CharacterManagementSlice = CharacterManagementState & CharacterManagementActions;

export const createCharacterManagementSlice: StateCreator<
  CharacterManagementSlice,
  [],
  [],
  CharacterManagementSlice
> = (set, get) => ({
  characters: {},
  activeCharacterId: null,
  openPanels: [],
  expandedCards: [],
  recentSections: [],

  createCharacter: () => {
    const character = createDefaultCharacter();
    set((state) => ({
      characters: { ...state.characters, [character.id]: character },
      activeCharacterId: character.id,
    }));
    return character.id;
  },

  deleteCharacter: (id: string) => {
    set((state) => {
      const { [id]: _, ...rest } = state.characters;
      const remainingIds = Object.keys(rest);
      return {
        characters: rest,
        activeCharacterId:
          state.activeCharacterId === id
            ? remainingIds[0] ?? null
            : state.activeCharacterId,
      };
    });
  },

  duplicateCharacter: (id: string) => {
    const source = get().characters[id];
    if (!source) return id;
    const newChar = createDefaultCharacter();
    const duplicate: Character = {
      ...structuredClone(source),
      id: newChar.id,
      identity: {
        ...source.identity,
        name: `${source.identity.name} (Copy)`,
      },
    };
    set((state) => ({
      characters: { ...state.characters, [duplicate.id]: duplicate },
      activeCharacterId: duplicate.id,
    }));
    return duplicate.id;
  },

  setActiveCharacter: (id: string) => {
    set({ activeCharacterId: id });
  },

  importCharacter: (character: Character) => {
    set((state) => ({
      characters: { ...state.characters, [character.id]: character },
      activeCharacterId: character.id,
    }));
  },
});
