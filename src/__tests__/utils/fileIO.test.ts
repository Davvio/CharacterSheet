import { describe, it, expect } from 'vitest';
import { serializeCharacter, deserializeCharacterFile, validateCharacterFile } from '../../utils/fileIO';
import { createDefaultCharacter } from '../../utils/defaults';
import type { CharacterFile } from '../../types/character';

describe('File I/O', () => {
  describe('serializeCharacter', () => {
    it('wraps character in file format with version and timestamp', () => {
      const char = createDefaultCharacter();
      const json = serializeCharacter(char);
      const parsed: CharacterFile = JSON.parse(json);
      expect(parsed.version).toBe('1.0');
      expect(parsed.exportedAt).toBeDefined();
      expect(parsed.character.id).toBe(char.id);
    });
  });

  describe('validateCharacterFile', () => {
    it('accepts valid file', () => {
      const file: CharacterFile = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        character: createDefaultCharacter(),
      };
      expect(validateCharacterFile(file)).toEqual({ valid: true, character: file.character });
    });

    it('rejects file without version', () => {
      const result = validateCharacterFile({ exportedAt: '', character: {} } as any);
      expect(result.valid).toBe(false);
    });

    it('rejects file without character', () => {
      const result = validateCharacterFile({ version: '1.0', exportedAt: '' } as any);
      expect(result.valid).toBe(false);
    });

    it('rejects file with unsupported version', () => {
      const file = { version: '99.0', exportedAt: '', character: createDefaultCharacter() };
      const result = validateCharacterFile(file);
      expect(result.valid).toBe(false);
      if (!result.valid) expect(result.error).toContain('version');
    });
  });

  describe('deserializeCharacterFile', () => {
    it('parses valid JSON', () => {
      const char = createDefaultCharacter();
      const json = serializeCharacter(char);
      const result = deserializeCharacterFile(json);
      expect(result.valid).toBe(true);
      if (result.valid) expect(result.character.id).toBe(char.id);
    });

    it('rejects invalid JSON', () => {
      const result = deserializeCharacterFile('not json');
      expect(result.valid).toBe(false);
    });
  });
});
