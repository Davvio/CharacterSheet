const path = require('path');
const dir2014 = path.resolve(__dirname, '..', '..', '5e-database-main', 'src', '2014');
const fs = require('fs');

const files = fs.readdirSync(dir2014).filter(f => f.endsWith('.json'));
console.log('=== 2014 SRD Files ===');
files.forEach(f => {
  const data = require(path.join(dir2014, f));
  console.log(`${f}: ${data.length} entries`);
});

// Detailed checks
const classes = require(path.join(dir2014, '5e-SRD-Classes.json'));
const subclasses = require(path.join(dir2014, '5e-SRD-Subclasses.json'));
const features = require(path.join(dir2014, '5e-SRD-Features.json'));
const feats = require(path.join(dir2014, '5e-SRD-Feats.json'));
const spells = require(path.join(dir2014, '5e-SRD-Spells.json'));
const races = require(path.join(dir2014, '5e-SRD-Races.json'));
const subraces = require(path.join(dir2014, '5e-SRD-Subraces.json'));
const equipment = require(path.join(dir2014, '5e-SRD-Equipment.json'));
const magicItems = require(path.join(dir2014, '5e-SRD-Magic-Items.json'));
const backgrounds = require(path.join(dir2014, '5e-SRD-Backgrounds.json'));
const monsters = require(path.join(dir2014, '5e-SRD-Monsters.json'));

console.log('\n=== Classes ===');
classes.forEach(c => {
  const subs = subclasses.filter(sc => sc.class.index === c.index);
  console.log(`${c.name} (d${c.hit_die}) - ${subs.length} subclass(es): ${subs.map(s=>s.name).join(', ')}`);
});

console.log('\n=== Subclasses total:', subclasses.length);
console.log(subclasses.map(s => `  ${s.class.name} -> ${s.name}`).join('\n'));

console.log('\n=== Feats:', feats.length);
feats.forEach(f => console.log(`  ${f.name}`));

console.log('\n=== Spells:', spells.length);
const spellsByLevel = {};
spells.forEach(s => { spellsByLevel[s.level] = (spellsByLevel[s.level] || 0) + 1; });
Object.entries(spellsByLevel).sort((a,b) => a[0]-b[0]).forEach(([lv, count]) => {
  console.log(`  Level ${lv}: ${count} spells`);
});

console.log('\n=== Races:', races.length);
races.forEach(r => {
  const subs = subraces.filter(sr => sr.race.index === r.index);
  console.log(`  ${r.name} - ${subs.length} subraces: ${subs.map(s=>s.name).join(', ')}`);
});

console.log('\n=== Equipment:', equipment.length);
console.log('=== Magic Items:', magicItems.length);
console.log('=== Backgrounds:', backgrounds.length);
backgrounds.forEach(b => console.log(`  ${b.name}`));
console.log('=== Monsters:', monsters.length);
console.log('=== Features:', features.length);
