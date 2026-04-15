import type {
  Character,
  AbilityScores,
  Override,
  CombatState,
  Skill,
  SavingThrow,
  SpellsState,
  AbilityName,
} from '../types/character';

const noOverride: Override = { isOverridden: false, overrideValue: 0 };

const DEFAULT_ABILITY_SCORES: AbilityScores = {
  str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10,
};

const SKILL_DEFINITIONS: { name: string; ability: AbilityName }[] = [
  { name: 'Acrobatics', ability: 'dex' },
  { name: 'Animal Handling', ability: 'wis' },
  { name: 'Arcana', ability: 'int' },
  { name: 'Athletics', ability: 'str' },
  { name: 'Deception', ability: 'cha' },
  { name: 'History', ability: 'int' },
  { name: 'Insight', ability: 'wis' },
  { name: 'Intimidation', ability: 'cha' },
  { name: 'Investigation', ability: 'int' },
  { name: 'Medicine', ability: 'wis' },
  { name: 'Nature', ability: 'int' },
  { name: 'Perception', ability: 'wis' },
  { name: 'Performance', ability: 'cha' },
  { name: 'Persuasion', ability: 'cha' },
  { name: 'Religion', ability: 'int' },
  { name: 'Sleight of Hand', ability: 'dex' },
  { name: 'Stealth', ability: 'dex' },
  { name: 'Survival', ability: 'wis' },
];

const ABILITY_NAMES: AbilityName[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

function createDefaultSkills(): Skill[] {
  return SKILL_DEFINITIONS.map(({ name, ability }) => ({
    name,
    ability,
    isProficient: false,
    isExpertise: false,
    overrideBonus: { ...noOverride },
  }));
}

function createDefaultSavingThrows(): SavingThrow[] {
  return ABILITY_NAMES.map((ability) => ({
    ability,
    isProficient: false,
    overrideBonus: { ...noOverride },
  }));
}

function createDefaultCombat(): CombatState {
  return {
    maxHp: 10,
    maxHpOverride: { ...noOverride },
    currentHp: 10,
    tempHp: 0,
    speed: 30,
    speedOverride: { ...noOverride },
    acOverride: { ...noOverride },
    initiativeOverride: { ...noOverride },
    deathSaves: { successes: 0, failures: 0 },
    hitDice: { total: 1, used: 0, dieType: 'd10' },
    conditions: [],
  };
}

function createDefaultSpells(): SpellsState {
  return {
    spellSlots: [],
    knownSpells: [],
    preparedSpellIds: [],
    cantrips: [],
    spellcastingAbility: 'int',
  };
}

let nextId = 0;

export function generateId(): string {
  return `${Date.now()}-${nextId++}`;
}

export function createDefaultCharacter(): Character {
  return {
    id: generateId(),
    identity: {
      name: 'New Character',
      level: 1,
      species: '',
      class: '',
      subclass: '',
      background: '',
      origin: '',
      alignment: '',
      appearance: '',
      image: null,
    },
    abilityScores: { ...DEFAULT_ABILITY_SCORES },
    abilityOverrides: {
      str: { ...noOverride }, dex: { ...noOverride }, con: { ...noOverride },
      int: { ...noOverride }, wis: { ...noOverride }, cha: { ...noOverride },
    },
    proficiencyBonusOverride: { ...noOverride },
    combat: createDefaultCombat(),
    skills: createDefaultSkills(),
    savingThrows: createDefaultSavingThrows(),
    spells: createDefaultSpells(),
    inventory: [],
    features: [],
    notes: [],
  };
}
