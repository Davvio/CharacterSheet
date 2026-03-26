import type { StateCreator } from 'zustand';
import type { Feature } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface FeaturesActions {
  addFeature: (feature: Feature) => void;
  removeFeature: (featureId: string) => void;
  updateFeature: (featureId: string, updates: Partial<Feature>) => void;
  useFeature: (featureId: string) => void;
  resetFeatureUses: (featureId: string) => void;
}

export const createFeaturesSlice: StateCreator<AppState, [], [], FeaturesActions> = (set, get) => ({
  addFeature: (feature) => {
    updateActiveCharacter(set, get, (char) => ({
      features: [...char.features, feature],
    }));
  },

  removeFeature: (featureId) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.filter((f) => f.id !== featureId),
    }));
  },

  updateFeature: (featureId, updates) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.map((f) =>
        f.id === featureId ? { ...f, ...updates } : f,
      ),
    }));
  },

  useFeature: (featureId) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.map((f) => {
        if (f.id !== featureId || f.usesRemaining === null || f.usesRemaining <= 0) return f;
        return { ...f, usesRemaining: f.usesRemaining - 1 };
      }),
    }));
  },

  resetFeatureUses: (featureId) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.map((f) =>
        f.id === featureId ? { ...f, usesRemaining: f.usesMax } : f,
      ),
    }));
  },
});
