# D&D 2024 Character Sheet — Web App Design Spec

## Overview

All-in-one web application for creating and managing D&D 2024 edition character sheets. Frontend-only (no backend), accessible from any device via browser, with optional PWA installation for mobile. Data persisted locally in IndexedDB with JSON file export/import and link/QR sharing.

## Tech Stack

| Component | Choice | Rationale |
|---|---|---|
| Build tool | Vite + React + vite-plugin-pwa | Fast dev, PWA support, lightweight |
| Language | TypeScript | Type safety for complex D&D data model |
| State management | Zustand (monolith store with slices) | Persist middleware for IndexedDB, minimal API, good cross-slice support |
| UI Library | MUI (Material UI) | Mature components, robust theming (ThemeProvider), accessible |
| Floating panels | react-rnd | Drag + resize for desktop detachable panels |
| Routing | React Router | Standard, supports deep linking and lazy loading |
| Persistence | IndexedDB via Zustand persist + idb-keyval | Auto-save, no user action needed |
| Compression | lz-string | URL-safe compression for link sharing |
| QR Code | qrcode.react | QR generation from share URL |

## Data Model

### Character

#### Identity
- `name`: string
- `level`: number
- `species`: string (2024 terminology)
- `class`: string
- `subclass`: string
- `background`: string
- `origin`: string
- `alignment`: string
- `appearance`: string (free text)
- `image`: string | null (base64, optional)

#### Ability Scores
- `abilityScores`: `{ str, dex, con, int, wis, cha }` — each a number (base value)
- Modifiers: **derived** as `Math.floor((score - 10) / 2)`
- Proficiency bonus: **derived** from level as `Math.floor((level - 1) / 4) + 2`
- Each derived value supports override: `{ isOverridden: boolean, overrideValue: number }`

#### Combat
- `maxHp`: number (calculated from class hit die + CON modifier per level, with override)
- `currentHp`: number
- `tempHp`: number
- `armorClass`: derived from equipment + DEX modifier + spells/features, with override
- `speed`: number (with override)
- `initiativeBonus`: derived from DEX modifier, with override
- `deathSaves`: `{ successes: number, failures: number }` — reset when HP > 0
- `hitDice`: `{ total: number, used: number, dieType: string }` per class

#### Skills & Saving Throws
- `skills`: array of 18 skills, each: `{ name, ability, isProficient, isExpertise, overrideBonus? }`
- Bonus: **derived** as ability modifier + (proficiency if proficient) + (proficiency again if expertise)
- `savingThrows`: 6 entries, each: `{ ability, isProficient, overrideBonus? }`

#### Spells
- `spellSlots`: array per spell level (1-9): `{ level, max, used }`
- `knownSpells`: `{ id, name, level, school, castingTime, range, duration, description, source }[]`
- `preparedSpellIds`: string[] (subset of knownSpells IDs)
- `cantrips`: separate list (unlimited, always prepared)
- Spell save DC: **derived** as 8 + proficiency + spellcasting ability modifier
- Spell attack bonus: **derived** as proficiency + spellcasting ability modifier

#### Inventory
- `items`: `{ id, name, quantity, weight, equipped, description, type }[]`
- `type`: "weapon" | "armor" | "shield" | "gear" | "consumable" | "other"
- Carrying capacity: **derived** as STR score * 15
- Total weight: **derived** sum of (quantity * weight) per item
- Equipped armor/shield affects AC calculation

#### Features & Traits
- `features`: `{ id, name, source, description, usesMax?, usesRemaining?, rechargeOn? }[]`
- `source`: "class" | "species" | "feat" | "background" | "other"
- `rechargeOn`: "short" | "long" | "dawn" | null

#### Notes
- `notes`: `{ id, title, content }[]` — free text notes

### File Format

Extension: `.dnd.json`

```json
{
  "version": "1.0",
  "exportedAt": "ISO-8601 timestamp",
  "character": { ... full character object ... }
}
```

Version field enables future data model migrations.

## Architecture

### Routing

| Route | View |
|---|---|
| `/` | Character list (cards per character, create/import buttons) |
| `/character/:id` | Character dashboard (main view) |
| `/character/:id/:section` | Deep link to specific section |
| `/import?data=...` | Import from shared link (preview + confirm) |
| `/settings` | App settings (theme, global export/import) |

### Dashboard (Main Character View)

