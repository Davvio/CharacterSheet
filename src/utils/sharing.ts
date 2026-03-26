import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { Character } from '../types/character';

const MAX_URL_LENGTH = 2000;
const BASE_URL_LENGTH = 50;

export function compressCharacter(character: Character): string {
  const json = JSON.stringify(character);
  return compressToEncodedURIComponent(json);
}

export function decompressCharacter(compressed: string): Character | null {
  try {
    const json = decompressFromEncodedURIComponent(compressed);
    if (!json) return null;
    return JSON.parse(json) as Character;
  } catch {
    return null;
  }
}

export function canFitInUrl(compressed: string): boolean {
  return BASE_URL_LENGTH + compressed.length <= MAX_URL_LENGTH;
}

export function buildShareUrl(origin: string, compressed: string): string {
  return `${origin}/import?data=${compressed}`;
}
