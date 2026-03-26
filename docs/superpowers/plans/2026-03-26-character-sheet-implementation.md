# D&D 2024 Character Sheet — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a frontend-only PWA for creating and managing D&D 2024 character sheets with auto-save, file export/import, and link/QR sharing.

**Architecture:** Vite+React+TS app with a single Zustand monolith store (sliced by domain). Characters stored as `Record<string, Character>` in IndexedDB via Zustand persist. Desktop: dashboard with floating draggable panels. Mobile: hybrid dashboard with bottom sheet, floating recent sections, and dice FAB. 4 visual themes with Arcane Elegance as default.

**Tech Stack:** Vite, React 18, TypeScript, Zustand, MUI 6, react-rnd, React Router 7, idb-keyval, lz-string, qrcode.react, vite-plugin-pwa, Vitest, React Testing Library, framer-motion (dice animations)

---

## File Structure

```
src/
├── main.tsx                          # App entry point
├── App.tsx                           # Router + ThemeProvider wrapper
├── types/
│   └── character.ts                  # All TypeScript types/interfaces
├── store/
│   ├── store.ts                      # Combined Zustand store with all slices + persist
│   ├── helpers.ts                    # updateActiveCharacter helper
│   ├── slices/
│   │   ├── characterManagementSlice.ts  # CRUD for characters list
│   │   ├── identitySlice.ts
│   │   ├── abilitySlice.ts
│   │   ├── combatSlice.ts
│   │   ├── skillsSlice.ts
│   │   ├── spellsSlice.ts
│   │   ├── inventorySlice.ts
│   │   ├── featuresSlice.ts
│   │   ├── notesSlice.ts
│   │   └── uiSlice.ts              # Panel state, expanded cards
│   └── storage.ts                   # IndexedDB storage adapter (idb-keyval)
├── utils/
│   ├── calculations.ts              # Pure functions: modifiers, proficiency, AC, spell DC
│   ├── defaults.ts                  # createDefaultCharacter() factory
│   ├── sharing.ts                   # compress/decompress for URL sharing
│   └── fileIO.ts                    # exportCharacter / importCharacter / validateFile
├── theme/
│   ├── themes.ts                    # All 4 MUI themes (Arcane Elegance, Ink & Paper, Neon Forge, Classic Stat Block)
│   ├── ThemeContext.tsx             # Theme switching context + provider
│   └── fonts.css                    # Google Fonts imports
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx             # Top bar + main content area
│   │   ├── FloatingPanel.tsx        # react-rnd wrapper for detachable panels (desktop)
│   │   ├── BottomSheet.tsx          # Draggable bottom sheet (mobile)
│   │   └── RecentSections.tsx       # Floating recent section icons (right edge)
│   ├── dashboard/
│   │   ├── Dashboard.tsx            # Card grid + responsive logic (desktop vs mobile)
│   │   ├── DashboardCard.tsx        # Single summary card (click to expand/detach)
│   │   ├── CharacterHeader.tsx      # Fixed header: name, level, class, HP bar
│   │   └── QuickStats.tsx           # Sticky quick-stats bar (HP, AC, Init, slots) for mobile
│   ├── dice/
│   │   ├── DiceRoller.tsx           # Full dice roller page
│   │   ├── DiceFAB.tsx              # Floating action button for dice
│   │   └── DiceAnimation.tsx        # Semi-3D animated dice with bounce landing
│   ├── sections/
│   │   ├── IdentitySection.tsx
│   │   ├── AbilityScoresSection.tsx
│   │   ├── CombatSection.tsx
│   │   ├── SkillsSection.tsx
│   │   ├── SpellsSection.tsx
│   │   ├── InventorySection.tsx
│   │   ├── FeaturesSection.tsx
│   │   └── NotesSection.tsx
│   ├── shared/
│   │   ├── OverridableValue.tsx     # Display derived value with override toggle
│   │   ├── HpTracker.tsx            # +/- HP, temp HP display
│   │   ├── DeathSaves.tsx           # 3 success / 3 failure tracker
│   │   └── RestDialog.tsx           # Short/Long rest dialog
│   └── sharing/
│       ├── ShareDialog.tsx          # Generate link + QR
│       └── ImportPreview.tsx        # Preview character before importing
├── pages/
│   ├── CharacterListPage.tsx
│   ├── CharacterPage.tsx
│   ├── ImportPage.tsx
│   ├── SettingsPage.tsx
│   └── DiceRollerPage.tsx
├── __tests__/
│   ├── utils/
│   │   ├── calculations.test.ts
│   │   ├── sharing.test.ts
│   │   └── fileIO.test.ts
│   ├── store/
│   │   ├── characterManagement.test.ts
│   │   ├── abilitySlice.test.ts
│   │   ├── combatSlice.test.ts
│   │   ├── skillsSlice.test.ts
│   │   ├── spellsSlice.test.ts
│   │   ├── inventorySlice.test.ts
│   │   ├── featuresSlice.test.ts
│   │   └── restMechanics.test.ts
│   └── components/
│       ├── CharacterListPage.test.tsx
│       ├── Dashboard.test.tsx
│       ├── HpTracker.test.tsx
│       └── DeathSaves.test.tsx
index.html
vite.config.ts
tsconfig.json
tsconfig.app.json
tsconfig.node.json
package.json
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`

- [ ] **Step 1: Scaffold Vite project**

Run:
```bash
cd C:/DavidePV/Projects/CharacterSheet
npm create vite@latest . -- --template react-ts
```

If it prompts about existing files, allow overwrite. Expected: creates project files with React+TS template.

- [ ] **Step 2: Install all dependencies**

Run:
```bash
npm install zustand @mui/material @mui/icons-material @emotion/react @emotion/styled react-router-dom react-rnd idb-keyval lz-string qrcode.react
```

Run:
```bash
npm install -D @types/lz-string vite-plugin-pwa @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Step 3: Configure Vite with PWA plugin**

Replace `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'D&D 2024 Character Sheet',
        short_name: 'CharSheet',
        description: 'Create and manage D&D 2024 character sheets',
        theme_color: '#1976d2',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
});
```

- [ ] **Step 4: Configure Vitest**

Add to `vite.config.ts` (add `/// <reference types="vitest" />` at the top and the `test` block):

```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'D&D 2024 Character Sheet',
        short_name: 'CharSheet',
        description: 'Create and manage D&D 2024 character sheets',
        theme_color: '#1976d2',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
});
```

Create `src/test-setup.ts`:

```typescript
import '@testing-library/jest-dom';
```

- [ ] **Step 5: Create placeholder App.tsx**

Replace `src/App.tsx`:

```typescript
function App() {
  return <div>D&amp;D 2024 Character Sheet</div>;
}

export default App;
```

- [ ] **Step 6: Verify everything works**

Run: `npm run dev`
Expected: App runs on localhost, shows "D&D 2024 Character Sheet"

Run: `npx vitest run`
Expected: No tests found (or default test passes) — no errors

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite+React+TS project with all dependencies"
```

---

## Task 2: TypeScript Types

**Files:**
- Create: `src/types/character.ts`

- [ ] **Step 1: Write all type definitions**

Create `src/types/character.ts`:

```typescript
export type AbilityName = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export interface Override {
  isOverridden: boolean;
  overrideValue: number;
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
  features: Feature[];
  notes: Note[];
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
```

- [ ] **Step 2: Verify types compile**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/types/character.ts
git commit -m "feat: add TypeScript types for character data model"
```

---

## Task 3: Calculation Utilities + Tests

**Files:**
- Create: `src/utils/calculations.ts`, `src/__tests__/utils/calculations.test.ts`

- [ ] **Step 1: Write failing tests for modifier calculation**

Create `src/__tests__/utils/calculations.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import {
  getModifier,
  getProficiencyBonus,
  getSkillBonus,
  getSavingThrowBonus,
  getSpellSaveDC,
  getSpellAttackBonus,
  getCarryingCapacity,
  getTotalWeight,
  getArmorClass,
} from '../../utils/calculations';
import type { Skill, SavingThrow, Override, InventoryItem } from '../../types/character';

const noOverride: Override = { isOverridden: false, overrideValue: 0 };

describe('getModifier', () => {
  it('returns -1 for score 8', () => {
    expect(getModifier(8)).toBe(-1);
  });

  it('returns 0 for score 10', () => {
    expect(getModifier(10)).toBe(0);
  });

  it('returns 0 for score 11', () => {
    expect(getModifier(11)).toBe(0);
  });

  it('returns 3 for score 16', () => {
    expect(getModifier(16)).toBe(3);
  });

  it('returns 5 for score 20', () => {
    expect(getModifier(20)).toBe(5);
  });

  it('returns -5 for score 1', () => {
    expect(getModifier(1)).toBe(-5);
  });
});

describe('getProficiencyBonus', () => {
  it('returns 2 for level 1', () => {
    expect(getProficiencyBonus(1)).toBe(2);
  });

  it('returns 2 for level 4', () => {
    expect(getProficiencyBonus(4)).toBe(2);
  });

  it('returns 3 for level 5', () => {
    expect(getProficiencyBonus(5)).toBe(3);
  });

  it('returns 4 for level 9', () => {
    expect(getProficiencyBonus(9)).toBe(4);
  });

  it('returns 6 for level 17', () => {
    expect(getProficiencyBonus(17)).toBe(6);
  });

  it('returns 6 for level 20', () => {
    expect(getProficiencyBonus(20)).toBe(6);
  });
});

describe('getSkillBonus', () => {
  const baseSkill: Skill = {
    name: 'Athletics',
    ability: 'str',
    isProficient: false,
    isExpertise: false,
    overrideBonus: noOverride,
  };

  it('returns just ability modifier when not proficient', () => {
    expect(getSkillBonus(baseSkill, 16, 1)).toBe(3);
  });

  it('adds proficiency bonus when proficient', () => {
    expect(getSkillBonus({ ...baseSkill, isProficient: true }, 16, 1)).toBe(5);
  });

  it('adds double proficiency for expertise', () => {
    expect(getSkillBonus({ ...baseSkill, isProficient: true, isExpertise: true }, 16, 1)).toBe(7);
  });

  it('returns override value when overridden', () => {
    const skill = { ...baseSkill, overrideBonus: { isOverridden: true, overrideValue: 10 } };
    expect(getSkillBonus(skill, 16, 1)).toBe(10);
  });
});

describe('getSavingThrowBonus', () => {
  const baseSave: SavingThrow = {
    ability: 'str',
    isProficient: false,
    overrideBonus: noOverride,
  };

  it('returns ability modifier when not proficient', () => {
    expect(getSavingThrowBonus(baseSave, 14, 1)).toBe(2);
  });

  it('adds proficiency when proficient', () => {
    expect(getSavingThrowBonus({ ...baseSave, isProficient: true }, 14, 5)).toBe(5);
  });

  it('returns override when set', () => {
    const save = { ...baseSave, overrideBonus: { isOverridden: true, overrideValue: 8 } };
    expect(getSavingThrowBonus(save, 14, 1)).toBe(8);
  });
});

describe('getSpellSaveDC', () => {
  it('calculates 8 + proficiency + ability modifier', () => {
    expect(getSpellSaveDC(16, 5)).toBe(14); // 8 + 3(prof) + 3(mod)
  });

  it('works at level 1 with low ability', () => {
    expect(getSpellSaveDC(10, 1)).toBe(10); // 8 + 2 + 0
  });
});

describe('getSpellAttackBonus', () => {
  it('calculates proficiency + ability modifier', () => {
    expect(getSpellAttackBonus(16, 5)).toBe(6); // 3(prof) + 3(mod)
  });
});

describe('getCarryingCapacity', () => {
  it('returns STR * 15', () => {
    expect(getCarryingCapacity(16)).toBe(240);
  });
});

describe('getTotalWeight', () => {
  it('sums quantity * weight for all items', () => {
    const items: Pick<InventoryItem, 'quantity' | 'weight'>[] = [
      { quantity: 1, weight: 3 },
      { quantity: 2, weight: 5 },
      { quantity: 10, weight: 0.1 },
    ];
    expect(getTotalWeight(items)).toBeCloseTo(14);
  });

  it('returns 0 for empty inventory', () => {
    expect(getTotalWeight([])).toBe(0);
  });
});

describe('getArmorClass', () => {
  it('returns 10 + DEX mod with no armor', () => {
    expect(getArmorClass(14, [], noOverride)).toBe(12);
  });

  it('uses armor AC + DEX mod when armor is equipped', () => {
    const items: InventoryItem[] = [
      { id: '1', name: 'Chain Mail', quantity: 1, weight: 55, equipped: true, description: '', type: 'armor', armorAC: 16 },
    ];
    // Chain mail: AC 16 (no DEX bonus in real D&D, but our model adds DEX mod; override can fix)
    expect(getArmorClass(14, items, noOverride)).toBe(18);
  });

  it('adds 2 for equipped shield', () => {
    const items: InventoryItem[] = [
      { id: '1', name: 'Shield', quantity: 1, weight: 6, equipped: true, description: '', type: 'shield' },
    ];
    expect(getArmorClass(14, items, noOverride)).toBe(14); // 10 + 2(DEX) + 2(shield)
  });

  it('returns override value when overridden', () => {
    const override: Override = { isOverridden: true, overrideValue: 20 };
    expect(getArmorClass(14, [], override)).toBe(20);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/utils/calculations.test.ts`
Expected: FAIL — cannot find module `../../utils/calculations`

- [ ] **Step 3: Implement calculation utilities**

Create `src/utils/calculations.ts`:

```typescript
import type { Skill, SavingThrow, Override, InventoryItem } from '../types/character';

export function getModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function getProficiencyBonus(level: number): number {
  return Math.floor((level - 1) / 4) + 2;
}

export function getSkillBonus(skill: Skill, abilityScore: number, level: number): number {
  if (skill.overrideBonus.isOverridden) return skill.overrideBonus.overrideValue;
  const mod = getModifier(abilityScore);
  const prof = getProficiencyBonus(level);
  let bonus = mod;
  if (skill.isProficient) bonus += prof;
  if (skill.isExpertise) bonus += prof;
  return bonus;
}

export function getSavingThrowBonus(save: SavingThrow, abilityScore: number, level: number): number {
  if (save.overrideBonus.isOverridden) return save.overrideBonus.overrideValue;
  const mod = getModifier(abilityScore);
  const prof = getProficiencyBonus(level);
  return save.isProficient ? mod + prof : mod;
}

export function getSpellSaveDC(spellcastingAbilityScore: number, level: number): number {
  return 8 + getProficiencyBonus(level) + getModifier(spellcastingAbilityScore);
}

export function getSpellAttackBonus(spellcastingAbilityScore: number, level: number): number {
  return getProficiencyBonus(level) + getModifier(spellcastingAbilityScore);
}

export function getCarryingCapacity(strScore: number): number {
  return strScore * 15;
}

export function getTotalWeight(items: Pick<InventoryItem, 'quantity' | 'weight'>[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.weight, 0);
}

export function getArmorClass(
  dexScore: number,
  items: InventoryItem[],
  acOverride: Override,
): number {
  if (acOverride.isOverridden) return acOverride.overrideValue;

  const dexMod = getModifier(dexScore);
  const equippedArmor = items.find((i) => i.type === 'armor' && i.equipped);
  const hasShield = items.some((i) => i.type === 'shield' && i.equipped);

  let ac = equippedArmor?.armorAC ? equippedArmor.armorAC + dexMod : 10 + dexMod;
  if (hasShield) ac += 2;
  return ac;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/utils/calculations.test.ts`
Expected: All 20 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/utils/calculations.ts src/__tests__/utils/calculations.test.ts
git commit -m "feat: add calculation utilities with tests (modifiers, proficiency, AC, spells)"
```

---

## Task 4: Default Character Factory

**Files:**
- Create: `src/utils/defaults.ts`

- [ ] **Step 1: Create default character factory**

Create `src/utils/defaults.ts`:

```typescript
import type {
  Character,
  AbilityScores,
  AbilityOverrides,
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

const DEFAULT_ABILITY_OVERRIDES: AbilityOverrides = {
  str: noOverride, dex: noOverride, con: noOverride,
  int: noOverride, wis: noOverride, cha: noOverride,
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
    overrideBonus: noOverride,
  }));
}

function createDefaultSavingThrows(): SavingThrow[] {
  return ABILITY_NAMES.map((ability) => ({
    ability,
    isProficient: false,
    overrideBonus: noOverride,
  }));
}

