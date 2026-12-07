// Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261206.
//
// Strategy: Herbert Kociemba's two-phase algorithm (twophase.mjs, derived
// from cubejs 1.3.2, MIT — see LICENSE/NOTICE), driven harder than the house
// baseline. The baseline stops at its first solution of at most 22 moves;
// this entry keeps searching for shorter ones:
//
//   1. a first solution on the cube as given (the seed, always found fast);
//   2. a node-budgeted shorter-solution search in six orientations — three
//      whole-cube rotations, one per choice of U/D axis (the axis the
//      two-phase subgroup is defined by, so each axis gives a genuinely
//      different search tree), each on the cube and on its inverse
//      (solving the inverse and inverting the moves solves the original
//      in the same number of moves) — keeping the shortest found.
//
// Every search is bounded by a fixed NODE count, never by the wall clock,
// so two executions write byte-identical output. Total work is bounded and
// deterministic: one table build, one seed search, then at most six
// 2,000,000-node searches per cube (a search stops early only on its node
// budget, and a shorter solution found tightens the length bound for the
// searches after it). No network, no environment reads, no randomness.
//
// Node 22 runs `node main.ts` with /input and /output; MAKEFUN_INPUT_DIR
// and MAKEFUN_OUTPUT_DIR override them for local runs.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { axisRotations, rotateFacelets, unrotateMove } from './rotations.mjs';

/** Search nodes spent per orientation (6 orientations per cube). */
const NODES_PER_ORIENTATION = 2000000;
/** The longest solution the seed search accepts (the house baseline's). */
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The inverse cube: undoing this cube's state (cp/co/ep/eo inverted). */
function invertCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** The move list that undoes `moves`, in reverse order. */
function invertMoves(moves) {
  return moves
    .slice()
    .reverse()
    .map((m) => {
      const f = (m / 3) | 0;
      const p = m % 3;
      return f * 3 + (p === 0 ? 2 : p === 2 ? 0 : 1);
    });
}

/** The six orientation variants to search: three whole-cube rotations
 *  (one per U/D axis), each on the cube and on its inverse. */
function buildVariants(s, id) {
  const variants = [];
  for (const R of axisRotations()) {
    const rotated = Cube.fromFacelets(rotateFacelets(s, R));
    if (rotated === null) throw new Error(`${id}: rotated cube is not a cube`);
    variants.push({ target: rotated, R, inv: false });
    variants.push({ target: invertCube(rotated), R, inv: true });
  }
  return variants;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const s = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const orig = Cube.fromFacelets(s);
  if (orig === null) throw new Error(`${id}/cube.txt names no cube`);

  // Seed: the first solution, as the house baseline finds it.
  const seed = solve(orig, { maxLength: MAX_LENGTH, first: true });
  let best = seed.moves ?? [];
  let bestLen = best.length;

  // Improvement passes: six orientations, each a node-budgeted search for
  // a solution strictly shorter than the best so far.
  const variants = buildVariants(s, id);
  for (const v of variants) {
    if (bestLen <= 15) break; // at or under par's floor: nothing left to gain
    const r = solve(v.target, { maxLength: bestLen - 1, nodes: NODES_PER_ORIENTATION });
    if (r.moves !== null && r.moves.length < bestLen) {
      let sol = v.inv ? invertMoves(r.moves) : r.moves;
      best = sol.map((m) => unrotateMove(m, v.R));
      bestLen = best.length;
    }
  }

  // Guard: the seed search accepts at most MAX_LENGTH moves and every
  // improvement only shortens, so a longer best here would mean a bug.
  if (bestLen > MAX_LENGTH) {
    throw new Error(`${id}: solution of ${bestLen} moves exceeds the ${MAX_LENGTH}-move bound`);
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
