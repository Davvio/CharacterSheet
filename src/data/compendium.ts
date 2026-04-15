// Lazy-loaded D&D 5e compendium data
// Files are in public/compendium/*.json, fetched on demand and cached in memory.

// --- Shared types ---

export interface CompendiumEntry {
  name: string;
  description: string;
  properties?: Record<string, string | number | undefined>;
}

// --- Spells (dnd-data 2024) ---

export interface CompendiumSpell extends CompendiumEntry {
  properties: {
    Category: 'Spells';
    Level: number;
    School: string;
    Components: string;
    'Casting Time': string;
    'data-RangeAoe': string;
    Save?: string;
    'Damage Type'?: string;
    [key: string]: string | number | undefined;
  };
}

// --- Equipment (5e-database 2024) ---

export interface CompendiumEquipment extends CompendiumEntry {
  properties: {
    Category: 'Items';
    'Item Type': string;
    'Item Rarity': string;
    Properties?: string;
    Cost?: string;
    Weight?: string;
    [key: string]: string | number | undefined;
  };
}

// --- Feats (5e-database 2024) ---

export interface CompendiumFeat {
  name: string;
  description: string;
  type: 'origin' | 'general' | 'fighting-style' | 'epic-boon';
  prerequisites: string;
  repeatable: boolean | string;
}

// --- Species (5e-database 2024) ---

export interface CompendiumSpecies {
  name: string;
  description: string;
  type: string;
  size: string;
  speed: number;
  traits: string[];
  subspecies: string[];
}

export interface CompendiumSubspecies {
  name: string;
  description: string;
  parentSpecies: string;
  traits: string[];
}

export interface SpeciesData {
  species: CompendiumSpecies[];
  subspecies: CompendiumSubspecies[];
}

// --- Classes (5e-database 2014) ---

export interface CompendiumClass {
  name: string;
  index: string;
  hitDie: number;
  savingThrows: string[];
  proficiencies: string[];
  skillChoices: { choose: number; from: string[] };
  subclasses: { name: string; index: string }[];
}

export interface CompendiumSubclass {
  name: string;
  index: string;
  className: string;
  subclassFlavor: string;
  description: string;
}

export interface CompendiumFeature {
  name: string;
  index: string;
  className: string;
  subclassName: string | null;
  level: number;
  description: string;
}

export interface CompendiumLevel {
  className: string;
  level: number;
  profBonus: number;
  features: string[];
  classSpecific: Record<string, number>;
}

export interface CompendiumTrait {
  name: string;
  index: string;
  description: string;
  speciesRestrictions: string[];
}

// --- Backgrounds (dnd-data 2024) ---
// Uses the generic CompendiumEntry format

// --- Class-specific options ---

export interface CompendiumInvocation {
  name: string;
  description: string;
  prerequisites: string;
  className: string;
}

export interface CompendiumManeuver {
  name: string;
  description: string;
  className: string;
  subclassName: string;
}

export interface CompendiumMetamagic {
  name: string;
  description: string;
  className: string;
}

export interface WildMagicSurge {
  roll: string;
  effect: string;
}

export interface Trinket {
  roll: number;
  item: string;
}

export interface MulticlassInfo {
  prerequisites: string;
  proficiencies_gained: string;
}

// --- Cache + loaders ---

const cache: Record<string, unknown> = {};

async function load<T>(file: string): Promise<T> {
  if (cache[file]) return cache[file] as T;
  const response = await fetch(`${import.meta.env.BASE_URL}compendium/${file}`);
  const data: T = await response.json();
  cache[file] = data;
  return data;
}

export const loadSpells = () => load<CompendiumSpell[]>('spells.json');
export const loadEquipment = () => load<CompendiumEquipment[]>('equipment-5e.json');
export const loadFeats = () => load<CompendiumFeat[]>('feats.json');
export const loadSpeciesData = () => load<SpeciesData>('species.json');
export const loadBackgrounds = () => load<CompendiumEntry[]>('backgrounds.json');
export const loadClasses = () => load<CompendiumClass[]>('classes-5e.json');
export const loadSubclasses = () => load<CompendiumSubclass[]>('subclasses.json');
export const loadFeatures = () => load<CompendiumFeature[]>('features.json');
export const loadLevels = () => load<CompendiumLevel[]>('levels.json');
export const loadTraits = () => load<CompendiumTrait[]>('traits.json');
export const loadClassSpellLists = () => load<Record<string, string[]>>('class-spell-lists.json');
export const loadInvocations = () => load<CompendiumInvocation[]>('invocations.json');
export const loadManeuvers = () => load<CompendiumManeuver[]>('maneuvers.json');
export const loadMetamagic = () => load<CompendiumMetamagic[]>('metamagic.json');
export const loadWildMagicSurge = () => load<WildMagicSurge[]>('wild-magic-surge.json');
export const loadTrinkets = () => load<Trinket[]>('trinkets.json');
export const loadMulticlassing = () => load<Record<string, MulticlassInfo>>('multiclassing.json');
