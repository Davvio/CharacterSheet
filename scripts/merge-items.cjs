const path = require('path');
const fs = require('fs');
const dir = path.resolve(__dirname, '..', 'public', 'compendium');

// Merge items: 5e-database (structured) + dnd-data (more entries)
const eq5e = require(path.join(dir, 'equipment-5e.json'));
const dndData = require('dnd-data');

const PHB = "Player's Handbook (2024)";

// dnd-data items not already in 5e-database
const eq5eNames = new Set(eq5e.map(e => e.name.toLowerCase()));
const dndItems = dndData.items
  .filter(e => e.book === PHB)
  .filter(e => !eq5eNames.has(e.name.toLowerCase()))
  .map(e => ({
    name: e.name,
    description: e.description,
    properties: {
      Category: 'Items',
      'Item Type': e.properties['Item Type'] || 'Gear',
      'Item Rarity': e.properties['Item Rarity'] || 'None',
      Properties: e.properties['Properties'] || 'None',
      Cost: '',
      Weight: '',
    }
  }));

const merged = [...eq5e, ...dndItems];
fs.writeFileSync(path.join(dir, 'equipment-5e.json'), JSON.stringify(merged));
console.log(`Items: ${eq5e.length} (5e-db) + ${dndItems.length} (dnd-data unique) = ${merged.length} total`);

// Also check: are there more feats in dnd-data?
const dndFeats = dndData.items.filter(e =>
  e.book === PHB &&
  (e.properties.Category === 'Feats' || (e.name && e.description && e.description.includes('Feat')))
);
console.log(`dnd-data feat-like entries from PHB: ${dndFeats.length}`);

// Check all categories in dnd-data for PHB
const categories = new Set();
dndData.items.filter(e => e.book === PHB).forEach(e => categories.add(e.properties['Item Type'] || 'unknown'));
console.log('dnd-data PHB item types:', [...categories].sort().join(', '));

// Check dnd-data classes for PHB
const dndClasses = dndData.classes.filter(e => e.book === PHB);
console.log(`dnd-data PHB classes: ${dndClasses.length}`);
dndClasses.forEach(c => console.log(' -', c.name));

// Check dnd-data species for PHB
const dndSpecies = dndData.species.filter(e => e.book === PHB);
console.log(`dnd-data PHB species: ${dndSpecies.length}`);
dndSpecies.forEach(s => console.log(' -', s.name));
