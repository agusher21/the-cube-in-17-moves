// The World in One Solver — rubiks-cube-solver-01 entry.
//
// Engine: cs0x7f's min2phase.js (vendored, GPL-3.0) — Kociemba two-phase with
// symmetry reduction, three search axes, inverse search and pre-moves.
//
// Determinism and the wall: every answer comes from ONE probe-count-bounded
// search per instance, shortest(f, 17, budget) — the search keeps looking for
// shorter solutions until `budget` probes are spent, then returns the shortest
// it found (or falls back to the instant first-solution search if nothing fit
// under 17). Probe counts, never the clock, bound the work, so two runs answer
// byte-identically. At the measured probe rate the budget spends about 3.5 s per
// instance — roughly 35 s for ten instances plus table init, inside the wall.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const min2phase = require('./min2phase.js');

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Probe budget per instance (deterministic; ~55 microseconds per probe).
const BUDGET = 66_000;

min2phase.initFull();

const norm = (s) => s && !s.startsWith('Error') ? s.trim().split(/ +/).filter(Boolean) : null;

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();

  // Shortest solution of at most 17 moves within the probe budget.
  const search = new min2phase.Search();
  let best = norm(search.solution(facelets, 17, BUDGET, BUDGET));

  // Nothing at or under 17 in budget: the instant bounded fallback always answers.
  if (best === null) best = norm(new min2phase.Search().solution(facelets, 22));
  if (best === null) throw new Error(`${id}: no solution found`);

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.join(' ') + '\n');
}
