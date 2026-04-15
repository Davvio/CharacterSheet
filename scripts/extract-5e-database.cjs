/**
 * Extract and transform data from the 5e-database project into JSON files
 * for the D&D Character Sheet app.
 *
 * Source: C:\DavidePV\Projects\5e-database-main\src\
 * Output: C:\DavidePV\Projects\CharacterSheet\public\compendium\
 */

const fs = require('fs');
const path = require('path');

const SRC_2024 = path.join('C:', 'DavidePV', 'Projects', '5e-database-main', 'src', '2024');
const SRC_2014 = path.join('C:', 'DavidePV', 'Projects', '5e-database-main', 'src', '2014');
const OUT_DIR = path.join('C:', 'DavidePV', 'Projects', 'CharacterSheet', 'public', 'compendium');

function readSource(dir, filename) {
  const filePath = path.join(dir, filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeOutput(filename, data) {
  const filePath = path.join(OUT_DIR, filename);
  const json = JSON.stringify(data, null, 2);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(filePath, json, 'utf-8');
  const sizeKB = (Buffer.byteLength(json, 'utf-8') / 1024).toFixed(1);
  const count = Array.isArray(data) ? data.length : Object.values(data).reduce((s, v) => s + (Array.isArray(v) ? v.length : 0), 0);
  console.log(`  ${filename}: ${count} entries, ${sizeKB} KB`);
}

// ---------------------------------------------------------------------------
// 1. Equipment (2024)
// ---------------------------------------------------------------------------
function transformEquipment() {
  const raw = readSource(SRC_2024, '5e-SRD-Equipment.json');

  return raw.map(item => {
    // Determine primary category from equipment_categories
    const categories = (item.equipment_categories || []).map(c => c.name);
    const itemType = categories[0] || 'Gear';

    // Build properties string for weapons
    const propNames = (item.properties || []).map(p => p.name);
    if (item.mastery) propNames.push(`Mastery: ${item.mastery.name}`);
    if (item.damage) propNames.push(`${item.damage.damage_dice} ${item.damage.damage_type.name}`);
    if (item.two_handed_damage) propNames.push(`Two-handed: ${item.two_handed_damage.damage_dice}`);
    if (item.range) {
      if (item.throw_range) {
        propNames.push(`Range: ${item.range.normal}/${item.throw_range.long || item.throw_range.normal}`);
      } else if (item.range.long) {
        propNames.push(`Range: ${item.range.normal}/${item.range.long}`);
      }
    }

    // Build properties string for armor
    if (item.armor_class) {
      const ac = item.armor_class;
      let acStr = `AC ${ac.base}`;
      if (ac.dex_bonus) acStr += ac.max_bonus ? ` + DEX (max ${ac.max_bonus})` : ' + DEX';
      propNames.push(acStr);
    }
    if (item.str_minimum > 0) propNames.push(`Str ${item.str_minimum}+`);
    if (item.stealth_disadvantage) propNames.push('Stealth Disadvantage');

    // Cost
    const cost = item.cost ? `${item.cost.quantity} ${item.cost.unit}` : '';

    // Description — the 2024 equipment has a single string `description`, not an array
    const description = item.description || '';

    return {
      name: item.name,
      description,
      properties: {
        'Category': 'Items',
        'Item Type': itemType,
        'Item Rarity': 'None',
        'Properties': propNames.join(', ') || 'None',
        'Cost': cost || 'None',
        'Weight': item.weight != null ? `${item.weight} lb.` : 'None'
      }
    };
  });
}

// ---------------------------------------------------------------------------
// 2. Feats (2024)
// ---------------------------------------------------------------------------
function transformFeats() {
  const raw = readSource(SRC_2024, '5e-SRD-Feats.json');

  return raw.map(feat => {
    // Build human-readable prerequisites string
    const prereqParts = [];
    if (feat.prerequisites && feat.prerequisites.minimum_level) {
      prereqParts.push(`Level ${feat.prerequisites.minimum_level}+`);
    }
    if (feat.prerequisite_options) {
      prereqParts.push(feat.prerequisite_options.desc);
    }

    return {
      name: feat.name,
      description: feat.description || '',
      type: feat.type,
      prerequisites: prereqParts.length > 0 ? prereqParts.join('; ') : 'None',
      repeatable: feat.repeatable ? feat.repeatable : false
    };
  });
}

// ---------------------------------------------------------------------------
// 3. Species + Subspecies (2024)
// ---------------------------------------------------------------------------
function transformSpecies() {
  const rawSpecies = readSource(SRC_2024, '5e-SRD-Species.json');
  const rawSubspecies = readSource(SRC_2024, '5e-SRD-Subspecies.json');

  const species = rawSpecies.map(sp => ({
    name: sp.name,
    description: sp.description || '',
    type: sp.type || 'Humanoid',
    size: sp.size || 'Medium',
    speed: sp.speed || 30,
    traits: (sp.traits || []).map(t => t.name),
    subspecies: (sp.subspecies || []).map(s => s.name)
  }));

  const subspecies = rawSubspecies.map(sub => ({
    name: sub.name,
    description: sub.description || '',
    parentSpecies: sub.species ? sub.species.name : '',
    traits: (sub.traits || []).map(t => t.name)
  }));

  return { species, subspecies };
}

// ---------------------------------------------------------------------------
// 4. Classes (2014)
// ---------------------------------------------------------------------------
function transformClasses() {
  const raw = readSource(SRC_2014, '5e-SRD-Classes.json');

  return raw.map(cls => {
    // Separate saving throw proficiencies from other proficiencies
    const savingThrows = (cls.saving_throws || []).map(st => st.name);

    // Filter out saving throw entries from proficiencies list
    const proficiencies = (cls.proficiencies || [])
      .filter(p => !p.index.startsWith('saving-throw-'))
      .map(p => p.name);

    // Skill choices from proficiency_choices
    let skillChoices = null;
    if (cls.proficiency_choices && cls.proficiency_choices.length > 0) {
      const choice = cls.proficiency_choices[0]; // typically just one skill choice
      const skillOptions = (choice.from && choice.from.options || [])
        .map(opt => {
          const name = opt.item ? opt.item.name : (opt.name || '');
          return name.replace(/^Skill:\s*/, '');
        })
        .filter(Boolean);

      skillChoices = {
        choose: choice.choose,
        from: skillOptions
      };
    }

    return {
      name: cls.name,
      index: cls.index,
      hitDie: cls.hit_die,
      savingThrows,
      proficiencies,
      skillChoices,
      subclasses: (cls.subclasses || []).map(sc => ({
        name: sc.name,
        index: sc.index
      }))
    };
  });
}

// ---------------------------------------------------------------------------
// 5. Subclasses (2014)
// ---------------------------------------------------------------------------
function transformSubclasses() {
  const raw = readSource(SRC_2014, '5e-SRD-Subclasses.json');

  return raw.map(sc => ({
    name: sc.name,
    index: sc.index,
    className: sc.class ? sc.class.name : '',
    subclassFlavor: sc.subclass_flavor || '',
    description: Array.isArray(sc.desc) ? sc.desc.join('\n') : (sc.desc || '')
  }));
}

// ---------------------------------------------------------------------------
// 6. Features (2014)
// ---------------------------------------------------------------------------
function transformFeatures() {
  const raw = readSource(SRC_2014, '5e-SRD-Features.json');

  return raw.map(feat => ({
    name: feat.name,
    index: feat.index,
    className: feat.class ? feat.class.name : '',
    subclassName: feat.subclass ? feat.subclass.name : null,
    level: feat.level,
    description: Array.isArray(feat.desc) ? feat.desc.join('\n') : (feat.desc || '')
  }));
}

// ---------------------------------------------------------------------------
// 7. Levels (2014)
// ---------------------------------------------------------------------------
function transformLevels() {
  const raw = readSource(SRC_2014, '5e-SRD-Levels.json');

  return raw.map(lvl => ({
    className: lvl.class ? lvl.class.name : '',
    level: lvl.level,
    profBonus: lvl.prof_bonus,
    features: (lvl.features || []).map(f => f.name),
    classSpecific: lvl.class_specific || {}
  }));
}

// ---------------------------------------------------------------------------
// 8. Traits (2024)
// ---------------------------------------------------------------------------
function transformTraits() {
  const raw = readSource(SRC_2024, '5e-SRD-Traits.json');

  return raw.map(trait => {
    const restrictions = [];
    if (trait.species) {
      if (Array.isArray(trait.species)) {
        trait.species.forEach(s => restrictions.push(s.name));
      } else if (trait.species.name) {
        restrictions.push(trait.species.name);
      }
    }
    if (trait.subspecies) {
      if (Array.isArray(trait.subspecies)) {
        trait.subspecies.forEach(s => restrictions.push(s.name));
      } else if (trait.subspecies.name) {
        restrictions.push(trait.subspecies.name);
      }
    }

    return {
      name: trait.name,
      index: trait.index,
      description: trait.description || '',
      speciesRestrictions: restrictions.length > 0 ? restrictions : []
    };
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  console.log('Extracting 5e-database into CharacterSheet compendium...\n');

  console.log('2024 Sources:');
  writeOutput('equipment-5e.json', transformEquipment());
  writeOutput('feats.json', transformFeats());
  writeOutput('species.json', transformSpecies());
  writeOutput('traits.json', transformTraits());

  console.log('\n2014 Sources:');
  writeOutput('classes-5e.json', transformClasses());
  writeOutput('subclasses.json', transformSubclasses());
  writeOutput('features.json', transformFeatures());
  writeOutput('levels.json', transformLevels());

  console.log('\nDone!');
}

main();
