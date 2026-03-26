import type { StateCreator } from 'zustand';
import type { Note } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';
import { generateId } from '../../utils/defaults';

export interface NotesActions {
  addNote: () => string;
  removeNote: (noteId: string) => void;
  updateNote: (noteId: string, updates: Partial<Omit<Note, 'id'>>) => void;
}

export const createNotesSlice: StateCreator<AppState, [], [], NotesActions> = (set, get) => ({
  addNote: () => {
    const id = generateId();
    updateActiveCharacter(set, get, (char) => ({
      notes: [...char.notes, { id, title: 'New Note', content: '' }],
    }));
    return id;
  },

  removeNote: (noteId) => {
    updateActiveCharacter(set, get, (char) => ({
      notes: char.notes.filter((n) => n.id !== noteId),
    }));
  },

  updateNote: (noteId, updates) => {
    updateActiveCharacter(set, get, (char) => ({
      notes: char.notes.map((n) =>
        n.id === noteId ? { ...n, ...updates } : n,
      ),
    }));
  },
});
