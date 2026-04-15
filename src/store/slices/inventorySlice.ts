import type { StateCreator } from 'zustand';
import type { Currency, InventoryItem } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface InventoryActions {
  addItem: (item: InventoryItem) => void;
  removeItem: (itemId: string) => void;
  updateItem: (itemId: string, updates: Partial<InventoryItem>) => void;
  toggleEquipped: (itemId: string) => void;
  setCurrency: (currency: Partial<Currency>) => void;
}

export const createInventorySlice: StateCreator<AppState, [], [], InventoryActions> = (set, get) => ({
  addItem: (item) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: [...char.inventory, item],
    }));
  },

  removeItem: (itemId) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: char.inventory.filter((i) => i.id !== itemId),
    }));
  },

  updateItem: (itemId, updates) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: char.inventory.map((i) =>
        i.id === itemId ? { ...i, ...updates } : i,
      ),
    }));
  },

  toggleEquipped: (itemId) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: char.inventory.map((i) =>
        i.id === itemId ? { ...i, equipped: !i.equipped } : i,
      ),
    }));
  },

  setCurrency: (currency) => {
    updateActiveCharacter(set, get, (char) => ({
      currency: { ...(char.currency || { gp: 0, sp: 0, cp: 0 }), ...currency },
    }));
  },
});
