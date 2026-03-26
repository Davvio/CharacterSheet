import type { Character } from '../types/character';

type SetState = (fn: (state: any) => any) => void;
type GetState = () => any;

export function updateActiveCharacter(
  set: SetState,
  get: GetState,
  updater: (character: Character) => Partial<Character>,
): void {
  const id = get().activeCharacterId;
  if (!id) return;
  set((state: any) => ({
    characters: {
      ...state.characters,
      [id]: { ...state.characters[id], ...updater(state.characters[id]) },
    },
  }));
}
