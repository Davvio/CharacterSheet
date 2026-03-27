import type { StateCreator } from 'zustand';
import type { AppState } from '../store';
import type { SavedPanel } from '../../types/character';

export interface UiActions {
  openPanel: (sectionId: string) => void;
  closePanel: (sectionId: string) => void;
  updatePanelPosition: (sectionId: string, x: number, y: number) => void;
  updatePanelSize: (sectionId: string, width: number, height: number) => void;
  toggleExpandedCard: (sectionId: string) => void;
  addRecentSection: (sectionId: string) => void;
  removeRecentSection: (sectionId: string) => void;
  saveLayout: (panels: SavedPanel[]) => void;
}

const MAX_RECENT_SECTIONS = 5;

export const createUiSlice: StateCreator<AppState, [], [], UiActions> = (set) => ({
  openPanel: (sectionId) => {
    set((state) => {
      if (state.openPanels.some((p) => p.sectionId === sectionId)) return state;
      const offset = state.openPanels.length * 30;
      return {
        openPanels: [
          ...state.openPanels,
          { sectionId, x: 100 + offset, y: 100 + offset, width: 400, height: 500 },
        ],
      };
    });
  },

  closePanel: (sectionId) => {
    set((state) => ({
      openPanels: state.openPanels.filter((p) => p.sectionId !== sectionId),
    }));
  },

  updatePanelPosition: (sectionId, x, y) => {
    set((state) => ({
      openPanels: state.openPanels.map((p) =>
        p.sectionId === sectionId ? { ...p, x, y } : p,
      ),
    }));
  },

  updatePanelSize: (sectionId, width, height) => {
    set((state) => ({
      openPanels: state.openPanels.map((p) =>
        p.sectionId === sectionId ? { ...p, width, height } : p,
      ),
    }));
  },

  toggleExpandedCard: (sectionId) => {
    set((state) => ({
      expandedCards: state.expandedCards.includes(sectionId)
        ? state.expandedCards.filter((id) => id !== sectionId)
        : [...state.expandedCards, sectionId],
    }));
  },

  addRecentSection: (sectionId) => {
    set((state) => {
      const filtered = state.recentSections.filter((id) => id !== sectionId);
      const updated = [...filtered, sectionId];
      return {
        recentSections: updated.slice(-MAX_RECENT_SECTIONS),
      };
    });
  },

  removeRecentSection: (sectionId) => {
    set((state) => ({
      recentSections: state.recentSections.filter((id) => id !== sectionId),
    }));
  },

  saveLayout: (panels) => {
    set((state) => {
      const charId = state.activeCharacterId;
      if (!charId || !state.characters[charId]) return state;
      return {
        characters: {
          ...state.characters,
          [charId]: {
            ...state.characters[charId],
            savedLayout: panels,
          },
        },
      };
    });
  },
});
