import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';

describe('Character Management', () => {
  beforeEach(() => {
    useAppStore.setState({
      characters: {},
      activeCharacterId: null,
      openPanels: [],
      expandedCards: [],
      recentSections: [],
    });
  });

  it('creates a new character and sets it as active', () => {
    const id = useAppStore.getState().createCharacter();
    const state = useAppStore.getState();
    expect(state.characters[id]).toBeDefined();
    expect(state.characters[id].identity.name).toBe('New Character');
    expect(state.activeCharacterId).toBe(id);
  });

  it('creates multiple characters', () => {
    const id1 = useAppStore.getState().createCharacter();
    const id2 = useAppStore.getState().createCharacter();
    const state = useAppStore.getState();
    expect(Object.keys(state.characters)).toHaveLength(2);
    expect(state.activeCharacterId).toBe(id2);
    expect(id1).not.toBe(id2);
  });

  it('deletes a character', () => {
    const id = useAppStore.getState().createCharacter();
    useAppStore.getState().deleteCharacter(id);
    const state = useAppStore.getState();
    expect(state.characters[id]).toBeUndefined();
    expect(state.activeCharacterId).toBeNull();
  });

  it('switches active character to another after deleting current', () => {
    const id1 = useAppStore.getState().createCharacter();
    useAppStore.getState().createCharacter();
    useAppStore.getState().setActiveCharacter(id1);
    useAppStore.getState().deleteCharacter(id1);
    const state = useAppStore.getState();
    expect(state.activeCharacterId).not.toBe(id1);
    expect(state.activeCharacterId).not.toBeNull();
  });

  it('duplicates a character with a new id and name suffix', () => {
    const id = useAppStore.getState().createCharacter();
    const dupId = useAppStore.getState().duplicateCharacter(id);
    const state = useAppStore.getState();
    expect(state.characters[dupId].identity.name).toBe('New Character (Copy)');
    expect(state.characters[dupId].id).toBe(dupId);
    expect(state.activeCharacterId).toBe(dupId);
  });

  it('sets active character', () => {
    const id1 = useAppStore.getState().createCharacter();
    const id2 = useAppStore.getState().createCharacter();
    useAppStore.getState().setActiveCharacter(id1);
    expect(useAppStore.getState().activeCharacterId).toBe(id1);
  });
});
