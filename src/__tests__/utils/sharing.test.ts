import { describe, it, expect } from 'vitest';
import { compressCharacter, decompressCharacter, canFitInUrl } from '../../utils/sharing';
import { createDefaultCharacter } from '../../utils/defaults';

describe('Sharing', () => {
  it('compresses and decompresses a character round-trip', () => {
    const char = createDefaultCharacter();
    const compressed = compressCharacter(char);
    const result = decompressCharacter(compressed);
    expect(result).not.toBeNull();
    expect(result!.id).toBe(char.id);
    expect(result!.identity.name).toBe(char.identity.name);
  });

  it('returns null for invalid compressed data', () => {
    expect(decompressCharacter('garbage-data')).toBeNull();
  });

  it('canFitInUrl returns true for small characters', () => {
    const char = createDefaultCharacter();
    const compressed = compressCharacter(char);
    expect(canFitInUrl(compressed)).toBe(true);
  });
});