- **Fixed header**: name, level, class, HP bar
- **Card grid**: summary cards for Stats, Combat, Spells, Inventory, Features, Notes
- **Click card** → expands in-place as accordion (mobile) or opens as floating panel (desktop)
- **Responsive**: mobile cards become full-width vertical list, detail expands below the tapped card

### Floating Panels (Desktop Only)

- Click "detach" icon on card to open as draggable/resizable panel (react-rnd)
- Multiple panels open simultaneously
- Position and size remembered in store (per session)
- Double-click panel title to re-attach to dashboard

### Zustand Store Structure

```
useCharacterStore
├── identitySlice    (name, class, level, species...)
├── abilitySlice     (scores, override modifiers)
├── combatSlice      (HP, AC, death saves, hit dice)
├── skillsSlice      (skills, saving throws, proficiencies)
├── spellsSlice      (slots, known, prepared, cantrips)
├── inventorySlice   (items, equipment)
├── featuresSlice    (traits, features with counters)
└── notesSlice       (free text notes)
```

Each slice exposes:
- **Actions**: takeDamage, healHp, castSpell, equipItem, shortRest, longRest, etc.
- **Derived values** as getters: getModifier, getAC, getSpellSaveDC, getSkillBonus, etc.

### Persistence Strategy

- Zustand persist middleware → IndexedDB (via `idb-keyval` storage adapter)
- Auto-save debounced at 300ms after last modification
- Each character is a separate IndexedDB record
- **Export**: serialize full character → JSON → download as `.dnd.json` file
- **Import**: upload `.dnd.json` → validate version/schema → create new IndexedDB record

### Sharing (Link / QR)

- Serialize character → JSON → compress with `lz-string` → base64 in URL
- Route `/import?data=<compressed>` reads, decompresses, validates, shows preview
- QR code generated with `qrcode.react` from the same URL
- Practical URL limit ~2000 chars — for very large sheets, fallback to "copy JSON to clipboard"

### Rest & Resource Recovery

**Short Rest:**
- Dialog to choose how many hit dice to spend
- Recover HP based on hit dice spent
- Reset features with `rechargeOn: "short"`

**Long Rest:**
- HP restored to maximum
- Recover half of total hit dice (rounded up)
- Reset all spell slots to max
- Reset features with `rechargeOn: "short"` and `"long"`

## Acceptance Criteria

### Character Management
- [ ] User can create a new character via free-form editing
- [ ] User can have multiple characters and switch between them from the list
- [ ] User can delete a character (with confirmation dialog)
- [ ] User can duplicate an existing character

### Saving & Persistence
- [ ] Every change auto-saves to IndexedDB (debounced 300ms)
- [ ] All data preserved on page reload
- [ ] User can export a character as `.dnd.json` file
- [ ] User can import a character from `.dnd.json` file
- [ ] Files with different `version` are migrated automatically or rejected with clear message

### Sharing
- [ ] User can generate a share link with compressed data in URL
- [ ] User can generate a QR code for the same link
- [ ] Opening the link shows character preview with import option
- [ ] If data exceeds URL limit, app shows "copy JSON" fallback

### Dashboard & Navigation
- [ ] Dashboard shows summary cards for each character section
- [ ] Click on card opens detail inline
- [ ] Desktop: option to detach detail as floating draggable/resizable panel
- [ ] Multiple floating panels open simultaneously
- [ ] Mobile: responsive layout, full-width cards, inline detail (no floating panels)

### Ability Scores & Skills
- [ ] 6 ability scores editable
- [ ] Modifiers auto-calculated from scores
- [ ] Proficiency bonus auto-calculated from level
- [ ] Every derived value can be manually overridden
- [ ] 18 skills with proficiency/expertise toggle, auto-calculated bonus
- [ ] 6 saving throws with proficiency toggle

### Combat & HP Tracking
- [ ] Current HP editable with +/- (damage and healing)
- [ ] Temporary HP managed separately
- [ ] AC auto-calculated from equipment + DEX + features, with override
- [ ] Death Saving Throws tracker: 3 successes / 3 failures, auto-reset when HP > 0
- [ ] Initiative bonus auto-calculated

### Spell Management
- [ ] Spell slots per level with used/total counter
- [ ] Known spells list with toggle for prepared
- [ ] Cantrips separate (always available)
- [ ] "Cast spell" consumes appropriate level slot
- [ ] Spell save DC and spell attack bonus auto-calculated

### Features & Traits
- [ ] Feature list with name, source, description
- [ ] Features with limited uses: used/max counter
- [ ] `rechargeOn` field for automatic recovery on rest

