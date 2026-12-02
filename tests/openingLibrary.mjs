import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { OPENING_STUDIES, OPENING_FAMILIES, openingLine, openingPgn, describeOpeningMove } from '../lib/openingLibrary.js';
import { PUBLIC_ROUTES } from '../lib/publicRoutes.js';
import { LESSONS } from '../lib/lessons.js';
assert.equal(OPENING_STUDIES.length, 120);
assert.equal(OPENING_FAMILIES.length, 24);
assert.equal(new Set(PUBLIC_ROUTES).size, PUBLIC_ROUTES.length);
assert.ok(PUBLIC_ROUTES.length >= 150);
const positions = new Set();
for (const family of OPENING_FAMILIES) {
  assert.equal(OPENING_STUDIES.filter(row => row.familyId === family.id).length, 5);
  assert.ok(LESSONS.some(row => row.slug === family.guide), family.guide);
}
for (const study of OPENING_STUDIES) {
  const { moves, fens } = openingLine(study);
  assert.equal(fens.at(-1), study.fen);
  const key = study.fen.split(' ').slice(0, 4).join(' ');
  assert.ok(!positions.has(key), study.name); positions.add(key);
  const imported = new Chess(); imported.loadPgn(openingPgn(study));
  assert.equal(imported.fen(), study.fen);
  for (const move of moves) assert.ok(describeOpeningMove(move).includes(move.to));
}
assert.ok(!PUBLIC_ROUTES.some(path => /^\/(api|account|admin|login|ads)(\/|$)/.test(path)));
console.log(`Opening library: ${OPENING_STUDIES.length} legal studies; ${PUBLIC_ROUTES.length} unique public sitemap URLs.`);
