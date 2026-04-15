const path = require('path');
const dir = path.resolve(__dirname, '..', 'public', 'compendium');

const spells = require(path.join(dir, 'spells.json'));
let found = 0;
spells.forEach(s => {
  Object.entries(s.properties).forEach(([k, v]) => {
    if (v !== null && v !== undefined && typeof v === 'object') {
      found++;
      console.log('SPELL PROP OBJECT:', s.name, k, JSON.stringify(v).slice(0, 80));
    }
  });
});
console.log('Spells:', spells.length, 'object props:', found);

const bg = require(path.join(dir, 'backgrounds.json'));
bg.forEach(b => {
  Object.entries(b).forEach(([k, v]) => {
    if (v !== null && v !== undefined && typeof v === 'object') {
      console.log('BG OBJECT FIELD:', b.name, k, Array.isArray(v) ? 'array' : 'object');
    }
  });
});
console.log('Backgrounds:', bg.length);

const eq = require(path.join(dir, 'equipment-5e.json'));
eq.forEach(e => {
  Object.entries(e.properties || {}).forEach(([k, v]) => {
    if (v !== null && v !== undefined && typeof v === 'object') {
      console.log('EQUIP PROP OBJECT:', e.name, k, JSON.stringify(v).slice(0, 80));
    }
  });
});
console.log('Equipment:', eq.length);
