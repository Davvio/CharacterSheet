import type { Character, CharacterFile } from '../types/character';

const SUPPORTED_VERSIONS = ['1.0'];

export function serializeCharacter(character: Character): string {
  const file: CharacterFile = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    character,
  };
  return JSON.stringify(file, null, 2);
}

interface ValidationSuccess {
  valid: true;
  character: Character;
}

interface ValidationFailure {
  valid: false;
  error: string;
}

type ValidationResult = ValidationSuccess | ValidationFailure;

export function validateCharacterFile(data: unknown): ValidationResult {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid file format' };
  }

  const file = data as Record<string, unknown>;

  if (!file.version || typeof file.version !== 'string') {
    return { valid: false, error: 'Missing version field' };
  }

  if (!SUPPORTED_VERSIONS.includes(file.version)) {
    return { valid: false, error: `Unsupported version: ${file.version}. Supported: ${SUPPORTED_VERSIONS.join(', ')}` };
  }

  if (!file.character || typeof file.character !== 'object') {
    return { valid: false, error: 'Missing character data' };
  }

  return { valid: true, character: file.character as Character };
}

export function deserializeCharacterFile(json: string): ValidationResult {
  try {
    const data = JSON.parse(json);
    return validateCharacterFile(data);
  } catch {
    return { valid: false, error: 'Invalid JSON' };
  }
}

export function downloadCharacterFile(character: Character): void {
  const json = serializeCharacter(character);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${character.identity.name.replace(/[^a-zA-Z0-9]/g, '_')}.dnd.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function readCharacterFile(file: File): Promise<ValidationResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(deserializeCharacterFile(reader.result as string));
    };
    reader.onerror = () => {
      resolve({ valid: false, error: 'Failed to read file' });
    };
    reader.readAsText(file);
  });
}
