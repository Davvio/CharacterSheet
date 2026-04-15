export type AbilityName = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export interface Override {
  isOverridden: boolean;
  overrideValue: number;
}

export interface PersonalityTraits {
  traits: string;
  ideal: string;
  bond: string;
  flaw: string;
}

export interface BackstorySection {
  id: string;
  title: string;
  content: string;
}

export interface CharacterIdentity {
  name: string;
  level: number;
  species: string;
  class: string;
  subclass: string;
  background: string;
  origin: string;
  alignment: string;
  appearance: string;
  image: string | null;
  personality?: PersonalityTraits;
  backstory?: BackstorySection[];
}

export type AbilityScores = Record<AbilityName, number>;

export type AbilityOverrides = Record<AbilityName, Override>;

export interface HitDice {
  total: number;
  used: number;
  dieType: string;
}

export interface DeathSaves {
  successes: number;
  failures: number;
}

export interface CombatState {
  maxHp: number;
  maxHpOverride: Override;
  currentHp: number;
  tempHp: number;
  speed: number;
  speedOverride: Override;
  acOverride: Override;
  initiativeOverride: Override;
  deathSaves: DeathSaves;
  hitDice: HitDice;
  conditions: string[];
}

export interface Skill {
  name: string;
  ability: AbilityName;
  isProficient: boolean;
  isExpertise: boolean;
  overrideBonus: Override;
}

export interface SavingThrow {
  ability: AbilityName;
  isProficient: boolean;
  overrideBonus: Override;
}

export interface SpellSlot {
  level: number;
  max: number;
  used: number;
}

export interface Spell {
  id: string;
  name: string;
  level: number;
  school: string;
  castingTime: string;
  range: string;
  duration: string;
  description: string;
  source: string;
}

export interface SpellsState {
  spellSlots: SpellSlot[];
  knownSpells: Spell[];
  preparedSpellIds: string[];
  cantrips: Spell[];
  spellcastingAbility: AbilityName;
}

export type ItemType = 'weapon' | 'armor' | 'shield' | 'gear' | 'consumable' | 'other';

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  weight: number;
  equipped: boolean;
  description: string;
  type: ItemType;
  armorAC?: number;
}

export type FeatureSource = 'class' | 'species' | 'feat' | 'background' | 'other';
export type RechargeOn = 'short' | 'long' | 'dawn' | null;

export interface Feature {
  id: string;
  name: string;
  source: FeatureSource;
  description: string;
  usesMax: number | null;
  usesRemaining: number | null;
  rechargeOn: RechargeOn;
}

export interface Note {
  id: string;
  title: string;
  content: string;
}

export interface SavedPanel {
  sectionId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Currency {
  gp: number;
  sp: number;
  cp: number;
}

export interface Character {
  id: string;
  identity: CharacterIdentity;
  abilityScores: AbilityScores;
  abilityOverrides: AbilityOverrides;
  proficiencyBonusOverride: Override;
  combat: CombatState;
  skills: Skill[];
  savingThrows: SavingThrow[];
  spells: SpellsState;
  inventory: InventoryItem[];
  currency?: Currency;
  features: Feature[];
  notes: Note[];
  savedLayout?: SavedPanel[];
}

export interface CharacterFile {
  version: string;
  exportedAt: string;
  character: Character;
}

export interface PanelState {
  sectionId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
