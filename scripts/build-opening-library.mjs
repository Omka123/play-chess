import fs from 'node:fs';
import { Chess } from 'chess.js';
import { OPENING_FAMILIES } from '../lib/openingFamilies.js';

const rows = 'abcde'.split('').flatMap(file => fs.readFileSync(new URL(`../data/openings-source/${file}.tsv`, import.meta.url), 'utf8').trim().split('\n').slice(1).map(line => {
  const [eco, name, pgn] = line.trim().split('\t');
  return { eco, name, pgn, sourceFile: `${file}.tsv` };
}));
const positions = new Set();
const studies = [];
for (const family of OPENING_FAMILIES) {
  const candidates = rows.filter(row => family.matches.some(prefix => row.name.startsWith(prefix))).map(row => {
    const game = new Chess();
    game.loadPgn(row.pgn);
    return { ...row, fen: game.fen(), plies: game.history().length };
  }).filter(row => row.plies >= 4 && row.plies <= 24).sort((a, b) => a.plies - b.plies || a.name.localeCompare(b.name));
  const selected = [];
  const choose = row => {
    if (!row || selected.length === 5) return;
    const key = row.fen.split(' ').slice(0, 4).join(' ');
    if (positions.has(key) || selected.some(item => item.name === row.name)) return;
    positions.add(key);
    selected.push(row);
  };
  for (const preferred of family.preferred) choose(candidates.find(row => row.name.includes(preferred) && !positions.has(row.fen.split(' ').slice(0, 4).join(' '))));
  for (const candidate of candidates) choose(candidate);
  if (selected.length !== 5) throw new Error(`Insufficient distinct positions: ${family.id}: ${selected.length}`);
  for (const row of selected) {
    const slug = `${row.name}-${row.eco}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const { plies, ...data } = row;
    studies.push({ ...data, slug, familyId: family.id });
  }
}
if (new Set(studies.map(row => row.slug)).size !== studies.length) throw new Error('Duplicate slugs');
fs.writeFileSync(new URL('../data/openingStudies.js', import.meta.url), `// Generated from the pinned CC0 catalogue; run scripts/build-opening-library.mjs.\nexport const OPENING_STUDIES = ${JSON.stringify(studies, null, 2)};\n`);
console.log(`Built ${studies.length} legal, distinct opening studies in ${OPENING_FAMILIES.length} families.`);