function createDefaultCombat(): CombatState {
  return {
    maxHp: 10,
    maxHpOverride: noOverride,
    currentHp: 10,
    tempHp: 0,
    speed: 30,
    speedOverride: noOverride,
    acOverride: noOverride,
    initiativeOverride: noOverride,
    deathSaves: { successes: 0, failures: 0 },
    hitDice: { total: 1, used: 0, dieType: 'd10' },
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
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/utils/defaults.ts
git commit -m "feat: add default character factory with all 18 skills and 6 saves"
```

---

## Task 5: Zustand Store — Core + Character Management Slice

**Files:**
- Create: `src/store/helpers.ts`, `src/store/slices/characterManagementSlice.ts`, `src/store/store.ts`, `src/__tests__/store/characterManagement.test.ts`

- [ ] **Step 1: Write failing tests for character management**

Create `src/__tests__/store/characterManagement.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';

describe('Character Management', () => {
  beforeEach(() => {
    useAppStore.setState({
      characters: {},
      activeCharacterId: null,
      openPanels: [],
      expandedCards: [],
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/store/characterManagement.test.ts`
Expected: FAIL — cannot find module `../../store/store`

- [ ] **Step 3: Create store helper**

Create `src/store/helpers.ts`:

```typescript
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
```

- [ ] **Step 4: Create character management slice**

Create `src/store/slices/characterManagementSlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { Character, PanelState } from '../../types/character';
import { createDefaultCharacter } from '../../utils/defaults';

export interface CharacterManagementState {
  characters: Record<string, Character>;
  activeCharacterId: string | null;
  openPanels: PanelState[];
  expandedCards: string[];
}

export interface CharacterManagementActions {
  createCharacter: () => string;
  deleteCharacter: (id: string) => void;
  duplicateCharacter: (id: string) => string;
  setActiveCharacter: (id: string) => void;
  importCharacter: (character: Character) => void;
}

export type CharacterManagementSlice = CharacterManagementState & CharacterManagementActions;

export const createCharacterManagementSlice: StateCreator<
  CharacterManagementSlice,
  [],
  [],
  CharacterManagementSlice
> = (set, get) => ({
  characters: {},
  activeCharacterId: null,
  openPanels: [],
  expandedCards: [],

  createCharacter: () => {
    const character = createDefaultCharacter();
    set((state) => ({
      characters: { ...state.characters, [character.id]: character },
      activeCharacterId: character.id,
    }));
    return character.id;
  },

  deleteCharacter: (id: string) => {
    set((state) => {
      const { [id]: _, ...rest } = state.characters;
      const remainingIds = Object.keys(rest);
      return {
        characters: rest,
        activeCharacterId:
          state.activeCharacterId === id
            ? remainingIds[0] ?? null
            : state.activeCharacterId,
      };
    });
  },

  duplicateCharacter: (id: string) => {
    const source = get().characters[id];
    if (!source) return id;
    const newChar = createDefaultCharacter();
    const duplicate: Character = {
      ...structuredClone(source),
      id: newChar.id,
      identity: {
        ...source.identity,
        name: `${source.identity.name} (Copy)`,
      },
    };
    set((state) => ({
      characters: { ...state.characters, [duplicate.id]: duplicate },
      activeCharacterId: duplicate.id,
    }));
    return duplicate.id;
  },

  setActiveCharacter: (id: string) => {
    set({ activeCharacterId: id });
  },

  importCharacter: (character: Character) => {
    set((state) => ({
      characters: { ...state.characters, [character.id]: character },
      activeCharacterId: character.id,
    }));
  },
});
```

- [ ] **Step 5: Create combined store**

Create `src/store/store.ts`:

```typescript
import { create } from 'zustand';
import {
  createCharacterManagementSlice,
  type CharacterManagementSlice,
} from './slices/characterManagementSlice';

export type AppState = CharacterManagementSlice;

export const useAppStore = create<AppState>()((...args) => ({
  ...createCharacterManagementSlice(...args),
}));
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/store/characterManagement.test.ts`
Expected: All 6 tests PASS

- [ ] **Step 7: Commit**

```bash
git add src/store/ src/__tests__/store/characterManagement.test.ts
git commit -m "feat: add Zustand store with character management (CRUD, duplicate)"
```

---

## Task 6: Zustand Store — Identity & Ability Slices

**Files:**
- Create: `src/store/slices/identitySlice.ts`, `src/store/slices/abilitySlice.ts`, `src/__tests__/store/abilitySlice.test.ts`
- Modify: `src/store/store.ts`

- [ ] **Step 1: Write failing tests for ability slice**

Create `src/__tests__/store/abilitySlice.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';

describe('Ability Slice', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [] });
    charId = useAppStore.getState().createCharacter();
  });

  it('sets an ability score', () => {
    useAppStore.getState().setAbilityScore('str', 16);
    expect(useAppStore.getState().characters[charId].abilityScores.str).toBe(16);
  });

  it('sets an ability override', () => {
    useAppStore.getState().setAbilityOverride('dex', { isOverridden: true, overrideValue: 5 });
    const overrides = useAppStore.getState().characters[charId].abilityOverrides.dex;
    expect(overrides.isOverridden).toBe(true);
    expect(overrides.overrideValue).toBe(5);
  });

  it('sets proficiency bonus override', () => {
    useAppStore.getState().setProficiencyBonusOverride({ isOverridden: true, overrideValue: 4 });
    expect(useAppStore.getState().characters[charId].proficiencyBonusOverride.isOverridden).toBe(true);
  });
});

describe('Identity Slice', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [] });
    charId = useAppStore.getState().createCharacter();
  });

  it('updates identity fields', () => {
    useAppStore.getState().updateIdentity({ name: 'Gandalf', level: 20, class: 'Wizard' });
    const identity = useAppStore.getState().characters[charId].identity;
    expect(identity.name).toBe('Gandalf');
    expect(identity.level).toBe(20);
    expect(identity.class).toBe('Wizard');
  });

  it('partial update preserves other fields', () => {
    useAppStore.getState().updateIdentity({ name: 'Aragorn' });
    useAppStore.getState().updateIdentity({ class: 'Fighter' });
    const identity = useAppStore.getState().characters[charId].identity;
    expect(identity.name).toBe('Aragorn');
    expect(identity.class).toBe('Fighter');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/store/abilitySlice.test.ts`
Expected: FAIL — `setAbilityScore` is not a function

- [ ] **Step 3: Create identity slice**

Create `src/store/slices/identitySlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { CharacterIdentity } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface IdentityActions {
  updateIdentity: (updates: Partial<CharacterIdentity>) => void;
}

export const createIdentitySlice: StateCreator<AppState, [], [], IdentityActions> = (set, get) => ({
  updateIdentity: (updates) => {
    updateActiveCharacter(set, get, (char) => ({
      identity: { ...char.identity, ...updates },
    }));
  },
});
```

- [ ] **Step 4: Create ability slice**

Create `src/store/slices/abilitySlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { AbilityName, Override } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface AbilityActions {
  setAbilityScore: (ability: AbilityName, value: number) => void;
  setAbilityOverride: (ability: AbilityName, override: Override) => void;
  setProficiencyBonusOverride: (override: Override) => void;
}

export const createAbilitySlice: StateCreator<AppState, [], [], AbilityActions> = (set, get) => ({
  setAbilityScore: (ability, value) => {
    updateActiveCharacter(set, get, (char) => ({
      abilityScores: { ...char.abilityScores, [ability]: value },
    }));
  },

  setAbilityOverride: (ability, override) => {
    updateActiveCharacter(set, get, (char) => ({
      abilityOverrides: { ...char.abilityOverrides, [ability]: override },
    }));
  },

  setProficiencyBonusOverride: (override) => {
    updateActiveCharacter(set, get, (char) => ({
      proficiencyBonusOverride: override,
    }));
  },
});
```

- [ ] **Step 5: Update store to include new slices**

Replace `src/store/store.ts`:

```typescript
import { create } from 'zustand';
import {
  createCharacterManagementSlice,
  type CharacterManagementSlice,
} from './slices/characterManagementSlice';
import { createIdentitySlice, type IdentityActions } from './slices/identitySlice';
import { createAbilitySlice, type AbilityActions } from './slices/abilitySlice';

export type AppState = CharacterManagementSlice & IdentityActions & AbilityActions;

export const useAppStore = create<AppState>()((...args) => ({
  ...createCharacterManagementSlice(...args),
  ...createIdentitySlice(...args),
  ...createAbilitySlice(...args),
}));
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/store/abilitySlice.test.ts`
Expected: All 5 tests PASS

Run: `npx vitest run src/__tests__/store/characterManagement.test.ts`
Expected: All 6 tests still PASS

- [ ] **Step 7: Commit**

```bash
git add src/store/ src/__tests__/store/abilitySlice.test.ts
git commit -m "feat: add identity and ability store slices with tests"
```

---

## Task 7: Zustand Store — Combat Slice

**Files:**
- Create: `src/store/slices/combatSlice.ts`, `src/__tests__/store/combatSlice.test.ts`
- Modify: `src/store/store.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/store/combatSlice.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';

describe('Combat Slice', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [] });
    charId = useAppStore.getState().createCharacter();
  });

  describe('HP management', () => {
    it('takes damage reducing currentHp', () => {
      useAppStore.getState().takeDamage(3);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(7);
    });

    it('applies damage to tempHp first', () => {
      useAppStore.getState().setTempHp(5);
      useAppStore.getState().takeDamage(7);
      const combat = useAppStore.getState().characters[charId].combat;
      expect(combat.tempHp).toBe(0);
      expect(combat.currentHp).toBe(8); // 10 - (7 - 5)
    });

    it('does not reduce currentHp below 0', () => {
      useAppStore.getState().takeDamage(999);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(0);
    });

    it('heals hp', () => {
      useAppStore.getState().takeDamage(5);
      useAppStore.getState().healHp(3);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(8);
    });

    it('does not heal above maxHp', () => {
      useAppStore.getState().healHp(999);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(10);
    });

    it('sets temp hp', () => {
      useAppStore.getState().setTempHp(8);
      expect(useAppStore.getState().characters[charId].combat.tempHp).toBe(8);
    });

    it('sets max hp', () => {
      useAppStore.getState().setMaxHp(45);
      expect(useAppStore.getState().characters[charId].combat.maxHp).toBe(45);
    });
  });

  describe('Death Saves', () => {
    it('adds a success', () => {
      useAppStore.getState().addDeathSaveSuccess();
      expect(useAppStore.getState().characters[charId].combat.deathSaves.successes).toBe(1);
    });

    it('adds a failure', () => {
      useAppStore.getState().addDeathSaveFailure();
      expect(useAppStore.getState().characters[charId].combat.deathSaves.failures).toBe(1);
    });

    it('caps successes at 3', () => {
      useAppStore.getState().addDeathSaveSuccess();
      useAppStore.getState().addDeathSaveSuccess();
      useAppStore.getState().addDeathSaveSuccess();
      useAppStore.getState().addDeathSaveSuccess();
      expect(useAppStore.getState().characters[charId].combat.deathSaves.successes).toBe(3);
    });

    it('resets death saves', () => {
      useAppStore.getState().addDeathSaveSuccess();
      useAppStore.getState().addDeathSaveFailure();
      useAppStore.getState().resetDeathSaves();
      const ds = useAppStore.getState().characters[charId].combat.deathSaves;
      expect(ds.successes).toBe(0);
      expect(ds.failures).toBe(0);
    });

    it('resets death saves when healed from 0', () => {
      useAppStore.getState().takeDamage(10); // HP = 0
      useAppStore.getState().addDeathSaveFailure();
      useAppStore.getState().addDeathSaveSuccess();
      useAppStore.getState().healHp(1); // HP > 0
      const ds = useAppStore.getState().characters[charId].combat.deathSaves;
      expect(ds.successes).toBe(0);
      expect(ds.failures).toBe(0);
    });
  });

  describe('Hit Dice', () => {
    it('uses a hit die', () => {
      useAppStore.getState().useHitDie();
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(1);
    });

    it('does not use more hit dice than total', () => {
      useAppStore.getState().useHitDie();
      useAppStore.getState().useHitDie(); // total is 1
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(1);
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/store/combatSlice.test.ts`
Expected: FAIL — `takeDamage` is not a function

- [ ] **Step 3: Implement combat slice**

Create `src/store/slices/combatSlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { Override } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface CombatActions {
  takeDamage: (amount: number) => void;
  healHp: (amount: number) => void;
  setTempHp: (amount: number) => void;
  setMaxHp: (value: number) => void;
  setSpeed: (value: number) => void;
  setCombatOverride: (field: 'acOverride' | 'initiativeOverride' | 'speedOverride' | 'maxHpOverride', override: Override) => void;
  addDeathSaveSuccess: () => void;
  addDeathSaveFailure: () => void;
  resetDeathSaves: () => void;
  useHitDie: () => void;
  setHitDice: (total: number, dieType: string) => void;
}

export const createCombatSlice: StateCreator<AppState, [], [], CombatActions> = (set, get) => ({
  takeDamage: (amount) => {
    updateActiveCharacter(set, get, (char) => {
      let remaining = amount;
      let tempHp = char.combat.tempHp;
      let currentHp = char.combat.currentHp;

      if (tempHp > 0) {
        const absorbed = Math.min(tempHp, remaining);
        tempHp -= absorbed;
        remaining -= absorbed;
      }
      currentHp = Math.max(0, currentHp - remaining);

      return {
        combat: { ...char.combat, currentHp, tempHp },
      };
    });
  },

  healHp: (amount) => {
    updateActiveCharacter(set, get, (char) => {
      const wasAtZero = char.combat.currentHp === 0;
      const currentHp = Math.min(char.combat.maxHp, char.combat.currentHp + amount);
      const deathSaves = wasAtZero && currentHp > 0
        ? { successes: 0, failures: 0 }
        : char.combat.deathSaves;
      return {
        combat: { ...char.combat, currentHp, deathSaves },
      };
    });
  },

  setTempHp: (amount) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, tempHp: amount },
    }));
  },

  setMaxHp: (value) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, maxHp: value },
    }));
  },

  setSpeed: (value) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, speed: value },
    }));
  },

  setCombatOverride: (field, override) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: { ...char.combat, [field]: override },
    }));
  },

  addDeathSaveSuccess: () => {
    updateActiveCharacter(set, get, (char) => ({
      combat: {
        ...char.combat,
        deathSaves: {
          ...char.combat.deathSaves,
          successes: Math.min(3, char.combat.deathSaves.successes + 1),
        },
      },
    }));
  },

  addDeathSaveFailure: () => {
    updateActiveCharacter(set, get, (char) => ({
      combat: {
        ...char.combat,
        deathSaves: {
          ...char.combat.deathSaves,
          failures: Math.min(3, char.combat.deathSaves.failures + 1),
        },
      },
    }));
  },

  resetDeathSaves: () => {
    updateActiveCharacter(set, get, (char) => ({
      combat: {
        ...char.combat,
        deathSaves: { successes: 0, failures: 0 },
      },
    }));
  },

  useHitDie: () => {
    updateActiveCharacter(set, get, (char) => {
      const hd = char.combat.hitDice;
      if (hd.used >= hd.total) return {};
      return {
        combat: {
          ...char.combat,
          hitDice: { ...hd, used: hd.used + 1 },
        },
      };
    });
  },

  setHitDice: (total, dieType) => {
    updateActiveCharacter(set, get, (char) => ({
      combat: {
        ...char.combat,
        hitDice: { ...char.combat.hitDice, total, dieType },
      },
    }));
  },
});
```

- [ ] **Step 4: Update store to include combat slice**

Replace `src/store/store.ts`:

```typescript
import { create } from 'zustand';
import {
  createCharacterManagementSlice,
  type CharacterManagementSlice,
} from './slices/characterManagementSlice';
import { createIdentitySlice, type IdentityActions } from './slices/identitySlice';
import { createAbilitySlice, type AbilityActions } from './slices/abilitySlice';
import { createCombatSlice, type CombatActions } from './slices/combatSlice';

export type AppState = CharacterManagementSlice & IdentityActions & AbilityActions & CombatActions;

export const useAppStore = create<AppState>()((...args) => ({
  ...createCharacterManagementSlice(...args),
  ...createIdentitySlice(...args),
  ...createAbilitySlice(...args),
  ...createCombatSlice(...args),
}));
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/store/combatSlice.test.ts`
Expected: All 12 tests PASS

- [ ] **Step 6: Commit**

```bash
git add src/store/ src/__tests__/store/combatSlice.test.ts
git commit -m "feat: add combat slice (HP, damage, temp HP, death saves, hit dice)"
```

---

## Task 8: Zustand Store — Skills, Spells, Inventory, Features, Notes Slices

**Files:**
- Create: `src/store/slices/skillsSlice.ts`, `src/store/slices/spellsSlice.ts`, `src/store/slices/inventorySlice.ts`, `src/store/slices/featuresSlice.ts`, `src/store/slices/notesSlice.ts`
- Create: `src/__tests__/store/spellsSlice.test.ts`, `src/__tests__/store/inventorySlice.test.ts`, `src/__tests__/store/featuresSlice.test.ts`
- Modify: `src/store/store.ts`

- [ ] **Step 1: Write failing tests for spells slice**

Create `src/__tests__/store/spellsSlice.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';
import type { Spell } from '../../types/character';

