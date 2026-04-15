const d = require('dnd-data');
const fs = require('fs');
const path = require('path');

const PHB = "Player's Handbook (2024)";
const dir = path.resolve(__dirname, '..', 'public', 'compendium');
fs.mkdirSync(dir, { recursive: true });

['spells', 'items', 'classes', 'backgrounds', 'species'].forEach((k) => {
  const arr = d[k].filter((e) => e.book === PHB);
  const json = JSON.stringify(arr);
  fs.writeFileSync(path.join(dir, k + '.json'), json);
  console.log(`${k}: ${arr.length} entries, ${(json.length / 1024).toFixed(1)} KB`);
});

console.log('Done!');
