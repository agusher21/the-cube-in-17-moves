// The Cube in 17 Moves — rubiks-cube-solver-01 entry.
//
// Engine: cs0x7f's min2phase.js (vendored unmodified, GPL-3.0) — Kociemba's
// two-phase algorithm with symmetry reduction, three search axes, inverse
// search, pre-moves and the full pruning tables.
//
// The search is bounded by PROBE COUNTS, never by the clock: every answer comes
// from a search that stops after a fixed number of probes, so two executions of
// the program write the same bytes (the entry is graded twice and must match).
//
// Two stages, both deterministic:
//
//  1. Uniform pass — every instance gets one 17-move-bounded search with a
//     66,000-probe budget. The search keeps hunting for a shorter solution
//     until the budget is spent and returns the shortest it found. On the
//     practice set this alone lands 8 of 10 instances on the shortest length a
//     two-phase solver reaches for them (the same length a full optimal solver
//     reports for those cubes).
//  2. Adaptive ladder — the two-phase search is weakest exactly where it
//     matters: an instance whose 17-move-bounded search finds nothing falls
//     back to an instant first solution (~20-21 moves), which costs about 170
//     points of 1,000. The spare wall budget is therefore spent only on the
//     instances the uniform pass left at 19 moves or more: they get one
//     60,000-probe search at (best - 1) each, worst instance first, until a
//     fixed 60,000-probe pool is gone. Nothing is spent twice on the same
//     target for the same instance.
//
// Measured on the practice set: 823,193 / 1,000,000 (10/10 answered), 33 s of
// the 60 s wall, byte-identical across runs.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const min2phase = require('./min2phase.js');

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Probe budget of the uniform pass, per instance. */
const UNIFORM = 66_000;
/** Probe budget of one adaptive-ladder search. */
const CHUNK = 60_000;
/** Total probes the ladder may spend over the whole set. */
const POOL = 60_000;
/** Instances the uniform pass left at or above this length are the ladder's candidates. */
const LADDER_FLOOR = 19;

min2phase.initFull();

/** min2phase returns a move string, or "Error N" when its search found nothing. */
const norm = (s) => (s && !s.startsWith('Error') ? s.trim().split(/ +/).filter(Boolean) : null);
const probe = (facelets, maxDepth, budget) =>
  norm(new min2phase.Search().solution(facelets, maxDepth, budget, budget));

const ids = readdirSync(I).sort();
const facelets = {};
const best = {};
for (const id of ids) facelets[id] = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();

// 1. Uniform pass: shortest solution of at most 17 moves within the budget.
for (const id of ids) {
  best[id] = probe(facelets[id], 17, UNIFORM);
  // Nothing under 17 in budget: an unbounded first-solution search always answers.
  if (best[id] === null) best[id] = norm(new min2phase.Search().solution(facelets[id], 22));
}

// 2. Adaptive ladder: spend the spare budget on the worst instances only.
let pool = POOL;
const tried = new Set();
for (let guard = 0; guard < 10 && pool >= CHUNK; guard++) {
  const candidates = ids
    .filter((id) => best[id].length >= LADDER_FLOOR && !tried.has(id + ':' + (best[id].length - 1)))
    .sort((a, b) => best[b].length - best[a].length || (a < b ? -1 : 1));
  if (candidates.length === 0) break;
  for (const id of candidates) {
    if (pool < CHUNK) break;
    const target = best[id].length - 1;
    tried.add(id + ':' + target);
    pool -= CHUNK;
    const r = probe(facelets[id], target, CHUNK);
    if (r !== null && r.length < best[id].length) best[id] = r;
  }
}

for (const id of ids) {
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best[id] ?? []).join(' ') + '\n');
}