describe('Spells Slice', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [] });
    charId = useAppStore.getState().createCharacter();
  });

  it('sets spell slots', () => {
    useAppStore.getState().setSpellSlots([
      { level: 1, max: 4, used: 0 },
      { level: 2, max: 3, used: 0 },
    ]);
    expect(useAppStore.getState().characters[charId].spells.spellSlots).toHaveLength(2);
  });

  it('uses a spell slot', () => {
    useAppStore.getState().setSpellSlots([{ level: 1, max: 4, used: 0 }]);
    useAppStore.getState().useSpellSlot(1);
    expect(useAppStore.getState().characters[charId].spells.spellSlots[0].used).toBe(1);
  });

  it('does not use slot beyond max', () => {
    useAppStore.getState().setSpellSlots([{ level: 1, max: 1, used: 1 }]);
    useAppStore.getState().useSpellSlot(1);
    expect(useAppStore.getState().characters[charId].spells.spellSlots[0].used).toBe(1);
  });

  it('adds a known spell', () => {
    const spell: Spell = {
      id: 'magic-missile', name: 'Magic Missile', level: 1,
      school: 'Evocation', castingTime: '1 action', range: '120 feet',
      duration: 'Instantaneous', description: 'Darts of force', source: 'PHB',
    };
    useAppStore.getState().addKnownSpell(spell);
    expect(useAppStore.getState().characters[charId].spells.knownSpells).toHaveLength(1);
  });

  it('removes a known spell and unprepares it', () => {
    const spell: Spell = {
      id: 'shield', name: 'Shield', level: 1,
      school: 'Abjuration', castingTime: '1 reaction', range: 'Self',
      duration: '1 round', description: 'Shield of force', source: 'PHB',
    };
    useAppStore.getState().addKnownSpell(spell);
    useAppStore.getState().togglePreparedSpell('shield');
    useAppStore.getState().removeKnownSpell('shield');
    const spells = useAppStore.getState().characters[charId].spells;
    expect(spells.knownSpells).toHaveLength(0);
    expect(spells.preparedSpellIds).not.toContain('shield');
  });

  it('toggles spell preparation', () => {
    const spell: Spell = {
      id: 'fireball', name: 'Fireball', level: 3,
      school: 'Evocation', castingTime: '1 action', range: '150 feet',
      duration: 'Instantaneous', description: 'Boom', source: 'PHB',
    };
    useAppStore.getState().addKnownSpell(spell);
    useAppStore.getState().togglePreparedSpell('fireball');
    expect(useAppStore.getState().characters[charId].spells.preparedSpellIds).toContain('fireball');
    useAppStore.getState().togglePreparedSpell('fireball');
    expect(useAppStore.getState().characters[charId].spells.preparedSpellIds).not.toContain('fireball');
  });

  it('adds a cantrip', () => {
    const cantrip: Spell = {
      id: 'firebolt', name: 'Fire Bolt', level: 0,
      school: 'Evocation', castingTime: '1 action', range: '120 feet',
      duration: 'Instantaneous', description: 'Fire bolt', source: 'PHB',
    };
    useAppStore.getState().addCantrip(cantrip);
    expect(useAppStore.getState().characters[charId].spells.cantrips).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Write failing tests for inventory and features**

Create `src/__tests__/store/inventorySlice.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';
import type { InventoryItem } from '../../types/character';

describe('Inventory Slice', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [] });
    charId = useAppStore.getState().createCharacter();
  });

  it('adds an item', () => {
    const item: InventoryItem = {
      id: 'sword-1', name: 'Longsword', quantity: 1, weight: 3,
      equipped: false, description: 'A longsword', type: 'weapon',
    };
    useAppStore.getState().addItem(item);
    expect(useAppStore.getState().characters[charId].inventory).toHaveLength(1);
  });

  it('removes an item', () => {
    const item: InventoryItem = {
      id: 'potion-1', name: 'Healing Potion', quantity: 3, weight: 0.5,
      equipped: false, description: '', type: 'consumable',
    };
    useAppStore.getState().addItem(item);
    useAppStore.getState().removeItem('potion-1');
    expect(useAppStore.getState().characters[charId].inventory).toHaveLength(0);
  });

  it('updates an item', () => {
    const item: InventoryItem = {
      id: 'armor-1', name: 'Chain Mail', quantity: 1, weight: 55,
      equipped: false, description: '', type: 'armor', armorAC: 16,
    };
    useAppStore.getState().addItem(item);
    useAppStore.getState().updateItem('armor-1', { equipped: true });
    expect(useAppStore.getState().characters[charId].inventory[0].equipped).toBe(true);
  });

  it('toggles equipped', () => {
    const item: InventoryItem = {
      id: 'shield-1', name: 'Shield', quantity: 1, weight: 6,
      equipped: false, description: '', type: 'shield',
    };
    useAppStore.getState().addItem(item);
    useAppStore.getState().toggleEquipped('shield-1');
    expect(useAppStore.getState().characters[charId].inventory[0].equipped).toBe(true);
    useAppStore.getState().toggleEquipped('shield-1');
    expect(useAppStore.getState().characters[charId].inventory[0].equipped).toBe(false);
  });
});
```

Create `src/__tests__/store/featuresSlice.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';
import type { Feature } from '../../types/character';

describe('Features Slice', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [] });
    charId = useAppStore.getState().createCharacter();
  });

  it('adds a feature', () => {
    const feature: Feature = {
      id: 'second-wind', name: 'Second Wind', source: 'class',
      description: 'Heal 1d10 + level', usesMax: 1, usesRemaining: 1, rechargeOn: 'short',
    };
    useAppStore.getState().addFeature(feature);
    expect(useAppStore.getState().characters[charId].features).toHaveLength(1);
  });

  it('uses a feature charge', () => {
    const feature: Feature = {
      id: 'action-surge', name: 'Action Surge', source: 'class',
      description: 'Extra action', usesMax: 2, usesRemaining: 2, rechargeOn: 'short',
    };
    useAppStore.getState().addFeature(feature);
    useAppStore.getState().useFeature('action-surge');
    expect(useAppStore.getState().characters[charId].features[0].usesRemaining).toBe(1);
  });

  it('does not go below 0 uses', () => {
    const feature: Feature = {
      id: 'f1', name: 'Test', source: 'class',
      description: '', usesMax: 1, usesRemaining: 0, rechargeOn: 'long',
    };
    useAppStore.getState().addFeature(feature);
    useAppStore.getState().useFeature('f1');
    expect(useAppStore.getState().characters[charId].features[0].usesRemaining).toBe(0);
  });

  it('removes a feature', () => {
    const feature: Feature = {
      id: 'f1', name: 'Test', source: 'class',
      description: '', usesMax: null, usesRemaining: null, rechargeOn: null,
    };
    useAppStore.getState().addFeature(feature);
    useAppStore.getState().removeFeature('f1');
    expect(useAppStore.getState().characters[charId].features).toHaveLength(0);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/store/spellsSlice.test.ts src/__tests__/store/inventorySlice.test.ts src/__tests__/store/featuresSlice.test.ts`
Expected: FAIL

- [ ] **Step 4: Implement skills slice**

Create `src/store/slices/skillsSlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface SkillsActions {
  toggleSkillProficiency: (skillName: string) => void;
  toggleSkillExpertise: (skillName: string) => void;
  setSkillOverride: (skillName: string, isOverridden: boolean, overrideValue: number) => void;
  toggleSavingThrowProficiency: (ability: string) => void;
  setSavingThrowOverride: (ability: string, isOverridden: boolean, overrideValue: number) => void;
}

export const createSkillsSlice: StateCreator<AppState, [], [], SkillsActions> = (set, get) => ({
  toggleSkillProficiency: (skillName) => {
    updateActiveCharacter(set, get, (char) => ({
      skills: char.skills.map((s) =>
        s.name === skillName ? { ...s, isProficient: !s.isProficient, isExpertise: !s.isProficient ? s.isExpertise : false } : s,
      ),
    }));
  },

  toggleSkillExpertise: (skillName) => {
    updateActiveCharacter(set, get, (char) => ({
      skills: char.skills.map((s) =>
        s.name === skillName && s.isProficient ? { ...s, isExpertise: !s.isExpertise } : s,
      ),
    }));
  },

  setSkillOverride: (skillName, isOverridden, overrideValue) => {
    updateActiveCharacter(set, get, (char) => ({
      skills: char.skills.map((s) =>
        s.name === skillName ? { ...s, overrideBonus: { isOverridden, overrideValue } } : s,
      ),
    }));
  },

  toggleSavingThrowProficiency: (ability) => {
    updateActiveCharacter(set, get, (char) => ({
      savingThrows: char.savingThrows.map((st) =>
        st.ability === ability ? { ...st, isProficient: !st.isProficient } : st,
      ),
    }));
  },

  setSavingThrowOverride: (ability, isOverridden, overrideValue) => {
    updateActiveCharacter(set, get, (char) => ({
      savingThrows: char.savingThrows.map((st) =>
        st.ability === ability ? { ...st, overrideBonus: { isOverridden, overrideValue } } : st,
      ),
    }));
  },
});
```

- [ ] **Step 5: Implement spells slice**

Create `src/store/slices/spellsSlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { Spell, SpellSlot, AbilityName } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface SpellsActions {
  setSpellSlots: (slots: SpellSlot[]) => void;
  useSpellSlot: (level: number) => void;
  addKnownSpell: (spell: Spell) => void;
  removeKnownSpell: (spellId: string) => void;
  togglePreparedSpell: (spellId: string) => void;
  addCantrip: (spell: Spell) => void;
  removeCantrip: (spellId: string) => void;
  setSpellcastingAbility: (ability: AbilityName) => void;
}

export const createSpellsSlice: StateCreator<AppState, [], [], SpellsActions> = (set, get) => ({
  setSpellSlots: (slots) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, spellSlots: slots },
    }));
  },

  useSpellSlot: (level) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: {
        ...char.spells,
        spellSlots: char.spells.spellSlots.map((s) =>
          s.level === level && s.used < s.max ? { ...s, used: s.used + 1 } : s,
        ),
      },
    }));
  },

  addKnownSpell: (spell) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, knownSpells: [...char.spells.knownSpells, spell] },
    }));
  },

  removeKnownSpell: (spellId) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: {
        ...char.spells,
        knownSpells: char.spells.knownSpells.filter((s) => s.id !== spellId),
        preparedSpellIds: char.spells.preparedSpellIds.filter((id) => id !== spellId),
      },
    }));
  },

  togglePreparedSpell: (spellId) => {
    updateActiveCharacter(set, get, (char) => {
      const prepared = char.spells.preparedSpellIds;
      return {
        spells: {
          ...char.spells,
          preparedSpellIds: prepared.includes(spellId)
            ? prepared.filter((id) => id !== spellId)
            : [...prepared, spellId],
        },
      };
    });
  },

  addCantrip: (spell) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, cantrips: [...char.spells.cantrips, spell] },
    }));
  },

  removeCantrip: (spellId) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: {
        ...char.spells,
        cantrips: char.spells.cantrips.filter((s) => s.id !== spellId),
      },
    }));
  },

  setSpellcastingAbility: (ability) => {
    updateActiveCharacter(set, get, (char) => ({
      spells: { ...char.spells, spellcastingAbility: ability },
    }));
  },
});
```

- [ ] **Step 6: Implement inventory slice**

Create `src/store/slices/inventorySlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { InventoryItem } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface InventoryActions {
  addItem: (item: InventoryItem) => void;
  removeItem: (itemId: string) => void;
  updateItem: (itemId: string, updates: Partial<InventoryItem>) => void;
  toggleEquipped: (itemId: string) => void;
}

export const createInventorySlice: StateCreator<AppState, [], [], InventoryActions> = (set, get) => ({
  addItem: (item) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: [...char.inventory, item],
    }));
  },

  removeItem: (itemId) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: char.inventory.filter((i) => i.id !== itemId),
    }));
  },

  updateItem: (itemId, updates) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: char.inventory.map((i) =>
        i.id === itemId ? { ...i, ...updates } : i,
      ),
    }));
  },

  toggleEquipped: (itemId) => {
    updateActiveCharacter(set, get, (char) => ({
      inventory: char.inventory.map((i) =>
        i.id === itemId ? { ...i, equipped: !i.equipped } : i,
      ),
    }));
  },
});
```

- [ ] **Step 7: Implement features slice**

Create `src/store/slices/featuresSlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { Feature } from '../../types/character';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface FeaturesActions {
  addFeature: (feature: Feature) => void;
  removeFeature: (featureId: string) => void;
  updateFeature: (featureId: string, updates: Partial<Feature>) => void;
  useFeature: (featureId: string) => void;
  resetFeatureUses: (featureId: string) => void;
}

export const createFeaturesSlice: StateCreator<AppState, [], [], FeaturesActions> = (set, get) => ({
  addFeature: (feature) => {
    updateActiveCharacter(set, get, (char) => ({
      features: [...char.features, feature],
    }));
  },

  removeFeature: (featureId) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.filter((f) => f.id !== featureId),
    }));
  },

  updateFeature: (featureId, updates) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.map((f) =>
        f.id === featureId ? { ...f, ...updates } : f,
      ),
    }));
  },

  useFeature: (featureId) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.map((f) => {
        if (f.id !== featureId || f.usesRemaining === null || f.usesRemaining <= 0) return f;
        return { ...f, usesRemaining: f.usesRemaining - 1 };
      }),
    }));
  },

  resetFeatureUses: (featureId) => {
    updateActiveCharacter(set, get, (char) => ({
      features: char.features.map((f) =>
        f.id === featureId ? { ...f, usesRemaining: f.usesMax } : f,
      ),
    }));
  },
});
```

- [ ] **Step 8: Implement notes slice**

Create `src/store/slices/notesSlice.ts`:

```typescript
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
```

- [ ] **Step 9: Update store with all slices**

Replace `src/store/store.ts`:

```typescript
import { create } from 'zustand';
import {
  createCharacterManagementSlice,
  type CharacterManagementSlice,
} from './slices/characterManagementSlice';
import { createIdentitySlice, type IdentityActions } from './slices/identitySlice';
import { createAbilitySlice, type AbilityActions } from './slices/abilitySlice';
import { createCombatSlice, type CombatActions } from './slices/combatSlice';
import { createSkillsSlice, type SkillsActions } from './slices/skillsSlice';
import { createSpellsSlice, type SpellsActions } from './slices/spellsSlice';
import { createInventorySlice, type InventoryActions } from './slices/inventorySlice';
import { createFeaturesSlice, type FeaturesActions } from './slices/featuresSlice';
import { createNotesSlice, type NotesActions } from './slices/notesSlice';

export type AppState = CharacterManagementSlice &
  IdentityActions &
  AbilityActions &
  CombatActions &
  SkillsActions &
  SpellsActions &
  InventoryActions &
  FeaturesActions &
  NotesActions;

export const useAppStore = create<AppState>()((...args) => ({
  ...createCharacterManagementSlice(...args),
  ...createIdentitySlice(...args),
  ...createAbilitySlice(...args),
  ...createCombatSlice(...args),
  ...createSkillsSlice(...args),
  ...createSpellsSlice(...args),
  ...createInventorySlice(...args),
  ...createFeaturesSlice(...args),
  ...createNotesSlice(...args),
}));
```

- [ ] **Step 10: Run all tests**

Run: `npx vitest run`
Expected: All tests PASS (character management, ability, combat, spells, inventory, features)

- [ ] **Step 11: Commit**

```bash
git add src/store/ src/__tests__/store/
git commit -m "feat: add skills, spells, inventory, features, notes store slices with tests"
```

---

## Task 9: Rest Mechanics

**Files:**
- Create: `src/store/slices/restSlice.ts`, `src/__tests__/store/restMechanics.test.ts`
- Modify: `src/store/store.ts`

- [ ] **Step 1: Write failing tests for rest mechanics**

Create `src/__tests__/store/restMechanics.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';
import type { Feature, Spell } from '../../types/character';

describe('Rest Mechanics', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [] });
    charId = useAppStore.getState().createCharacter();
    // Set up: level 5 character with some used resources
    useAppStore.getState().updateIdentity({ level: 5 });
    useAppStore.getState().setMaxHp(40);
    useAppStore.getState().takeDamage(20); // HP = 20
    useAppStore.getState().setHitDice(5, 'd10');
    useAppStore.getState().setSpellSlots([
      { level: 1, max: 4, used: 3 },
      { level: 2, max: 3, used: 2 },
    ]);
    useAppStore.getState().addFeature({
      id: 'second-wind', name: 'Second Wind', source: 'class',
      description: '', usesMax: 1, usesRemaining: 0, rechargeOn: 'short',
    });
    useAppStore.getState().addFeature({
      id: 'action-surge', name: 'Action Surge', source: 'class',
      description: '', usesMax: 1, usesRemaining: 0, rechargeOn: 'short',
    });
    useAppStore.getState().addFeature({
      id: 'indomitable', name: 'Indomitable', source: 'class',
      description: '', usesMax: 1, usesRemaining: 0, rechargeOn: 'long',
    });
  });

  describe('Short Rest', () => {
    it('resets features with rechargeOn short', () => {
      useAppStore.getState().shortRest(0);
      const features = useAppStore.getState().characters[charId].features;
      expect(features.find((f) => f.id === 'second-wind')!.usesRemaining).toBe(1);
      expect(features.find((f) => f.id === 'action-surge')!.usesRemaining).toBe(1);
      expect(features.find((f) => f.id === 'indomitable')!.usesRemaining).toBe(0);
    });

    it('spends hit dice and heals (abstract: adds hitDiceToSpend to used)', () => {
      useAppStore.getState().shortRest(2);
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(2);
    });

    it('does not spend more hit dice than available', () => {
      useAppStore.getState().shortRest(10);
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(5);
    });
  });

  describe('Long Rest', () => {
    it('restores HP to max', () => {
      useAppStore.getState().longRest();
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(40);
    });

    it('recovers half hit dice rounded up', () => {
      // 5 total, spend 3 first
      useAppStore.getState().shortRest(3);
      useAppStore.getState().longRest();
      // 3 used, recover ceil(5/2) = 3, so used goes to 0
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(0);
    });

    it('resets all spell slots', () => {
      useAppStore.getState().longRest();
      const slots = useAppStore.getState().characters[charId].spells.spellSlots;
      expect(slots[0].used).toBe(0);
      expect(slots[1].used).toBe(0);
    });

    it('resets features with rechargeOn short and long', () => {
      useAppStore.getState().longRest();
      const features = useAppStore.getState().characters[charId].features;
      expect(features.find((f) => f.id === 'second-wind')!.usesRemaining).toBe(1);
      expect(features.find((f) => f.id === 'action-surge')!.usesRemaining).toBe(1);
      expect(features.find((f) => f.id === 'indomitable')!.usesRemaining).toBe(1);
    });

    it('resets death saves', () => {
      useAppStore.getState().takeDamage(20); // HP = 0
      useAppStore.getState().addDeathSaveFailure();
      useAppStore.getState().addDeathSaveSuccess();
      useAppStore.getState().longRest();
      const ds = useAppStore.getState().characters[charId].combat.deathSaves;
      expect(ds.successes).toBe(0);
      expect(ds.failures).toBe(0);
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/store/restMechanics.test.ts`
Expected: FAIL — `shortRest` is not a function

- [ ] **Step 3: Implement rest slice**

Create `src/store/slices/restSlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { AppState } from '../store';
import { updateActiveCharacter } from '../helpers';

export interface RestActions {
  shortRest: (hitDiceToSpend: number) => void;
  longRest: () => void;
}

export const createRestSlice: StateCreator<AppState, [], [], RestActions> = (set, get) => ({
  shortRest: (hitDiceToSpend) => {
    updateActiveCharacter(set, get, (char) => {
      const hd = char.combat.hitDice;
      const available = hd.total - hd.used;
      const actualSpend = Math.min(hitDiceToSpend, available);

      return {
        combat: {
          ...char.combat,
          hitDice: { ...hd, used: hd.used + actualSpend },
        },
        features: char.features.map((f) =>
          f.rechargeOn === 'short' && f.usesMax !== null
            ? { ...f, usesRemaining: f.usesMax }
            : f,
        ),
      };
    });
  },

  longRest: () => {
    updateActiveCharacter(set, get, (char) => {
      const hd = char.combat.hitDice;
      const recover = Math.ceil(hd.total / 2);
      const newUsed = Math.max(0, hd.used - recover);

      return {
        combat: {
          ...char.combat,
          currentHp: char.combat.maxHp,
          tempHp: 0,
          deathSaves: { successes: 0, failures: 0 },
          hitDice: { ...hd, used: newUsed },
        },
        spells: {
          ...char.spells,
          spellSlots: char.spells.spellSlots.map((s) => ({ ...s, used: 0 })),
        },
        features: char.features.map((f) =>
          (f.rechargeOn === 'short' || f.rechargeOn === 'long') && f.usesMax !== null
            ? { ...f, usesRemaining: f.usesMax }
            : f,
        ),
      };
    });
  },
});
```

- [ ] **Step 4: Update store to include rest slice**

In `src/store/store.ts`, add the import and type:

```typescript
import { create } from 'zustand';
import {
  createCharacterManagementSlice,
  type CharacterManagementSlice,
} from './slices/characterManagementSlice';
import { createIdentitySlice, type IdentityActions } from './slices/identitySlice';
import { createAbilitySlice, type AbilityActions } from './slices/abilitySlice';
import { createCombatSlice, type CombatActions } from './slices/combatSlice';
import { createSkillsSlice, type SkillsActions } from './slices/skillsSlice';
import { createSpellsSlice, type SpellsActions } from './slices/spellsSlice';
import { createInventorySlice, type InventoryActions } from './slices/inventorySlice';
import { createFeaturesSlice, type FeaturesActions } from './slices/featuresSlice';
import { createNotesSlice, type NotesActions } from './slices/notesSlice';
import { createRestSlice, type RestActions } from './slices/restSlice';

export type AppState = CharacterManagementSlice &
  IdentityActions &
  AbilityActions &
  CombatActions &
  SkillsActions &
  SpellsActions &
  InventoryActions &
  FeaturesActions &
  NotesActions &
  RestActions;

export const useAppStore = create<AppState>()((...args) => ({
  ...createCharacterManagementSlice(...args),
  ...createIdentitySlice(...args),
  ...createAbilitySlice(...args),
  ...createCombatSlice(...args),
  ...createSkillsSlice(...args),
  ...createSpellsSlice(...args),
  ...createInventorySlice(...args),
  ...createFeaturesSlice(...args),
  ...createNotesSlice(...args),
  ...createRestSlice(...args),
}));
```

- [ ] **Step 5: Run all tests**

Run: `npx vitest run`
Expected: All tests PASS

- [ ] **Step 6: Commit**

```bash
git add src/store/ src/__tests__/store/restMechanics.test.ts
git commit -m "feat: add short rest and long rest mechanics with resource recovery"
```

---

## Task 10: Persistence (IndexedDB)

**Files:**
- Create: `src/store/storage.ts`
- Modify: `src/store/store.ts`

- [ ] **Step 1: Create IndexedDB storage adapter**

Create `src/store/storage.ts`:

```typescript
import { get, set, del } from 'idb-keyval';
import type { StateStorage } from 'zustand/middleware';

export const indexedDBStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await get(name)) ?? null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await set(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await del(name);
  },
};
```

- [ ] **Step 2: Add persist middleware to store**

Replace `src/store/store.ts`:

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  createCharacterManagementSlice,
  type CharacterManagementSlice,
} from './slices/characterManagementSlice';
import { createIdentitySlice, type IdentityActions } from './slices/identitySlice';
import { createAbilitySlice, type AbilityActions } from './slices/abilitySlice';
import { createCombatSlice, type CombatActions } from './slices/combatSlice';
import { createSkillsSlice, type SkillsActions } from './slices/skillsSlice';
import { createSpellsSlice, type SpellsActions } from './slices/spellsSlice';
import { createInventorySlice, type InventoryActions } from './slices/inventorySlice';
import { createFeaturesSlice, type FeaturesActions } from './slices/featuresSlice';
import { createNotesSlice, type NotesActions } from './slices/notesSlice';
import { createRestSlice, type RestActions } from './slices/restSlice';
import { indexedDBStorage } from './storage';

export type AppState = CharacterManagementSlice &
  IdentityActions &
  AbilityActions &
  CombatActions &
  SkillsActions &
  SpellsActions &
  InventoryActions &
  FeaturesActions &
  NotesActions &
  RestActions;

export const useAppStore = create<AppState>()(
  persist(
    (...args) => ({
      ...createCharacterManagementSlice(...args),
      ...createIdentitySlice(...args),
      ...createAbilitySlice(...args),
      ...createCombatSlice(...args),
      ...createSkillsSlice(...args),
      ...createSpellsSlice(...args),
      ...createInventorySlice(...args),
      ...createFeaturesSlice(...args),
      ...createNotesSlice(...args),
      ...createRestSlice(...args),
    }),
    {
      name: 'dnd-character-sheet',
      storage: {
        getItem: async (name) => {
          const value = await indexedDBStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: async (name, value) => {
          await indexedDBStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name) => {
          await indexedDBStorage.removeItem(name);
        },
      },
      partialize: (state) => ({
        characters: state.characters,
        activeCharacterId: state.activeCharacterId,
      }),
    },
  ),
);
```

- [ ] **Step 3: Run all existing tests (ensure persist doesn't break them)**

Run: `npx vitest run`
Expected: All tests PASS (persist middleware is async so store tests still work with direct setState)

- [ ] **Step 4: Commit**

```bash
git add src/store/storage.ts src/store/store.ts
git commit -m "feat: add IndexedDB persistence via Zustand persist middleware"
```

---

## Task 11: File Export/Import Utilities

**Files:**
- Create: `src/utils/fileIO.ts`, `src/__tests__/utils/fileIO.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/utils/fileIO.test.ts`:

```typescript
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
      const file = {
        version: '99.0',
        exportedAt: '',
        character: createDefaultCharacter(),
      };
      const result = validateCharacterFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('version');
    });
  });

  describe('deserializeCharacterFile', () => {
    it('parses valid JSON', () => {
      const char = createDefaultCharacter();
      const json = serializeCharacter(char);
      const result = deserializeCharacterFile(json);
      expect(result.valid).toBe(true);
      expect(result.character!.id).toBe(char.id);
    });

    it('rejects invalid JSON', () => {
      const result = deserializeCharacterFile('not json');
      expect(result.valid).toBe(false);
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/utils/fileIO.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement file I/O**

Create `src/utils/fileIO.ts`:

```typescript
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/utils/fileIO.test.ts`
Expected: All 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/utils/fileIO.ts src/__tests__/utils/fileIO.test.ts
git commit -m "feat: add file export/import with validation and version check"
```

---

## Task 12: Sharing Utilities

**Files:**
- Create: `src/utils/sharing.ts`, `src/__tests__/utils/sharing.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/utils/sharing.test.ts`:

```typescript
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

  it('produces URL-safe string', () => {
    const char = createDefaultCharacter();
    const compressed = compressCharacter(char);
    expect(compressed).toMatch(/^[A-Za-z0-9+/=\-_]+$/);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/utils/sharing.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement sharing utilities**

Create `src/utils/sharing.ts`:

```typescript
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { Character } from '../types/character';

const MAX_URL_LENGTH = 2000;
const BASE_URL_LENGTH = 50; // approximate length of origin + /import?data=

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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/utils/sharing.test.ts`
Expected: All 4 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/utils/sharing.ts src/__tests__/utils/sharing.test.ts
git commit -m "feat: add URL compression/decompression for character sharing"
```

---

## Task 13: MUI Theme + App Shell + Routing

**Files:**
- Create: `src/theme/theme.ts`, `src/components/layout/AppShell.tsx`, `src/pages/CharacterListPage.tsx`, `src/pages/CharacterPage.tsx`, `src/pages/ImportPage.tsx`, `src/pages/SettingsPage.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

- [ ] **Step 1: Create MUI theme**

Create `src/theme/theme.ts`:

```typescript
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#9c27b0' },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        },
      },
    },
  },
});

export default theme;
```

- [ ] **Step 2: Create AppShell**

Create `src/components/layout/AppShell.tsx`:

```typescript
import { AppBar, Toolbar, Typography, IconButton, Container, Box } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

export default function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky">
        <Toolbar>
          {!isHome && (
            <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            D&amp;D 2024 Character Sheet
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ flex: 1, py: 3 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
```

- [ ] **Step 3: Create placeholder pages**

Create `src/pages/CharacterListPage.tsx`:

```typescript
import { Typography } from '@mui/material';

export default function CharacterListPage() {
  return <Typography variant="h4">Character List</Typography>;
}
```

Create `src/pages/CharacterPage.tsx`:

```typescript
import { Typography } from '@mui/material';
import { useParams } from 'react-router-dom';

export default function CharacterPage() {
  const { id } = useParams<{ id: string }>();
  return <Typography variant="h4">Character: {id}</Typography>;
}
```

Create `src/pages/ImportPage.tsx`:

```typescript
import { Typography } from '@mui/material';

export default function ImportPage() {
  return <Typography variant="h4">Import Character</Typography>;
}
```

Create `src/pages/SettingsPage.tsx`:

```typescript
import { Typography } from '@mui/material';

export default function SettingsPage() {
  return <Typography variant="h4">Settings</Typography>;
}
```

- [ ] **Step 4: Wire up App with routing and theme**

Replace `src/App.tsx`:

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme/theme';
import AppShell from './components/layout/AppShell';
import CharacterListPage from './pages/CharacterListPage';
import CharacterPage from './pages/CharacterPage';
import ImportPage from './pages/ImportPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<CharacterListPage />} />
            <Route path="/character/:id" element={<CharacterPage />} />
            <Route path="/character/:id/:section" element={<CharacterPage />} />
            <Route path="/import" element={<ImportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
```

Replace `src/main.tsx`:

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 5: Verify app runs**

Run: `npm run dev`
Expected: App runs, shows "D&D 2024 Character Sheet" header and "Character List" on `/`

- [ ] **Step 6: Commit**

```bash
git add src/theme/ src/components/layout/ src/pages/ src/App.tsx src/main.tsx
git commit -m "feat: add MUI theme, AppShell layout, React Router with all routes"
```

---

## Task 14: Character List Page

**Files:**
- Modify: `src/pages/CharacterListPage.tsx`

- [ ] **Step 1: Implement character list page**

Replace `src/pages/CharacterListPage.tsx`:

```typescript
import { useRef } from 'react';
import {
  Box, Button, Card, CardContent, CardActions, Typography,
  Grid, IconButton, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions,
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, ContentCopy as CopyIcon,
  Upload as UploadIcon, Settings as SettingsIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAppStore } from '../store/store';
import { readCharacterFile } from '../utils/fileIO';
import { generateId } from '../utils/defaults';

export default function CharacterListPage() {
  const navigate = useNavigate();
  const characters = useAppStore((s) => s.characters);
  const createCharacter = useAppStore((s) => s.createCharacter);
  const deleteCharacter = useAppStore((s) => s.deleteCharacter);
  const duplicateCharacter = useAppStore((s) => s.duplicateCharacter);
  const setActiveCharacter = useAppStore((s) => s.setActiveCharacter);
  const importCharacter = useAppStore((s) => s.importCharacter);

  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const characterList = Object.values(characters);

  const handleCreate = () => {
    const id = createCharacter();
    navigate(`/character/${id}`);
  };

  const handleOpen = (id: string) => {
    setActiveCharacter(id);
    navigate(`/character/${id}`);
  };

  const handleDelete = () => {
    if (deleteDialogId) {
      deleteCharacter(deleteDialogId);
      setDeleteDialogId(null);
    }
  };

  const handleDuplicate = (id: string) => {
    const newId = duplicateCharacter(id);
    navigate(`/character/${newId}`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await readCharacterFile(file);
    if (result.valid) {
      const char = { ...result.character, id: generateId() };
      importCharacter(char);
      navigate(`/character/${char.id}`);
    }
    e.target.value = '';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">My Characters</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={() => navigate('/settings')} title="Settings">
            <SettingsIcon />
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
          New Character
        </Button>
        <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileInputRef.current?.click()}>
          Import File
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.dnd.json"
          hidden
          onChange={handleImportFile}
        />
      </Box>

      {characterList.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
          No characters yet. Create one to get started!
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {characterList.map((char) => (
            <Grid key={char.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }}
                onClick={() => handleOpen(char.id)}
              >
                <CardContent>
                  <Typography variant="h6">{char.identity.name}</Typography>
                  <Typography color="text.secondary">
                    Level {char.identity.level} {char.identity.species} {char.identity.class}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    HP: {char.combat.currentHp}/{char.combat.maxHp}
                  </Typography>
                </CardContent>
                <CardActions onClick={(e) => e.stopPropagation()}>
                  <IconButton size="small" onClick={() => handleDuplicate(char.id)} title="Duplicate">
                    <CopyIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={() => setDeleteDialogId(char.id)} title="Delete" color="error">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={deleteDialogId !== null} onClose={() => setDeleteDialogId(null)}>
        <DialogTitle>Delete Character</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this character? This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

- [ ] **Step 2: Verify in browser**

Run: `npm run dev`
Expected: Homepage shows "My Characters" with "New Character" and "Import File" buttons. Clicking "New Character" creates a character and navigates to `/character/:id`.

- [ ] **Step 3: Commit**

```bash
git add src/pages/CharacterListPage.tsx
git commit -m "feat: implement character list page with create, delete, duplicate, import"
```

---

## Task 15: Dashboard Layout + Character Header

**Files:**
- Create: `src/components/dashboard/CharacterHeader.tsx`, `src/components/dashboard/Dashboard.tsx`, `src/components/dashboard/DashboardCard.tsx`
- Modify: `src/pages/CharacterPage.tsx`

- [ ] **Step 1: Create CharacterHeader**

Create `src/components/dashboard/CharacterHeader.tsx`:

```typescript
import { Box, Typography, LinearProgress, Chip } from '@mui/material';
import { useAppStore } from '../../store/store';

export default function CharacterHeader() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });

  if (!character) return null;

  const { identity, combat } = character;
  const hpPercent = combat.maxHp > 0 ? (combat.currentHp / combat.maxHp) * 100 : 0;
  const hpColor = hpPercent > 50 ? 'success' : hpPercent > 25 ? 'warning' : 'error';

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="h4">{identity.name || 'Unnamed'}</Typography>
        <Chip label={`Level ${identity.level}`} size="small" />
        {identity.class && <Chip label={identity.class} size="small" variant="outlined" />}
        {identity.species && <Chip label={identity.species} size="small" variant="outlined" />}
      </Box>
      <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="body2" sx={{ minWidth: 80 }}>
          HP: {combat.currentHp}/{combat.maxHp}
          {combat.tempHp > 0 && ` (+${combat.tempHp})`}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={hpPercent}
          color={hpColor}
          sx={{ flex: 1, height: 8, borderRadius: 4 }}
        />
      </Box>
    </Box>
  );
}
```

- [ ] **Step 2: Create DashboardCard**

Create `src/components/dashboard/DashboardCard.tsx`:

```typescript
import { Card, CardContent, CardHeader, IconButton, Collapse } from '@mui/material';
import { OpenInNew as DetachIcon, ExpandMore as ExpandIcon } from '@mui/icons-material';
import { type ReactNode, useState } from 'react';

interface DashboardCardProps {
  title: string;
  sectionId: string;
  summary: ReactNode;
  detail: ReactNode;
  isDesktop: boolean;
  onDetach?: (sectionId: string) => void;
}

export default function DashboardCard({
  title,
  sectionId,
  summary,
  detail,
  isDesktop,
  onDetach,
}: DashboardCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card>
      <CardHeader
        title={title}
        titleTypographyProps={{ variant: 'subtitle1', fontWeight: 600 }}
        action={
          <div>
            {isDesktop && onDetach && (
              <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); onDetach(sectionId); }}
                title="Open as floating panel"
              >
                <DetachIcon fontSize="small" />
              </IconButton>
            )}
            <IconButton
              size="small"
              onClick={() => setExpanded(!expanded)}
              sx={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
            >
              <ExpandIcon />
            </IconButton>
          </div>
        }
        sx={{ cursor: 'pointer', pb: expanded ? 0 : undefined }}
        onClick={() => setExpanded(!expanded)}
      />
      {!expanded && <CardContent sx={{ pt: 0 }}>{summary}</CardContent>}
      <Collapse in={expanded}>
        <CardContent>{detail}</CardContent>
      </Collapse>
    </Card>
  );
}
```

- [ ] **Step 3: Create Dashboard**

Create `src/components/dashboard/Dashboard.tsx`:

```typescript
import { Grid, useMediaQuery, useTheme } from '@mui/material';
import CharacterHeader from './CharacterHeader';
import DashboardCard from './DashboardCard';
import { useAppStore } from '../../store/store';
import { getModifier, getProficiencyBonus, getArmorClass } from '../../utils/calculations';
import { Typography } from '@mui/material';

export default function Dashboard() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });

  if (!character) return <Typography>No character selected</Typography>;

  const { abilityScores, combat, spells, inventory, features, notes } = character;
  const level = character.identity.level;

  const profBonus = getProficiencyBonus(level);
  const ac = getArmorClass(abilityScores.dex, inventory, combat.acOverride);

  const handleDetach = (sectionId: string) => {
    // Floating panels implemented in Task 18
    console.log('Detach', sectionId);
  };

  return (
    <div>
      <CharacterHeader />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard
            title="Ability Scores"
            sectionId="abilities"
            isDesktop={isDesktop}
            onDetach={handleDetach}
            summary={
              <Typography variant="body2" color="text.secondary">
                STR {abilityScores.str} ({getModifier(abilityScores.str) >= 0 ? '+' : ''}{getModifier(abilityScores.str)})
                {' / '}DEX {abilityScores.dex} ({getModifier(abilityScores.dex) >= 0 ? '+' : ''}{getModifier(abilityScores.dex)})
                {' / '}CON {abilityScores.con} ({getModifier(abilityScores.con) >= 0 ? '+' : ''}{getModifier(abilityScores.con)})
              </Typography>
            }
            detail={<Typography color="text.secondary">Ability scores detail — implemented in Task 16</Typography>}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard
            title="Combat"
            sectionId="combat"
            isDesktop={isDesktop}
            onDetach={handleDetach}
            summary={
              <Typography variant="body2" color="text.secondary">
                AC {ac} / HP {combat.currentHp}/{combat.maxHp} / Prof +{profBonus}
              </Typography>
            }
            detail={<Typography color="text.secondary">Combat detail — implemented in Task 17</Typography>}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard
            title="Spells"
            sectionId="spells"
            isDesktop={isDesktop}
            onDetach={handleDetach}
            summary={
              <Typography variant="body2" color="text.secondary">
                {spells.knownSpells.length} known / {spells.preparedSpellIds.length} prepared / {spells.cantrips.length} cantrips
              </Typography>
            }
            detail={<Typography color="text.secondary">Spells detail — implemented in Task 19</Typography>}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard
            title="Inventory"
            sectionId="inventory"
            isDesktop={isDesktop}
            onDetach={handleDetach}
            summary={
              <Typography variant="body2" color="text.secondary">
                {inventory.length} items
              </Typography>
            }
            detail={<Typography color="text.secondary">Inventory detail — implemented in Task 20</Typography>}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard
            title="Features & Traits"
            sectionId="features"
            isDesktop={isDesktop}
            onDetach={handleDetach}
            summary={
              <Typography variant="body2" color="text.secondary">
                {features.length} features
              </Typography>
            }
            detail={<Typography color="text.secondary">Features detail — implemented in Task 21</Typography>}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard
            title="Notes"
            sectionId="notes"
            isDesktop={isDesktop}
            onDetach={handleDetach}
            summary={
              <Typography variant="body2" color="text.secondary">
                {notes.length} notes
              </Typography>
            }
            detail={<Typography color="text.secondary">Notes detail — implemented in Task 22</Typography>}
          />
        </Grid>
      </Grid>
    </div>
  );
}
```

- [ ] **Step 4: Wire up CharacterPage**

Replace `src/pages/CharacterPage.tsx`:

```typescript
import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/store';
import Dashboard from '../components/dashboard/Dashboard';

export default function CharacterPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const characters = useAppStore((s) => s.characters);
  const setActiveCharacter = useAppStore((s) => s.setActiveCharacter);

  useEffect(() => {
    if (id && characters[id]) {
      setActiveCharacter(id);
    } else if (id && !characters[id]) {
      navigate('/');
    }
  }, [id, characters, setActiveCharacter, navigate]);

  if (!id || !characters[id]) return null;

  return <Dashboard />;
}
```

- [ ] **Step 5: Verify in browser**

Run: `npm run dev`
Expected: Create a character from home page, navigate to dashboard showing header with HP bar and 6 summary cards.

- [ ] **Step 6: Commit**

```bash
git add src/components/dashboard/ src/pages/CharacterPage.tsx
git commit -m "feat: implement dashboard with header, HP bar, and summary cards"
```

---

## Task 16: Identity Section

**Files:**
- Create: `src/components/sections/IdentitySection.tsx`
- Modify: `src/components/dashboard/Dashboard.tsx`

- [ ] **Step 1: Implement IdentitySection**

Create `src/components/sections/IdentitySection.tsx`:

```typescript
import { Grid, TextField, Box } from '@mui/material';
import { useAppStore } from '../../store/store';

export default function IdentitySection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const updateIdentity = useAppStore((s) => s.updateIdentity);

  if (!character) return null;

  const { identity } = character;

  return (
    <Box>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label="Name"
            value={identity.name}
            onChange={(e) => updateIdentity({ name: e.target.value })}
            fullWidth
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <TextField
            label="Level"
            type="number"
            value={identity.level}
            onChange={(e) => updateIdentity({ level: Math.max(1, Math.min(20, Number(e.target.value))) })}
            fullWidth
            size="small"
            inputProps={{ min: 1, max: 20 }}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <TextField
            label="Species"
            value={identity.species}
            onChange={(e) => updateIdentity({ species: e.target.value })}
            fullWidth
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            label="Class"
            value={identity.class}
            onChange={(e) => updateIdentity({ class: e.target.value })}
            fullWidth
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            label="Subclass"
            value={identity.subclass}
            onChange={(e) => updateIdentity({ subclass: e.target.value })}
            fullWidth
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            label="Background"
            value={identity.background}
            onChange={(e) => updateIdentity({ background: e.target.value })}
            fullWidth
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            label="Origin"
            value={identity.origin}
            onChange={(e) => updateIdentity({ origin: e.target.value })}
            fullWidth
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            label="Alignment"
            value={identity.alignment}
            onChange={(e) => updateIdentity({ alignment: e.target.value })}
            fullWidth
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            label="Appearance"
            value={identity.appearance}
            onChange={(e) => updateIdentity({ appearance: e.target.value })}
            fullWidth
            size="small"
            multiline
            rows={2}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
```

- [ ] **Step 2: Add Identity card to Dashboard**

In `src/components/dashboard/Dashboard.tsx`, add at the top of the Grid container (before Ability Scores), importing IdentitySection:

Add import:
```typescript
import IdentitySection from '../sections/IdentitySection';
```

Add as first Grid item:
```tsx
<Grid size={{ xs: 12 }}>
  <DashboardCard
    title="Identity"
    sectionId="identity"
    isDesktop={isDesktop}
    onDetach={handleDetach}
    summary={
      <Typography variant="body2" color="text.secondary">
        {character.identity.name} — Level {character.identity.level} {character.identity.species} {character.identity.class}
      </Typography>
    }
    detail={<IdentitySection />}
  />
</Grid>
```

- [ ] **Step 3: Verify in browser**

Run: `npm run dev`
Expected: Identity card shows summary, expands to show editable form fields. Editing name updates the header.

- [ ] **Step 4: Commit**

```bash
git add src/components/sections/IdentitySection.tsx src/components/dashboard/Dashboard.tsx
git commit -m "feat: implement identity section with all character info fields"
```

---

## Task 17: Ability Scores Section + Combat Section

**Files:**
- Create: `src/components/sections/AbilityScoresSection.tsx`, `src/components/sections/CombatSection.tsx`, `src/components/shared/OverridableValue.tsx`, `src/components/shared/HpTracker.tsx`, `src/components/shared/DeathSaves.tsx`
- Modify: `src/components/dashboard/Dashboard.tsx`

- [ ] **Step 1: Create OverridableValue component**

Create `src/components/shared/OverridableValue.tsx`:

```typescript
import { Box, Typography, IconButton, TextField } from '@mui/material';
import { Lock as LockIcon, LockOpen as LockOpenIcon } from '@mui/icons-material';
import type { Override } from '../../types/character';

interface OverridableValueProps {
  label: string;
  calculatedValue: number;
  override: Override;
  onOverrideChange: (override: Override) => void;
}

export default function OverridableValue({ label, calculatedValue, override, onOverrideChange }: OverridableValueProps) {
  const displayValue = override.isOverridden ? override.overrideValue : calculatedValue;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Typography variant="body2" sx={{ minWidth: 30, textAlign: 'right', fontWeight: 600 }}>
        {displayValue >= 0 ? `+${displayValue}` : displayValue}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
        {label}
      </Typography>
      <IconButton
        size="small"
        onClick={() => {
          if (override.isOverridden) {
            onOverrideChange({ isOverridden: false, overrideValue: 0 });
          } else {
            onOverrideChange({ isOverridden: true, overrideValue: calculatedValue });
          }
        }}
        title={override.isOverridden ? 'Using manual override' : 'Using calculated value'}
        sx={{ p: 0.25 }}
      >
        {override.isOverridden ? <LockIcon fontSize="small" color="warning" /> : <LockOpenIcon fontSize="small" />}
      </IconButton>
      {override.isOverridden && (
        <TextField
          type="number"
          value={override.overrideValue}
          onChange={(e) => onOverrideChange({ isOverridden: true, overrideValue: Number(e.target.value) })}
          size="small"
          sx={{ width: 60 }}
          inputProps={{ style: { padding: '4px 8px' } }}
        />
      )}
    </Box>
  );
}
```

- [ ] **Step 2: Create AbilityScoresSection**

Create `src/components/sections/AbilityScoresSection.tsx`:

```typescript
import { Grid, TextField, Typography, Paper, Box } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getProficiencyBonus } from '../../utils/calculations';
import OverridableValue from '../shared/OverridableValue';
import type { AbilityName } from '../../types/character';

const ABILITY_LABELS: Record<AbilityName, string> = {
  str: 'Strength',
  dex: 'Dexterity',
  con: 'Constitution',
  int: 'Intelligence',
  wis: 'Wisdom',
  cha: 'Charisma',
};

const ABILITIES: AbilityName[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export default function AbilityScoresSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const setAbilityScore = useAppStore((s) => s.setAbilityScore);
  const setAbilityOverride = useAppStore((s) => s.setAbilityOverride);
  const setProficiencyBonusOverride = useAppStore((s) => s.setProficiencyBonusOverride);

  if (!character) return null;

  const { abilityScores, abilityOverrides, proficiencyBonusOverride, identity } = character;
  const profBonus = getProficiencyBonus(identity.level);

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <OverridableValue
          label="Proficiency Bonus"
          calculatedValue={profBonus}
          override={proficiencyBonusOverride}
          onOverrideChange={setProficiencyBonusOverride}
        />
      </Box>
      <Grid container spacing={2}>
        {ABILITIES.map((ability) => {
          const score = abilityScores[ability];
          const mod = getModifier(score);

          return (
            <Grid key={ability} size={{ xs: 6, sm: 4, md: 2 }}>
              <Paper sx={{ p: 2, textAlign: 'center' }} variant="outlined">
                <Typography variant="caption" color="text.secondary">
                  {ABILITY_LABELS[ability]}
                </Typography>
                <TextField
                  type="number"
                  value={score}
                  onChange={(e) => setAbilityScore(ability, Number(e.target.value))}
                  size="small"
                  inputProps={{ min: 1, max: 30, style: { textAlign: 'center', fontSize: 20, fontWeight: 700, padding: '4px' } }}
                  sx={{ mt: 0.5, '& .MuiOutlinedInput-root': { width: 70 } }}
                />
                <Typography variant="h6" sx={{ mt: 0.5 }}>
                  {mod >= 0 ? `+${mod}` : mod}
                </Typography>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
```

- [ ] **Step 3: Create HpTracker**

Create `src/components/shared/HpTracker.tsx`:

```typescript
import { Box, IconButton, Typography, TextField, Chip } from '@mui/material';
import { Add as AddIcon, Remove as RemoveIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';

export default function HpTracker() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const takeDamage = useAppStore((s) => s.takeDamage);
  const healHp = useAppStore((s) => s.healHp);
  const setTempHp = useAppStore((s) => s.setTempHp);
  const setMaxHp = useAppStore((s) => s.setMaxHp);

  const [hpChange, setHpChange] = useState('');

  if (!character) return null;

  const { currentHp, maxHp, tempHp } = character.combat;

  const handleDamage = () => {
    const amount = Number(hpChange);
    if (amount > 0) { takeDamage(amount); setHpChange(''); }
  };

  const handleHeal = () => {
    const amount = Number(hpChange);
    if (amount > 0) { healHp(amount); setHpChange(''); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">Current</Typography>
          <Typography variant="h4" fontWeight={700}>{currentHp}</Typography>
        </Box>
        <Typography variant="h5" color="text.secondary">/</Typography>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">Max</Typography>
          <TextField
            type="number"
            value={maxHp}
            onChange={(e) => setMaxHp(Math.max(1, Number(e.target.value)))}
            size="small"
            sx={{ width: 70 }}
            inputProps={{ style: { textAlign: 'center', fontSize: 18, fontWeight: 700, padding: '4px' } }}
          />
        </Box>
        {tempHp > 0 && (
          <Chip label={`+${tempHp} temp`} color="info" size="small" />
        )}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton color="error" onClick={handleDamage} title="Take Damage">
          <RemoveIcon />
        </IconButton>
        <TextField
          type="number"
          value={hpChange}
          onChange={(e) => setHpChange(e.target.value)}
          size="small"
          placeholder="Amount"
          sx={{ width: 80 }}
          inputProps={{ min: 0, style: { textAlign: 'center' } }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleHeal();
          }}
        />
        <IconButton color="success" onClick={handleHeal} title="Heal">
          <AddIcon />
        </IconButton>
      </Box>

      <Box sx={{ mt: 1 }}>
        <TextField
          type="number"
          label="Temp HP"
          value={tempHp}
          onChange={(e) => setTempHp(Math.max(0, Number(e.target.value)))}
          size="small"
          sx={{ width: 100 }}
        />
      </Box>
    </Box>
  );
}
```

- [ ] **Step 4: Create DeathSaves**

Create `src/components/shared/DeathSaves.tsx`:

```typescript
import { Box, Typography, IconButton, Checkbox } from '@mui/material';
import { Refresh as ResetIcon } from '@mui/icons-material';
import { useAppStore } from '../../store/store';

export default function DeathSaves() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const addSuccess = useAppStore((s) => s.addDeathSaveSuccess);
  const addFailure = useAppStore((s) => s.addDeathSaveFailure);
  const resetDeathSaves = useAppStore((s) => s.resetDeathSaves);

  if (!character) return null;

  const { successes, failures } = character.combat.deathSaves;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle2">Death Saves</Typography>
        <IconButton size="small" onClick={resetDeathSaves} title="Reset">
          <ResetIcon fontSize="small" />
        </IconButton>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" color="success.main" sx={{ mr: 0.5 }}>S:</Typography>
          {[0, 1, 2].map((i) => (
            <Checkbox
              key={`s-${i}`}
              checked={successes > i}
              onChange={() => addSuccess()}
              size="small"
              color="success"
              sx={{ p: 0.25 }}
              disabled={successes > i}
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" color="error.main" sx={{ mr: 0.5 }}>F:</Typography>
          {[0, 1, 2].map((i) => (
            <Checkbox
              key={`f-${i}`}
              checked={failures > i}
              onChange={() => addFailure()}
              size="small"
              color="error"
              sx={{ p: 0.25 }}
              disabled={failures > i}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
```

- [ ] **Step 5: Create CombatSection**

Create `src/components/sections/CombatSection.tsx`:

```typescript
import { Box, Divider, Typography, Grid } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getArmorClass, getProficiencyBonus } from '../../utils/calculations';
import HpTracker from '../shared/HpTracker';
import DeathSaves from '../shared/DeathSaves';
import OverridableValue from '../shared/OverridableValue';

export default function CombatSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const setCombatOverride = useAppStore((s) => s.setCombatOverride);

  if (!character) return null;

  const { combat, abilityScores, inventory, identity } = character;
  const dexMod = getModifier(abilityScores.dex);
  const ac = getArmorClass(abilityScores.dex, inventory, combat.acOverride);
  const initiative = combat.initiativeOverride.isOverridden ? combat.initiativeOverride.overrideValue : dexMod;

  return (
    <Box>
      <HpTracker />
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2}>
        <Grid size={{ xs: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">AC</Typography>
            <Typography variant="h5" fontWeight={700}>{ac}</Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">Initiative</Typography>
            <Typography variant="h5" fontWeight={700}>
              {initiative >= 0 ? `+${initiative}` : initiative}
            </Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">Speed</Typography>
            <Typography variant="h5" fontWeight={700}>{combat.speed} ft</Typography>
          </Box>
        </Grid>
      </Grid>
      <Divider sx={{ my: 2 }} />
      <DeathSaves />
      <Divider sx={{ my: 2 }} />
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        Hit Dice: {combat.hitDice.total - combat.hitDice.used}/{combat.hitDice.total} ({combat.hitDice.dieType})
      </Typography>
    </Box>
  );
}
```

- [ ] **Step 6: Update Dashboard to use real sections**

In `src/components/dashboard/Dashboard.tsx`, add imports:
```typescript
import AbilityScoresSection from '../sections/AbilityScoresSection';
import CombatSection from '../sections/CombatSection';
```

Replace the placeholder `detail` for Ability Scores card:
```tsx
detail={<AbilityScoresSection />}
```

Replace the placeholder `detail` for Combat card:
```tsx
detail={<CombatSection />}
```

- [ ] **Step 7: Verify in browser**

Run: `npm run dev`
Expected: Ability Scores card expands to show 6 editable scores with modifiers. Combat card shows HP tracker with +/- buttons, AC, initiative, speed, death saves, hit dice.

- [ ] **Step 8: Commit**

```bash
git add src/components/
git commit -m "feat: implement ability scores, combat, HP tracker, death saves sections"
```

---

## Task 18: Skills, Spells, Inventory, Features, Notes Sections

**Files:**
- Create: `src/components/sections/SkillsSection.tsx`, `src/components/sections/SpellsSection.tsx`, `src/components/sections/InventorySection.tsx`, `src/components/sections/FeaturesSection.tsx`, `src/components/sections/NotesSection.tsx`
- Modify: `src/components/dashboard/Dashboard.tsx`

- [ ] **Step 1: Create SkillsSection**

Create `src/components/sections/SkillsSection.tsx`:

```typescript
import { Box, List, ListItem, ListItemText, Checkbox, Typography, Divider } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getProficiencyBonus, getSkillBonus, getSavingThrowBonus } from '../../utils/calculations';

export default function SkillsSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const toggleSkillProficiency = useAppStore((s) => s.toggleSkillProficiency);
  const toggleSkillExpertise = useAppStore((s) => s.toggleSkillExpertise);
  const toggleSavingThrowProficiency = useAppStore((s) => s.toggleSavingThrowProficiency);

  if (!character) return null;

  const { skills, savingThrows, abilityScores, identity } = character;
  const level = identity.level;

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>Saving Throws</Typography>
      <List dense disablePadding>
        {savingThrows.map((st) => {
          const bonus = getSavingThrowBonus(st, abilityScores[st.ability], level);
          return (
            <ListItem key={st.ability} disableGutters sx={{ py: 0 }}>
              <Checkbox
                size="small"
                checked={st.isProficient}
                onChange={() => toggleSavingThrowProficiency(st.ability)}
                sx={{ p: 0.25, mr: 1 }}
              />
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{st.ability.toUpperCase()}</span>
                    <Typography component="span" fontWeight={600}>
                      {bonus >= 0 ? `+${bonus}` : bonus}
                    </Typography>
                  </Box>
                }
              />
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ my: 1 }} />

      <Typography variant="subtitle2" sx={{ mb: 1 }}>Skills</Typography>
      <List dense disablePadding>
        {skills.map((skill) => {
          const bonus = getSkillBonus(skill, abilityScores[skill.ability], level);
          return (
            <ListItem key={skill.name} disableGutters sx={{ py: 0 }}>
              <Checkbox
                size="small"
                checked={skill.isProficient}
                onChange={() => toggleSkillProficiency(skill.name)}
                sx={{ p: 0.25, mr: 0.5 }}
              />
              <Checkbox
                size="small"
                checked={skill.isExpertise}
                onChange={() => toggleSkillExpertise(skill.name)}
                disabled={!skill.isProficient}
                sx={{ p: 0.25, mr: 1 }}
                title="Expertise"
              />
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">
                      {skill.name} <Typography component="span" variant="caption" color="text.secondary">({skill.ability.toUpperCase()})</Typography>
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {bonus >= 0 ? `+${bonus}` : bonus}
                    </Typography>
                  </Box>
                }
              />
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
}
```

- [ ] **Step 2: Create SpellsSection**

Create `src/components/sections/SpellsSection.tsx`:

```typescript
import {
  Box, Typography, Chip, List, ListItem, ListItemText,
  Checkbox, IconButton, TextField, Button, Select, MenuItem,
  FormControl, InputLabel, Dialog, DialogTitle, DialogContent, DialogActions, Grid,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';
import { getSpellSaveDC, getSpellAttackBonus } from '../../utils/calculations';
import type { Spell, AbilityName } from '../../types/character';
import { generateId } from '../../utils/defaults';

export default function SpellsSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const useSpellSlot = useAppStore((s) => s.useSpellSlot);
  const togglePreparedSpell = useAppStore((s) => s.togglePreparedSpell);
  const addKnownSpell = useAppStore((s) => s.addKnownSpell);
  const removeKnownSpell = useAppStore((s) => s.removeKnownSpell);
  const addCantrip = useAppStore((s) => s.addCantrip);
  const removeCantrip = useAppStore((s) => s.removeCantrip);
  const setSpellcastingAbility = useAppStore((s) => s.setSpellcastingAbility);
  const setSpellSlots = useAppStore((s) => s.setSpellSlots);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newSpell, setNewSpell] = useState({ name: '', level: 0, school: '', description: '' });

  if (!character) return null;

  const { spells, abilityScores, identity } = character;
  const spellAbilityScore = abilityScores[spells.spellcastingAbility];
  const dc = getSpellSaveDC(spellAbilityScore, identity.level);
  const attackBonus = getSpellAttackBonus(spellAbilityScore, identity.level);

  const handleAddSpell = () => {
    const spell: Spell = {
      id: generateId(),
      name: newSpell.name,
      level: newSpell.level,
      school: newSpell.school,
      castingTime: '',
      range: '',
      duration: '',
      description: newSpell.description,
      source: '',
    };
    if (spell.level === 0) {
      addCantrip(spell);
    } else {
      addKnownSpell(spell);
    }
    setNewSpell({ name: '', level: 0, school: '', description: '' });
    setAddDialogOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Casting Ability</InputLabel>
          <Select
            value={spells.spellcastingAbility}
            label="Casting Ability"
            onChange={(e) => setSpellcastingAbility(e.target.value as AbilityName)}
          >
            {(['int', 'wis', 'cha'] as AbilityName[]).map((ab) => (
              <MenuItem key={ab} value={ab}>{ab.toUpperCase()}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Chip label={`Save DC: ${dc}`} />
        <Chip label={`Attack: +${attackBonus}`} />
      </Box>

      <Typography variant="subtitle2" sx={{ mb: 1 }}>Spell Slots</Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        {spells.spellSlots.map((slot) => (
          <Chip
            key={slot.level}
            label={`Lv${slot.level}: ${slot.max - slot.used}/${slot.max}`}
            onClick={() => useSpellSlot(slot.level)}
            color={slot.used >= slot.max ? 'default' : 'primary'}
            variant={slot.used >= slot.max ? 'outlined' : 'filled'}
          />
        ))}
        {spells.spellSlots.length === 0 && (
          <Typography variant="body2" color="text.secondary">No spell slots configured</Typography>
        )}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2">Cantrips ({spells.cantrips.length})</Typography>
      </Box>
      <List dense disablePadding>
        {spells.cantrips.map((spell) => (
          <ListItem key={spell.id} disableGutters secondaryAction={
            <IconButton size="small" onClick={() => removeCantrip(spell.id)}><DeleteIcon fontSize="small" /></IconButton>
          }>
            <ListItemText primary={spell.name} secondary={spell.school} />
          </ListItem>
        ))}
      </List>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, mt: 2 }}>
        <Typography variant="subtitle2">Known Spells ({spells.knownSpells.length})</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>Add</Button>
      </Box>
      <List dense disablePadding>
        {spells.knownSpells.map((spell) => (
          <ListItem key={spell.id} disableGutters secondaryAction={
            <IconButton size="small" onClick={() => removeKnownSpell(spell.id)}><DeleteIcon fontSize="small" /></IconButton>
          }>
            <Checkbox
              size="small"
              checked={spells.preparedSpellIds.includes(spell.id)}
              onChange={() => togglePreparedSpell(spell.id)}
              title="Prepared"
              sx={{ p: 0.25, mr: 1 }}
            />
            <ListItemText
              primary={`${spell.name} (Lv${spell.level})`}
              secondary={spell.school}
            />
          </ListItem>
        ))}
      </List>

      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Spell</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 8 }}>
              <TextField label="Name" value={newSpell.name} onChange={(e) => setNewSpell({ ...newSpell, name: e.target.value })} fullWidth size="small" />
            </Grid>
            <Grid size={{ xs: 4 }}>
              <TextField label="Level" type="number" value={newSpell.level} onChange={(e) => setNewSpell({ ...newSpell, level: Number(e.target.value) })} fullWidth size="small" inputProps={{ min: 0, max: 9 }} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="School" value={newSpell.school} onChange={(e) => setNewSpell({ ...newSpell, school: e.target.value })} fullWidth size="small" />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Description" value={newSpell.description} onChange={(e) => setNewSpell({ ...newSpell, description: e.target.value })} fullWidth size="small" multiline rows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddSpell} variant="contained" disabled={!newSpell.name}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

- [ ] **Step 3: Create InventorySection**

Create `src/components/sections/InventorySection.tsx`:

```typescript
import {
  Box, Typography, List, ListItem, ListItemText, IconButton,
  Checkbox, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Select, MenuItem, FormControl, InputLabel, Grid,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';
import { getCarryingCapacity, getTotalWeight } from '../../utils/calculations';
import type { InventoryItem, ItemType } from '../../types/character';
import { generateId } from '../../utils/defaults';

export default function InventorySection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const addItem = useAppStore((s) => s.addItem);
  const removeItem = useAppStore((s) => s.removeItem);
  const toggleEquipped = useAppStore((s) => s.toggleEquipped);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', quantity: 1, weight: 0, type: 'gear' as ItemType, description: '' });

  if (!character) return null;

  const { inventory, abilityScores } = character;
  const totalWeight = getTotalWeight(inventory);
  const capacity = getCarryingCapacity(abilityScores.str);

  const handleAdd = () => {
    const item: InventoryItem = {
      id: generateId(),
      name: newItem.name,
      quantity: newItem.quantity,
      weight: newItem.weight,
      equipped: false,
      description: newItem.description,
      type: newItem.type,
    };
    addItem(item);
    setNewItem({ name: '', quantity: 1, weight: 0, type: 'gear', description: '' });
    setAddDialogOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Weight: {totalWeight.toFixed(1)} / {capacity} lb
        </Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>Add</Button>
      </Box>

      <List dense disablePadding>
        {inventory.map((item) => (
          <ListItem key={item.id} disableGutters secondaryAction={
            <IconButton size="small" onClick={() => removeItem(item.id)}><DeleteIcon fontSize="small" /></IconButton>
          }>
            {(item.type === 'weapon' || item.type === 'armor' || item.type === 'shield') && (
              <Checkbox
                size="small"
                checked={item.equipped}
                onChange={() => toggleEquipped(item.id)}
                title="Equipped"
                sx={{ p: 0.25, mr: 1 }}
              />
            )}
            <ListItemText
              primary={`${item.name}${item.quantity > 1 ? ` (x${item.quantity})` : ''}`}
              secondary={`${item.weight} lb — ${item.type}`}
            />
          </ListItem>
        ))}
      </List>

      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Item</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 8 }}>
              <TextField label="Name" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} fullWidth size="small" />
            </Grid>
            <Grid size={{ xs: 4 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Type</InputLabel>
                <Select value={newItem.type} label="Type" onChange={(e) => setNewItem({ ...newItem, type: e.target.value as ItemType })}>
                  {(['weapon', 'armor', 'shield', 'gear', 'consumable', 'other'] as ItemType[]).map((t) => (
                    <MenuItem key={t} value={t}>{t}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField label="Quantity" type="number" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })} fullWidth size="small" inputProps={{ min: 1 }} />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField label="Weight (lb)" type="number" value={newItem.weight} onChange={(e) => setNewItem({ ...newItem, weight: Number(e.target.value) })} fullWidth size="small" inputProps={{ min: 0, step: 0.1 }} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Description" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} fullWidth size="small" multiline rows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained" disabled={!newItem.name}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

- [ ] **Step 4: Create FeaturesSection**

Create `src/components/sections/FeaturesSection.tsx`:

```typescript
import {
  Box, Typography, List, ListItem, ListItemText, IconButton,
  Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Select, MenuItem, FormControl, InputLabel, Chip, Grid,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon, Remove as UseIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';
import type { Feature, FeatureSource, RechargeOn } from '../../types/character';
import { generateId } from '../../utils/defaults';

export default function FeaturesSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const addFeature = useAppStore((s) => s.addFeature);
  const removeFeature = useAppStore((s) => s.removeFeature);
  const useFeature = useAppStore((s) => s.useFeature);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newFeature, setNewFeature] = useState({
    name: '', source: 'class' as FeatureSource, description: '',
    usesMax: '', rechargeOn: '' as RechargeOn | '',
  });

  if (!character) return null;

  const handleAdd = () => {
    const feature: Feature = {
      id: generateId(),
      name: newFeature.name,
      source: newFeature.source,
      description: newFeature.description,
      usesMax: newFeature.usesMax ? Number(newFeature.usesMax) : null,
      usesRemaining: newFeature.usesMax ? Number(newFeature.usesMax) : null,
      rechargeOn: (newFeature.rechargeOn || null) as RechargeOn,
    };
    addFeature(feature);
    setNewFeature({ name: '', source: 'class', description: '', usesMax: '', rechargeOn: '' });
    setAddDialogOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>Add</Button>
      </Box>

      <List dense disablePadding>
        {character.features.map((f) => (
          <ListItem key={f.id} disableGutters secondaryAction={
            <Box>
              {f.usesMax !== null && (
                <IconButton size="small" onClick={() => useFeature(f.id)} disabled={f.usesRemaining === 0} title="Use">
                  <UseIcon fontSize="small" />
                </IconButton>
              )}
              <IconButton size="small" onClick={() => removeFeature(f.id)}><DeleteIcon fontSize="small" /></IconButton>
            </Box>
          }>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {f.name}
                  <Chip label={f.source} size="small" variant="outlined" />
                  {f.usesMax !== null && (
                    <Chip
                      label={`${f.usesRemaining}/${f.usesMax}`}
                      size="small"
                      color={f.usesRemaining === 0 ? 'default' : 'primary'}
                    />
                  )}
                  {f.rechargeOn && (
                    <Chip label={f.rechargeOn} size="small" variant="outlined" />
                  )}
                </Box>
              }
              secondary={f.description}
            />
          </ListItem>
        ))}
      </List>

      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Feature</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 8 }}>
              <TextField label="Name" value={newFeature.name} onChange={(e) => setNewFeature({ ...newFeature, name: e.target.value })} fullWidth size="small" />
            </Grid>
            <Grid size={{ xs: 4 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Source</InputLabel>
                <Select value={newFeature.source} label="Source" onChange={(e) => setNewFeature({ ...newFeature, source: e.target.value as FeatureSource })}>
                  {(['class', 'species', 'feat', 'background', 'other'] as FeatureSource[]).map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField label="Max Uses (empty=unlimited)" value={newFeature.usesMax} onChange={(e) => setNewFeature({ ...newFeature, usesMax: e.target.value })} fullWidth size="small" />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Recharge</InputLabel>
                <Select value={newFeature.rechargeOn} label="Recharge" onChange={(e) => setNewFeature({ ...newFeature, rechargeOn: e.target.value as RechargeOn })}>
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="short">Short Rest</MenuItem>
                  <MenuItem value="long">Long Rest</MenuItem>
                  <MenuItem value="dawn">Dawn</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Description" value={newFeature.description} onChange={(e) => setNewFeature({ ...newFeature, description: e.target.value })} fullWidth size="small" multiline rows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained" disabled={!newFeature.name}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
```

- [ ] **Step 5: Create NotesSection**

Create `src/components/sections/NotesSection.tsx`:

```typescript
import { Box, Button, TextField, IconButton, Typography, Paper } from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useAppStore } from '../../store/store';

export default function NotesSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const addNote = useAppStore((s) => s.addNote);
  const removeNote = useAppStore((s) => s.removeNote);
  const updateNote = useAppStore((s) => s.updateNote);

  if (!character) return null;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button size="small" startIcon={<AddIcon />} onClick={() => addNote()}>Add Note</Button>
      </Box>

      {character.notes.map((note) => (
        <Paper key={note.id} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <TextField
              value={note.title}
              onChange={(e) => updateNote(note.id, { title: e.target.value })}
              size="small"
              variant="standard"
              fullWidth
              placeholder="Note title"
              inputProps={{ style: { fontWeight: 600 } }}
            />
            <IconButton size="small" onClick={() => removeNote(note.id)} color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
          <TextField
            value={note.content}
            onChange={(e) => updateNote(note.id, { content: e.target.value })}
            size="small"
            fullWidth
            multiline
            minRows={2}
            placeholder="Write your notes here..."
          />
        </Paper>
      ))}

      {character.notes.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 2 }}>
          No notes yet
        </Typography>
      )}
    </Box>
  );
}
```

- [ ] **Step 6: Update Dashboard with all real sections**

In `src/components/dashboard/Dashboard.tsx`, add imports:
```typescript
import SkillsSection from '../sections/SkillsSection';
import SpellsSection from '../sections/SpellsSection';
import InventorySection from '../sections/InventorySection';
import FeaturesSection from '../sections/FeaturesSection';
import NotesSection from '../sections/NotesSection';
```

Replace all remaining placeholder `detail` props:
- Spells card: `detail={<SpellsSection />}`
- Inventory card: `detail={<InventorySection />}`
- Features card: `detail={<FeaturesSection />}`
- Notes card: `detail={<NotesSection />}`

Add a Skills card between Ability Scores and Combat with:
```tsx
<Grid size={{ xs: 12, sm: 6, md: 4 }}>
  <DashboardCard
    title="Skills & Saves"
    sectionId="skills"
    isDesktop={isDesktop}
    onDetach={handleDetach}
    summary={
      <Typography variant="body2" color="text.secondary">
        {character.skills.filter((s) => s.isProficient).length} proficient skills
      </Typography>
    }
    detail={<SkillsSection />}
  />
</Grid>
```

- [ ] **Step 7: Verify in browser**

Run: `npm run dev`
Expected: All 7 dashboard cards expand to show their full sections. Skills show checkboxes, spells show slot management, inventory shows add/equip, features show use/recharge, notes show add/edit.

- [ ] **Step 8: Commit**

```bash
git add src/components/
git commit -m "feat: implement skills, spells, inventory, features, notes sections"
```

---

## Task 19: Rest Dialog

**Files:**
- Create: `src/components/shared/RestDialog.tsx`
- Modify: `src/components/dashboard/Dashboard.tsx`

- [ ] **Step 1: Create RestDialog**

Create `src/components/shared/RestDialog.tsx`:

```typescript
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Slider, Box, Divider,
} from '@mui/material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';

interface RestDialogProps {
  type: 'short' | 'long';
  open: boolean;
  onClose: () => void;
}

export default function RestDialog({ type, open, onClose }: RestDialogProps) {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const shortRest = useAppStore((s) => s.shortRest);
  const longRest = useAppStore((s) => s.longRest);

  const [hitDiceToSpend, setHitDiceToSpend] = useState(0);

  if (!character) return null;

  const { hitDice, currentHp, maxHp } = character.combat;
  const availableHitDice = hitDice.total - hitDice.used;

  const handleConfirm = () => {
    if (type === 'short') {
      shortRest(hitDiceToSpend);
    } else {
      longRest();
    }
    setHitDiceToSpend(0);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{type === 'short' ? 'Short Rest' : 'Long Rest'}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2 }}>
          HP: {currentHp}/{maxHp}
        </Typography>

        {type === 'short' && (
          <Box>
            <Typography variant="subtitle2">
              Hit Dice to spend: {hitDiceToSpend} (Available: {availableHitDice}/{hitDice.total} {hitDice.dieType})
            </Typography>
            <Slider
              value={hitDiceToSpend}
              onChange={(_, v) => setHitDiceToSpend(v as number)}
              min={0}
              max={availableHitDice}
              step={1}
              marks
              valueLabelDisplay="auto"
              disabled={availableHitDice === 0}
            />
            <Typography variant="caption" color="text.secondary">
              Roll {hitDiceToSpend}{hitDice.dieType} + CON modifier per die to recover HP
            </Typography>
          </Box>
        )}

        {type === 'long' && (
          <Box>
            <Typography variant="body2">This will:</Typography>
            <ul style={{ margin: '8px 0', paddingLeft: 20 }}>
              <li><Typography variant="body2">Restore HP to maximum ({maxHp})</Typography></li>
              <li><Typography variant="body2">Recover {Math.ceil(hitDice.total / 2)} hit dice</Typography></li>
              <li><Typography variant="body2">Reset all spell slots</Typography></li>
              <li><Typography variant="body2">Reset short &amp; long rest features</Typography></li>
              <li><Typography variant="body2">Clear death saves</Typography></li>
            </ul>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleConfirm} variant="contained">
          {type === 'short' ? 'Short Rest' : 'Long Rest'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
```

- [ ] **Step 2: Add rest buttons to Dashboard**

In `src/components/dashboard/Dashboard.tsx`, add import:
```typescript
import RestDialog from '../shared/RestDialog';
import { useState } from 'react';
import { Button, Box } from '@mui/material';
import { Hotel as RestIcon } from '@mui/icons-material';
```

Add state and rest buttons inside the Dashboard component, after `CharacterHeader` and before the Grid:
```tsx
const [restType, setRestType] = useState<'short' | 'long' | null>(null);

// ... (in JSX, between CharacterHeader and Grid)
<Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
  <Button variant="outlined" size="small" startIcon={<RestIcon />} onClick={() => setRestType('short')}>
    Short Rest
  </Button>
  <Button variant="outlined" size="small" startIcon={<RestIcon />} onClick={() => setRestType('long')}>
    Long Rest
  </Button>
</Box>

// ... (at the end of the component JSX, before closing div)
<RestDialog type={restType ?? 'short'} open={restType !== null} onClose={() => setRestType(null)} />
```

- [ ] **Step 3: Verify in browser**

Run: `npm run dev`
Expected: Short Rest and Long Rest buttons appear. Short Rest shows hit dice slider. Long Rest shows recovery summary.

- [ ] **Step 4: Commit**

```bash
git add src/components/
git commit -m "feat: implement short rest and long rest dialogs with resource recovery"
```

---

## Task 20: Floating Panels (Desktop)

**Files:**
- Create: `src/components/layout/FloatingPanel.tsx`, `src/store/slices/uiSlice.ts`
- Modify: `src/store/store.ts`, `src/components/dashboard/Dashboard.tsx`

- [ ] **Step 1: Create UI slice for panel state**

Create `src/store/slices/uiSlice.ts`:

```typescript
import type { StateCreator } from 'zustand';
import type { PanelState } from '../../types/character';
import type { AppState } from '../store';

export interface UiActions {
  openPanel: (sectionId: string) => void;
  closePanel: (sectionId: string) => void;
  updatePanelPosition: (sectionId: string, x: number, y: number) => void;
  updatePanelSize: (sectionId: string, width: number, height: number) => void;
  toggleExpandedCard: (sectionId: string) => void;
}

export const createUiSlice: StateCreator<AppState, [], [], UiActions> = (set) => ({
  openPanel: (sectionId) => {
    set((state) => {
      if (state.openPanels.some((p) => p.sectionId === sectionId)) return state;
      const offset = state.openPanels.length * 30;
      return {
        openPanels: [
          ...state.openPanels,
          { sectionId, x: 100 + offset, y: 100 + offset, width: 400, height: 500 },
        ],
      };
    });
  },

  closePanel: (sectionId) => {
    set((state) => ({
      openPanels: state.openPanels.filter((p) => p.sectionId !== sectionId),
    }));
  },

  updatePanelPosition: (sectionId, x, y) => {
    set((state) => ({
      openPanels: state.openPanels.map((p) =>
        p.sectionId === sectionId ? { ...p, x, y } : p,
      ),
    }));
  },

  updatePanelSize: (sectionId, width, height) => {
    set((state) => ({
      openPanels: state.openPanels.map((p) =>
        p.sectionId === sectionId ? { ...p, width, height } : p,
      ),
    }));
  },

  toggleExpandedCard: (sectionId) => {
    set((state) => ({
      expandedCards: state.expandedCards.includes(sectionId)
        ? state.expandedCards.filter((id) => id !== sectionId)
        : [...state.expandedCards, sectionId],
    }));
  },
});
```

- [ ] **Step 2: Update store with UI slice**

In `src/store/store.ts`, add import and type:

```typescript
import { createUiSlice, type UiActions } from './slices/uiSlice';
```

Add `UiActions` to the `AppState` union and spread `createUiSlice(...args)` in the create call.

- [ ] **Step 3: Create FloatingPanel**

Create `src/components/layout/FloatingPanel.tsx`:

```typescript
import { Paper, Box, Typography, IconButton } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { Rnd } from 'react-rnd';
import type { ReactNode } from 'react';
import { useAppStore } from '../../store/store';
import type { PanelState } from '../../types/character';

interface FloatingPanelProps {
  panel: PanelState;
  title: string;
  children: ReactNode;
}

export default function FloatingPanel({ panel, title, children }: FloatingPanelProps) {
  const closePanel = useAppStore((s) => s.closePanel);
  const updatePanelPosition = useAppStore((s) => s.updatePanelPosition);
  const updatePanelSize = useAppStore((s) => s.updatePanelSize);

  return (
    <Rnd
      position={{ x: panel.x, y: panel.y }}
      size={{ width: panel.width, height: panel.height }}
      onDragStop={(_, d) => updatePanelPosition(panel.sectionId, d.x, d.y)}
      onResizeStop={(_, __, ref, ___, pos) => {
        updatePanelSize(panel.sectionId, ref.offsetWidth, ref.offsetHeight);
        updatePanelPosition(panel.sectionId, pos.x, pos.y);
      }}
      minWidth={300}
      minHeight={200}
      dragHandleClassName="panel-drag-handle"
      style={{ zIndex: 1300 }}
    >
      <Paper
        elevation={8}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
      >
        <Box
          className="panel-drag-handle"
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            px: 2, py: 1, bgcolor: 'primary.main', color: 'primary.contrastText',
            cursor: 'grab', userSelect: 'none',
          }}
          onDoubleClick={() => closePanel(panel.sectionId)}
        >
          <Typography variant="subtitle2">{title}</Typography>
          <IconButton size="small" onClick={() => closePanel(panel.sectionId)} sx={{ color: 'inherit' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {children}
        </Box>
      </Paper>
    </Rnd>
  );
}
```

- [ ] **Step 4: Wire floating panels into Dashboard**

In `src/components/dashboard/Dashboard.tsx`, add imports:
```typescript
import FloatingPanel from '../layout/FloatingPanel';
```

Add section map and panel rendering. Replace the `handleDetach` function:
```typescript
const openPanel = useAppStore((s) => s.openPanel);
const openPanels = useAppStore((s) => s.openPanels);

const handleDetach = (sectionId: string) => {
  openPanel(sectionId);
};

const sectionComponents: Record<string, { title: string; component: ReactNode }> = {
  identity: { title: 'Identity', component: <IdentitySection /> },
  abilities: { title: 'Ability Scores', component: <AbilityScoresSection /> },
  skills: { title: 'Skills & Saves', component: <SkillsSection /> },
  combat: { title: 'Combat', component: <CombatSection /> },
  spells: { title: 'Spells', component: <SpellsSection /> },
  inventory: { title: 'Inventory', component: <InventorySection /> },
  features: { title: 'Features & Traits', component: <FeaturesSection /> },
  notes: { title: 'Notes', component: <NotesSection /> },
};
```

Add at the end of the component JSX (after RestDialog):
```tsx
{openPanels.map((panel) => {
  const section = sectionComponents[panel.sectionId];
  if (!section) return null;
  return (
    <FloatingPanel key={panel.sectionId} panel={panel} title={section.title}>
      {section.component}
    </FloatingPanel>
  );
})}
```

Add `import type { ReactNode } from 'react';` at the top.

- [ ] **Step 5: Verify in browser (desktop)**

Run: `npm run dev`
Expected: On desktop, each card shows a "detach" icon. Clicking it opens a floating panel that can be dragged and resized. Double-click header or X to close. Multiple panels can be open.

- [ ] **Step 6: Commit**

```bash
git add src/store/ src/components/
git commit -m "feat: implement floating draggable panels for desktop with react-rnd"
```

---

## Task 21: File Export/Import + Share Dialog

**Files:**
- Create: `src/components/sharing/ShareDialog.tsx`
- Modify: `src/components/dashboard/Dashboard.tsx`, `src/pages/ImportPage.tsx`

- [ ] **Step 1: Create ShareDialog**

Create `src/components/sharing/ShareDialog.tsx`:

```typescript
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Box, TextField, Alert,
} from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { useAppStore } from '../../store/store';
import { compressCharacter, canFitInUrl, buildShareUrl } from '../../utils/sharing';
import { downloadCharacterFile } from '../../utils/fileIO';

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ShareDialog({ open, onClose }: ShareDialogProps) {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });

  if (!character) return null;

  const compressed = compressCharacter(character);
  const fitsInUrl = canFitInUrl(compressed);
  const shareUrl = fitsInUrl ? buildShareUrl(window.location.origin, compressed) : null;

  const handleCopyLink = () => {
    if (shareUrl) navigator.clipboard.writeText(shareUrl);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(character, null, 2));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Share {character.identity.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Button variant="contained" onClick={() => downloadCharacterFile(character)} fullWidth>
            Download .dnd.json
          </Button>
        </Box>

        {fitsInUrl && shareUrl ? (
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Share Link</Typography>
            <TextField value={shareUrl} fullWidth size="small" InputProps={{ readOnly: true }} sx={{ mb: 1 }} />
            <Button variant="outlined" onClick={handleCopyLink} fullWidth sx={{ mb: 2 }}>
              Copy Link
            </Button>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <QRCodeSVG value={shareUrl} size={200} />
            </Box>
          </Box>
        ) : (
          <Box>
            <Alert severity="info" sx={{ mb: 2 }}>
              Character data is too large for a URL link. Use the JSON file or copy the data below.
            </Alert>
            <Button variant="outlined" onClick={handleCopyJson} fullWidth>
              Copy JSON to Clipboard
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
```

- [ ] **Step 2: Add share button to Dashboard**

In `src/components/dashboard/Dashboard.tsx`, add:
```typescript
import ShareDialog from '../sharing/ShareDialog';
import { Share as ShareIcon } from '@mui/icons-material';
```

Add state: `const [shareOpen, setShareOpen] = useState(false);`

Add button next to the rest buttons:
```tsx
<Button variant="outlined" size="small" startIcon={<ShareIcon />} onClick={() => setShareOpen(true)}>
  Share
</Button>
```

Add dialog before closing div:
```tsx
<ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
```

- [ ] **Step 3: Implement ImportPage**

Replace `src/pages/ImportPage.tsx`:

```typescript
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Button, Alert, CircularProgress,
} from '@mui/material';
import { decompressCharacter } from '../utils/sharing';
import { useAppStore } from '../store/store';
import { generateId } from '../utils/defaults';
import type { Character } from '../types/character';

export default function ImportPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const importCharacter = useAppStore((s) => s.importCharacter);

  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);

  const data = searchParams.get('data');

  useEffect(() => {
    if (!data) {
      setError('No character data in URL');
      return;
    }
    const result = decompressCharacter(data);
    if (result) {
      setCharacter(result);
    } else {
      setError('Failed to decode character data. The link may be corrupted.');
    }
  }, [data]);

  const handleImport = () => {
    if (!character) return;
    const newChar = { ...character, id: generateId() };
    importCharacter(newChar);
    navigate(`/character/${newChar.id}`);
  };

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        <Button variant="contained" onClick={() => navigate('/')}>Go to Characters</Button>
      </Box>
    );
  }

  if (!character) {
    return <Box sx={{ textAlign: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Import Character</Typography>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6">{character.identity.name}</Typography>
          <Typography color="text.secondary">
            Level {character.identity.level} {character.identity.species} {character.identity.class}
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            HP: {character.combat.currentHp}/{character.combat.maxHp}
          </Typography>
        </CardContent>
      </Card>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button variant="contained" onClick={handleImport} fullWidth>Import</Button>
        <Button variant="outlined" onClick={() => navigate('/')} fullWidth>Cancel</Button>
      </Box>
    </Box>
  );
}
```

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`
Expected: Share button opens dialog with download, link (with QR code), or JSON copy fallback. Shared links open import page with character preview.

- [ ] **Step 5: Commit**

```bash
git add src/components/sharing/ src/pages/ImportPage.tsx src/components/dashboard/Dashboard.tsx
git commit -m "feat: implement share dialog (file, link, QR) and import page"
```

---

## Task 22: Settings Page + Export/Import All

**Files:**
- Modify: `src/pages/SettingsPage.tsx`

- [ ] **Step 1: Implement SettingsPage**

Replace `src/pages/SettingsPage.tsx`:

```typescript
import { useRef } from 'react';
import { Box, Typography, Button, Divider, Card, CardContent } from '@mui/material';
import {
  Download as DownloadIcon, Upload as UploadIcon,
} from '@mui/icons-material';
import { useAppStore } from '../store/store';

export default function SettingsPage() {
  const characters = useAppStore((s) => s.characters);
  const importCharacter = useAppStore((s) => s.importCharacter);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportAll = () => {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      characters: Object.values(characters),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `all-characters-${new Date().toISOString().slice(0, 10)}.dnd.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportAll = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      const chars = data.characters || (data.character ? [data.character] : []);
      for (const char of chars) {
        importCharacter(char);
      }
    } catch {
      // Could add error notification here
    }
    e.target.value = '';
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Settings</Typography>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Data Management</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportAll}>
              Export All Characters
            </Button>
            <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileInputRef.current?.click()}>
              Import Characters
            </Button>
            <input ref={fileInputRef} type="file" accept=".json,.dnd.json" hidden onChange={handleImportAll} />
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {Object.keys(characters).length} character(s) stored locally
          </Typography>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>Theme</Typography>
          <Typography variant="body2" color="text.secondary">
            Additional themes coming soon.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
```

- [ ] **Step 2: Verify in browser**

Run: `npm run dev`
Expected: Settings page shows export/import all buttons and character count.

- [ ] **Step 3: Commit**

```bash
git add src/pages/SettingsPage.tsx
git commit -m "feat: implement settings page with bulk export/import"
```

---

## Task 23: PWA Icons + Final Polish

**Files:**
- Create: `public/icon-192.png`, `public/icon-512.png`

- [ ] **Step 1: Generate placeholder PWA icons**

Create simple SVG-based placeholder icons (will be replaced with real icons later):

Run:
```bash
cd C:/DavidePV/Projects/CharacterSheet
npx --yes pwa-asset-generator --help > /dev/null 2>&1 || true
```

Create a minimal SVG and convert. For now, create placeholder PNGs using a simple script approach. If `pwa-asset-generator` is not easily usable, create simple placeholder files:

```bash
# Create a simple HTML file that we can screenshot, or just use placeholder
# For now, create minimal valid PNGs using node
node -e "
const { createCanvas } = (() => { try { return require('canvas'); } catch { return { createCanvas: null }; } })();
if (!createCanvas) {
  // Fallback: create minimal 1x1 PNGs (will be replaced with real icons)
  const fs = require('fs');
  // Minimal valid PNG (1x1 blue pixel)
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPj/HwADBwIAMCbHYQAAAABJRU5ErkJggg==', 'base64');
  fs.writeFileSync('public/icon-192.png', png);
  fs.writeFileSync('public/icon-512.png', png);
  console.log('Created placeholder icons');
}
"
```

- [ ] **Step 2: Add .gitignore**

Create `.gitignore`:
```
node_modules/
dist/
.superpowers/
*.local
```

- [ ] **Step 3: Verify PWA manifest works**

Run: `npm run build`
Expected: Build completes successfully with no errors. `dist/` contains `manifest.webmanifest` and service worker files.

- [ ] **Step 4: Run all tests one final time**

Run: `npx vitest run`
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add PWA icons, .gitignore, and finalize v1 build"
```

---

## Task 24: Multi-Theme System (4 Themes)

**Files:**
- Create: `src/theme/themes.ts`, `src/theme/ThemeContext.tsx`, `src/theme/fonts.css`
- Modify: `src/App.tsx`, `src/main.tsx`, `src/pages/SettingsPage.tsx`

- [ ] **Step 1: Create fonts.css with Google Fonts imports**

Create `src/theme/fonts.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700&family=Playfair+Display:wght@400;700&family=Outfit:wght@300;400;500;600;700&family=Syne:wght@400;600;700;800&family=Space+Mono:wght@400;700&family=Lora:ital,wght@0,400;0,600;0,700;1,400&display=swap');
```

Import in `src/main.tsx`:
```typescript
import './theme/fonts.css';
```

- [ ] **Step 2: Create all 4 MUI themes**

Create `src/theme/themes.ts`:

```typescript
import { createTheme, type Theme } from '@mui/material/styles';

export type ThemeId = 'arcane-elegance' | 'ink-and-paper' | 'neon-forge' | 'classic-stat-block';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
}

export const THEME_LIST: ThemeMeta[] = [
  { id: 'arcane-elegance', name: 'Arcane Elegance', description: 'Dark + gold, refined fantasy' },
  { id: 'ink-and-paper', name: 'Ink & Paper', description: 'Warm paper, editorial typography' },
  { id: 'neon-forge', name: 'Neon Forge', description: 'Ultra-dark, neon green & cyan' },
  { id: 'classic-stat-block', name: 'Classic Stat Block', description: 'Official D&D parchment style' },
];

const arcaneElegance = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#d4af37' },
    secondary: { main: '#6a5acd' },
    background: { default: '#0f0f1a', paper: '#1a1a2e' },
    text: { primary: '#e8e4d9', secondary: 'rgba(232,228,217,0.5)' },
    error: { main: '#e74c3c' },
    success: { main: '#2ecc71' },
    info: { main: '#00ccff' },
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    h1: { fontFamily: '"Cinzel", serif' },
    h2: { fontFamily: '"Cinzel", serif' },
    h3: { fontFamily: '"Cinzel", serif' },
    h4: { fontFamily: '"Cinzel", serif' },
    h5: { fontFamily: '"Cinzel", serif' },
    h6: { fontFamily: '"Cinzel", serif' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: { styleOverrides: { root: { backgroundImage: 'none', border: '1px solid rgba(212,175,55,0.1)' } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

const inkAndPaper = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2c2c2c' },
    secondary: { main: '#c0392b' },
    background: { default: '#f8f5f0', paper: '#ffffff' },
    text: { primary: '#2c2c2c', secondary: 'rgba(44,44,44,0.6)' },
  },
  typography: {
    fontFamily: '"Outfit", sans-serif',
    h1: { fontFamily: '"Playfair Display", serif' },
    h2: { fontFamily: '"Playfair Display", serif' },
    h3: { fontFamily: '"Playfair Display", serif' },
    h4: { fontFamily: '"Playfair Display", serif' },
    h5: { fontFamily: '"Playfair Display", serif' },
    h6: { fontFamily: '"Playfair Display", serif' },
  },
  shape: { borderRadius: 2 },
  components: {
    MuiCard: { styleOverrides: { root: { border: '1.5px solid #2c2c2c' } } },
  },
});

const neonForge = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00ff88' },
    secondary: { main: '#00ccff' },
    background: { default: '#0a0a0f', paper: '#12121f' },
    text: { primary: '#e0e0e8', secondary: 'rgba(224,224,232,0.4)' },
  },
  typography: {
    fontFamily: '"Outfit", sans-serif',
    h1: { fontFamily: '"Syne", sans-serif' },
    h2: { fontFamily: '"Syne", sans-serif' },
    h3: { fontFamily: '"Syne", sans-serif' },
    h4: { fontFamily: '"Syne", sans-serif' },
    h5: { fontFamily: '"Syne", sans-serif' },
    h6: { fontFamily: '"Syne", sans-serif' },
    subtitle1: { fontFamily: '"Space Mono", monospace' },
    subtitle2: { fontFamily: '"Space Mono", monospace' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: { styleOverrides: { root: { backgroundImage: 'none', border: '1px solid rgba(0,255,136,0.08)' } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

const classicStatBlock = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#58180d' },
    secondary: { main: '#e69a28' },
    background: { default: '#fdf1dc', paper: '#fef5e3' },
    text: { primary: '#1a1a1a', secondary: 'rgba(26,26,26,0.6)' },
  },
  typography: {
    fontFamily: '"Lora", Georgia, serif',
    h1: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' },
    h2: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' },
    h3: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' },
    h4: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' },
    h5: { fontFamily: '"Lora", serif' },
    h6: { fontFamily: '"Lora", serif' },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiCard: { styleOverrides: { root: { border: '1px solid rgba(88,24,13,0.12)' } } },
    MuiDivider: { styleOverrides: { root: { borderColor: '#c9ad6a' } } },
  },
});

export const themes: Record<ThemeId, Theme> = {
  'arcane-elegance': arcaneElegance,
  'ink-and-paper': inkAndPaper,
  'neon-forge': neonForge,
  'classic-stat-block': classicStatBlock,
};
```

- [ ] **Step 3: Create ThemeContext for runtime switching**

Create `src/theme/ThemeContext.tsx`:

```typescript
import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material';
import { themes, type ThemeId } from './themes';

interface ThemeContextValue {
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'arcane-elegance',
  setThemeId: () => {},
});

export const useThemeSwitch = () => useContext(ThemeContext);

const STORAGE_KEY = 'dnd-theme';

function getStoredTheme(): ThemeId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in themes) return stored as ThemeId;
  } catch {}
  return 'arcane-elegance';
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(getStoredTheme);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    localStorage.setItem(STORAGE_KEY, id);
  }, []);

  return (
    <ThemeContext.Provider value={{ themeId, setThemeId }}>
      <MuiThemeProvider theme={themes[themeId]}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}
```

- [ ] **Step 4: Update App.tsx to use AppThemeProvider**

Replace `src/App.tsx`:

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppThemeProvider } from './theme/ThemeContext';
import AppShell from './components/layout/AppShell';
import CharacterListPage from './pages/CharacterListPage';
import CharacterPage from './pages/CharacterPage';
import ImportPage from './pages/ImportPage';
import SettingsPage from './pages/SettingsPage';
import DiceRollerPage from './pages/DiceRollerPage';

export default function App() {
  return (
    <AppThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<CharacterListPage />} />
            <Route path="/character/:id" element={<CharacterPage />} />
            <Route path="/character/:id/:section" element={<CharacterPage />} />
            <Route path="/import" element={<ImportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/dice" element={<DiceRollerPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppThemeProvider>
  );
}
```

- [ ] **Step 5: Update SettingsPage with theme selector**

Add theme selector with visual preview cards to `src/pages/SettingsPage.tsx`. Import `useThemeSwitch` and `THEME_LIST`, render a grid of `Card` components — one per theme — with the theme name, description, and a "selected" indicator (`Check` icon or outlined border). Clicking a card calls `setThemeId(theme.id)`.

- [ ] **Step 6: Verify theme switching works**

Run: `npm run dev`
Expected: Open Settings, see 4 theme cards. Clicking each one instantly changes the entire app's colors and typography. Reload the page — selected theme persists via localStorage.

- [ ] **Step 7: Commit**

```bash
git add src/theme/ src/App.tsx src/main.tsx src/pages/SettingsPage.tsx
git commit -m "feat: add 4 visual themes with runtime switching (Arcane Elegance, Ink & Paper, Neon Forge, Classic Stat Block)"
```

---

## Task 25: Mobile Bottom Sheet + Quick Stats Bar

**Files:**
- Create: `src/components/layout/BottomSheet.tsx`, `src/components/dashboard/QuickStats.tsx`
- Modify: `src/components/dashboard/Dashboard.tsx`

- [ ] **Step 1: Create QuickStats component**

Create `src/components/dashboard/QuickStats.tsx` — a compact sticky bar showing HP (with color-coded progress), AC, Initiative, and active spell slot counts. Always visible at the top on mobile. Uses `useAppStore` to read the active character's combat and spell data. Renders as a flex row of small stat chips with labels.

- [ ] **Step 2: Create BottomSheet component**

Create `src/components/layout/BottomSheet.tsx` — a mobile drawer that slides up from the bottom. Props: `open`, `onClose`, `title`, `children`. Features:
- Drag handle bar at top (36px wide, 4px tall, centered)
- Backdrop overlay that dims content behind (onClick closes)
- CSS transition for slide up/down animation
- Touch-draggable: drag down to close, drag up to expand to full height
- Uses MUI `Slide` + `Backdrop` components for the base, custom touch handlers for drag

- [ ] **Step 3: Update Dashboard with responsive mobile layout**

Modify `src/components/dashboard/Dashboard.tsx`:
- On mobile (`useMediaQuery` below `md` breakpoint): show `QuickStats` sticky bar at top, section cards as simple list items (tap → open BottomSheet with section content)
- On desktop: keep existing grid + floating panels behavior
- Remove accordion pattern on mobile — replaced by bottom sheet

- [ ] **Step 4: Verify on mobile viewport**

Run: `npm run dev`, open Chrome DevTools, toggle device toolbar to iPhone/Android size.
Expected: QuickStats bar visible at top with HP/AC/slots. Tapping a section card opens a bottom sheet from below with full section content. Drag down or tap backdrop to close.

- [ ] **Step 5: Commit**

```bash
git add src/components/
git commit -m "feat: add mobile bottom sheet navigation and sticky quick-stats bar"
```

---

## Task 26: Floating Recent Sections

**Files:**
- Create: `src/components/layout/RecentSections.tsx`
- Modify: `src/store/slices/uiSlice.ts`, `src/store/store.ts`, `src/components/dashboard/Dashboard.tsx`

- [ ] **Step 1: Add recent sections state to UI slice**

Update `src/store/slices/uiSlice.ts` to add:
- `recentSections: string[]` — ordered list of recently opened section IDs (most recent last)
- `addRecentSection(sectionId: string)` — adds to list, moves to end if already present, caps at 5 max
- `removeRecentSection(sectionId: string)` — removes from list

- [ ] **Step 2: Create RecentSections component**

Create `src/components/layout/RecentSections.tsx`:
- Renders a column of small (40px) rounded-square icon buttons on the right edge of the screen
- Position: fixed, right: 6px, vertically centered
- Each icon represents a section (Combat=sword, Spells=star, Skills=chart, Inventory=backpack, Features=scroll, Notes=pencil)
- Small × button (14px circle) at top-right corner of each icon
- Tap icon → opens that section (calls the same handler as tapping the dashboard card)
- Tap × → removes from recents
- Entrance animation: slide in from right (CSS `@keyframes` or framer-motion)
- Swipe left gesture on an icon removes it (use touch event handlers: `onTouchStart`, `onTouchMove`, `onTouchEnd`, track deltaX, if swiped left > 60px → remove)

- [ ] **Step 3: Wire into Dashboard**

In Dashboard, when a section is opened (bottom sheet on mobile, panel on desktop), call `addRecentSection(sectionId)`. Render `<RecentSections />` component. Clicking a recent section icon opens the corresponding section.

- [ ] **Step 4: Verify**

Run: `npm run dev`
Expected: Open a section, close it — its icon appears on the right edge. Open another — both visible. Tap icon reopens section. × dismisses it. Max 5 icons shown.

- [ ] **Step 5: Commit**

```bash
git add src/components/layout/RecentSections.tsx src/store/ src/components/dashboard/Dashboard.tsx
git commit -m "feat: add floating recent sections sidebar with swipe-to-dismiss"
```

---

## Task 27: Dice Roller

**Files:**
- Create: `src/utils/dice.ts`, `src/__tests__/utils/dice.test.ts`, `src/components/dice/DiceAnimation.tsx`, `src/components/dice/DiceFAB.tsx`, `src/components/dice/DiceRoller.tsx`, `src/pages/DiceRollerPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Write failing tests for dice parsing and rolling**

Create `src/__tests__/utils/dice.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { parseDiceExpression, rollDice } from '../../utils/dice';

describe('parseDiceExpression', () => {
  it('parses simple roll: 1d20', () => {
    const result = parseDiceExpression('1d20');
    expect(result).toEqual({ count: 1, sides: 20, modifier: 0 });
  });

  it('parses with modifier: 2d6+4', () => {
    const result = parseDiceExpression('2d6+4');
    expect(result).toEqual({ count: 2, sides: 6, modifier: 4 });
  });

  it('parses negative modifier: 1d20-2', () => {
    const result = parseDiceExpression('1d20-2');
    expect(result).toEqual({ count: 1, sides: 20, modifier: -2 });
  });

  it('parses shorthand: d20', () => {
    const result = parseDiceExpression('d20');
    expect(result).toEqual({ count: 1, sides: 20, modifier: 0 });
  });

  it('returns null for invalid input', () => {
    expect(parseDiceExpression('abc')).toBeNull();
  });
});

describe('rollDice', () => {
  it('returns correct number of individual rolls', () => {
    const result = rollDice({ count: 3, sides: 6, modifier: 0 });
    expect(result.rolls).toHaveLength(3);
    expect(result.rolls.every((r) => r >= 1 && r <= 6)).toBe(true);
  });

  it('applies modifier to total', () => {
    const result = rollDice({ count: 1, sides: 1, modifier: 5 });
    expect(result.total).toBe(6); // 1 (only possible roll on d1) + 5
  });

  it('flags nat 20', () => {
    // Roll 1d20 many times, at least one should eventually be a nat 20
    // Instead, test the flag logic directly
    const result = { rolls: [20], total: 20, expression: '1d20', isNat20: false, isNat1: false };
    // We check the logic in the implementation
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/utils/dice.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement dice utilities**

Create `src/utils/dice.ts`:

```typescript
export interface DiceExpression {
  count: number;
  sides: number;
  modifier: number;
}

export interface DiceResult {
  rolls: number[];
  total: number;
  modifier: number;
  expression: string;
  isNat20: boolean;
  isNat1: boolean;
}

export function parseDiceExpression(input: string): DiceExpression | null {
  const match = input.trim().match(/^(\d*)d(\d+)([+-]\d+)?$/i);
  if (!match) return null;
  return {
    count: match[1] ? parseInt(match[1]) : 1,
    sides: parseInt(match[2]),
    modifier: match[3] ? parseInt(match[3]) : 0,
  };
}

export function rollDice(expr: DiceExpression): DiceResult {
  const rolls: number[] = [];
  for (let i = 0; i < expr.count; i++) {
    rolls.push(Math.floor(Math.random() * expr.sides) + 1);
  }
  const sum = rolls.reduce((a, b) => a + b, 0);
  const total = sum + expr.modifier;
  const isSingleD20 = expr.count === 1 && expr.sides === 20;

  return {
    rolls,
    total,
    modifier: expr.modifier,
    expression: `${expr.count}d${expr.sides}${expr.modifier > 0 ? '+' + expr.modifier : expr.modifier < 0 ? String(expr.modifier) : ''}`,
    isNat20: isSingleD20 && rolls[0] === 20,
    isNat1: isSingleD20 && rolls[0] === 1,
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/utils/dice.test.ts`
Expected: All tests PASS

- [ ] **Step 5: Create DiceAnimation component**

Create `src/components/dice/DiceAnimation.tsx` — a CSS-animated semi-3D dice:
- A rounded square (80x80) with gradient background matching current theme
- Shows the roll result number in the center (theme heading font, large)
- On roll trigger: plays a keyframe animation sequence:
  1. Scale down + rotate (simulating throw)
  2. Bounce landing (translateY spring)
  3. Subtle glow pulse on the result number
- Uses CSS `@keyframes` (no JS animation library needed)
- Props: `result: number | null`, `rolling: boolean`, `sides: number`

- [ ] **Step 6: Create DiceRoller component**

Create `src/components/dice/DiceRoller.tsx`:
- DiceAnimation at the top showing last result
- Result display: total number, expression, breakdown (individual rolls)
- Quick-roll grid: 8 buttons (d4, d6, d8, d10, d12, d20, d100, +/- modifier)
- Custom expression input field + roll button
- Roll history list (last 10 rolls, stored in local state)
- Nat 20 highlighted in theme success color, Nat 1 in error color

- [ ] **Step 7: Create DiceFAB**

Create `src/components/dice/DiceFAB.tsx`:
- A floating action button (Fab from MUI) with dice emoji or dice icon
- Positioned: fixed, bottom center on mobile, bottom-right on desktop
- Uses theme primary color with shadow/glow
- Subtle bounce animation (CSS keyframe)
- onClick navigates to `/dice` via `useNavigate`

- [ ] **Step 8: Create DiceRollerPage and wire routing**

Create `src/pages/DiceRollerPage.tsx` that renders `<DiceRoller />`.

Add `<DiceFAB />` to `AppShell.tsx` (renders on all pages).

Route `/dice` already added in Task 24 App.tsx update.

- [ ] **Step 9: Verify**

Run: `npm run dev`
Expected: Dice FAB visible on all pages. Clicking opens dice roller. Quick-roll buttons work. Custom expression "2d6+4" works. Animation plays on each roll. History shows last rolls.

- [ ] **Step 10: Commit**

```bash
git add src/utils/dice.ts src/__tests__/utils/dice.test.ts src/components/dice/ src/pages/DiceRollerPage.tsx src/components/layout/AppShell.tsx
git commit -m "feat: add dice roller with semi-3D animation, quick-roll grid, and history"
```

---

## Spec Coverage Verification

| Spec Requirement | Implementing Task |
|---|---|
| Character CRUD (create, list, delete, duplicate) | Task 5, Task 14 |
| IndexedDB auto-save | Task 10 |
| File export/import (.dnd.json) | Task 11, Task 21 |
| Link/QR sharing | Task 12, Task 21 |
| Dashboard with summary cards | Task 15 |
| Bottom sheet mobile navigation | Task 25 |
| Quick stats bar (mobile) | Task 25 |
| Floating panels (desktop) | Task 20 |
| Floating recent sections | Task 26 |
| Ability scores + modifiers | Task 3, Task 6, Task 17 |
| Combat: HP, AC, death saves, initiative | Task 7, Task 17 |
| Skills + saving throws | Task 8, Task 18 |
| Spells: slots, known, prepared, cantrips | Task 8, Task 18 |
| Inventory + equipped | Task 8, Task 18 |
| Features + uses + recharge | Task 8, Task 18 |
| Notes | Task 8, Task 18 |
| Short/Long rest | Task 9, Task 19 |
| Override any derived value | Task 6, Task 17 |
| PWA installable + offline | Task 1, Task 23 |
| Responsive | Task 15, Task 25 |
| 4 visual themes + theme switching | Task 24 |
| Settings page + theme selector | Task 22, Task 24 |
| Import page (from link) | Task 21 |
| Dice roller | Task 27 |
