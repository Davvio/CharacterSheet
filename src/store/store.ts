import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  createCharacterManagementSlice,
  type CharacterManagementSlice,
} from './slices/characterManagementSlice';
import { createIdentitySlice, type IdentityActions } from './slices/identitySlice';
import { createAbilitySlice, type AbilityActions } from './slices/abilitySlice';
import { createCombatSlice, type CombatActions } from './slices/combatSlice';
import { createSkillsSlice, type SkillsActions } from './slices/skillsSlice';
import { createSpellsSlice, type SpellsActions } from './slices/spellsSlice';
import { createInventorySlice, type InventoryActions } from './slices/inventorySlice';
import { createFeaturesSlice, type FeaturesActions } from './slices/featuresSlice';
import { createNotesSlice, type NotesActions } from './slices/notesSlice';
import { createRestSlice, type RestActions } from './slices/restSlice';
import { createUiSlice, type UiActions } from './slices/uiSlice';
import { indexedDBStorage } from './storage';

export type AppState = CharacterManagementSlice &
  IdentityActions &
  AbilityActions &
  CombatActions &
  SkillsActions &
  SpellsActions &
  InventoryActions &
  FeaturesActions &
  NotesActions &
  RestActions &
  UiActions;

export const useAppStore = create<AppState>()(
  persist(
    (...args) => ({
      ...createCharacterManagementSlice(...args),
      ...createIdentitySlice(...args),
      ...createAbilitySlice(...args),
      ...createCombatSlice(...args),
      ...createSkillsSlice(...args),
      ...createSpellsSlice(...args),
      ...createInventorySlice(...args),
      ...createFeaturesSlice(...args),
      ...createNotesSlice(...args),
      ...createRestSlice(...args),
      ...createUiSlice(...args),
    }),
    {
      name: 'dnd-character-sheet',
      storage: {
        getItem: async (name) => {
          const value = await indexedDBStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: async (name, value) => {
          await indexedDBStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name) => {
          await indexedDBStorage.removeItem(name);
        },
      },
      partialize: (state) => ({
        characters: state.characters,
        activeCharacterId: state.activeCharacterId,
      } as unknown as AppState),
    },
  ),
);
