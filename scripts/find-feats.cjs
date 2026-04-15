const d = require('dnd-data');
const PHB = "Player's Handbook (2024)";

const bgs = d.backgrounds.filter(e => e.book === PHB);
const featNames = new Set();
bgs.forEach(b => {
  const match = b.description.match(/Feat\s+([A-Za-z\s()]+?)(?:\s+Skill|\s+Tool|\s+Equipment)/);
  if (match) {
    const name = match[1].trim();
    featNames.add(name);
    console.log(b.name, '->', name);
  }
});

console.log('\nUnique feat names from backgrounds:', featNames.size);
console.log([...featNames].sort().join('\n'));