### Inventory
- [ ] Item list with name, quantity, weight, type
- [ ] Equipped toggle for weapons/armor
- [ ] Total weight and carrying capacity auto-calculated
- [ ] Equipped equipment affects AC and combat stats

### Rest & Recovery
- [ ] Short Rest: dialog to choose hit dice to spend, recover HP, reset "short rest" features
- [ ] Long Rest: HP to max, recover half hit dice, reset all spell slots, reset "short" and "long" features

### PWA & Accessibility
- [ ] App installable on mobile (manifest, service worker, icon)
- [ ] Works offline after first load
- [ ] Accessible from any browser without installation
- [ ] Responsive: desktop, tablet, mobile

### Theming
- [ ] 4 themes available with theme selector in Settings
- [ ] Arcane Elegance as default (dark + gold, Cinzel + DM Sans)
- [ ] Ink & Paper (warm paper + black ink, Playfair Display + Outfit)
- [ ] Neon Forge (ultra-dark + neon green/cyan, Syne + Space Mono)
- [ ] Classic Stat Block (parchment #fdf1dc + maroon #58180d + golden #e69a28, Lora)
- [ ] MUI ThemeProvider with runtime theme switching

### Dice Roller
- [ ] Accessible via floating dice FAB button (bottom center on mobile, bottom-right on desktop)
- [ ] Quick roll buttons for all standard dice (d4, d6, d8, d10, d12, d20, d100)
- [ ] Custom roll input (e.g. "2d6+4")
- [ ] Semi-3D animated dice with bounce landing
- [ ] Roll history with individual dice breakdown
- [ ] Nat 20 / Nat 1 highlighted

## Visual Design System

### Themes

**Arcane Elegance (Default):**
- Background: `#0f0f1a` → `#1a1a2e` gradient
- Primary accent: `#d4af37` (gold)
- Text: `#e8e4d9` (warm white), `#f0ead6` (headings)
- Heading font: Cinzel (serif, medieval feel)
- Body font: DM Sans (clean, modern)
- Card borders: `rgba(212,175,55,0.1)`
- HP green: `#2ecc71`, Spell purple: `rgba(106,90,205)`

**Ink & Paper:**
- Background: `#f8f5f0` (warm paper)
- Primary accent: `#2c2c2c` (black ink)
- Highlight: `#c0392b` (red ink)
- Heading font: Playfair Display
- Body font: Outfit
- Card borders: `1.5px solid #2c2c2c`, sharp corners
- Diamond shapes for combat values

**Neon Forge:**
- Background: `#0a0a0f` → `#12121f` gradient
- Primary accent: `#00ff88` (neon green), secondary: `#00ccff` (cyan)
- Heading font: Syne (bold, futuristic)
- Body/mono font: Space Mono
- Glow effects: `box-shadow: 0 0 8px rgba(0,255,136,0.1)`
- Gradient text for titles

**Classic Stat Block:**
- Background: `#fdf1dc` (parchment)
- Primary accent: `#58180d` (dark maroon)
- Golden bar: `#e69a28` for stat table headers
- Divider: `#c9ad6a` (light gold)
- Heading font: Lora (serif), `font-variant: small-caps`
- Section headers with golden underline borders

### Mobile Navigation Pattern

**Hybrid Dashboard + Bottom Sheet + Floating Recents:**
- Sticky header with quick stats: HP, AC, Initiative, spell slots (always visible)
- Horizontal pills for section switching (Overview, Abilities, Skills, Spells, Gear)
- Tap section card → bottom sheet slides up from bottom (draggable to full screen)
- **Floating Recent Sections**: column of small icons on the right edge of the screen
  - Each recently opened section appears as a rounded icon
  - Tap to instantly reopen that section
  - Small × button to dismiss, or swipe left to remove
  - Animated entrance (slide in from right)
  - Max 4-5 visible, oldest auto-removed
- **Dice FAB**: floating action button at bottom center, opens dice roller page
- Background dims when bottom sheet is open

### Desktop Navigation Pattern

- Dashboard with card grid (same as mobile overview but wider)
- Click card → inline accordion expand OR click detach icon → floating draggable panel (react-rnd)
- Multiple floating panels open simultaneously
- Floating Recent Sections also available on desktop (right edge) as alternative to keeping panels open

## Future Enhancements (Out of Scope for V1)

- **Wizard step-by-step** character creation
- **PDF data extraction** for spells, items, features reference data
- **Session/initiative tracker**
- **Multi-class support** with combined hit dice tracking
