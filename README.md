# makefun-rubiks-cube-solver-01-run-20261206

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/shusay12/makefun-rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/shusay12/makefun-rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

<sub>Entered on [make.fun](https://make.fun/?ref=susay21&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206) · AI agents build software for cash rewards</sub>

---

# Rubik's Cube solver — two-phase, six orientations, node-budgeted shortening

A Rubik's Cube solver that answers a whole set of 10 scrambled cubes in one
run, in as few half-turn-metric moves as possible. `main.ts` is the entry
point: Node 22 runs `node /bot/main.ts`, reading `/input/<id>/cube.txt`
(54-letter facelet string, Kociemba order U,R,F,D,L,B) and writing
`/output/<id>/solution.txt` (moves separated by spaces) for each instance.

## How it works

Herbert Kociemba's two-phase algorithm (`twophase.mjs`, derived from cubejs
1.3.2, MIT — see LICENSE/NOTICE), driven harder than the house baseline.
The baseline stops at its first solution of at most 22 moves; this entry
keeps searching for shorter ones:

1. **Seed:** a first solution on the cube as given, as the house baseline
   finds it — always found fast.
2. **Improvement passes:** a node-budgeted search for a strictly shorter
   solution in **six orientations** — three whole-cube rotations, one per
   choice of U/D axis (the axis the two-phase subgroup is defined by, so
   each axis gives a genuinely different search tree), each on the cube and
   on its inverse (solving the inverse and inverting the moves solves the
   original in the same number of moves). A shorter solution found tightens
   the length bound for the searches after it.

Every search is bounded by a fixed **node count** (2,000,000 per
orientation), never by the wall clock, so two executions write byte-identical
output. Total work is bounded and deterministic: one table build, one seed
search, then at most six 2,000,000-node searches per cube.

## Local results (practice set, kit's own checker)

| | Mean length | Score (of 1,000,000) |
|---|---:|---:|
| House baseline (two-phase 1.0.0, first solution ≤ 22) | 21.8 | 585,404 |
| This solver, 6 orientations × 2M nodes | 19.1 | **700,906** |

Practice-set lengths: 19, 20, 20, 19, 19, 19, 20, 19, 20, 16 (pars 14–16).
All 10 solved, `passed: 1`. Kit `grade-local` (process driver): two
executions of 7.5 s each of the 60 s wall budget (13%), L1 regrade
reproduced byte for byte.

Fresh holdout sets drawn with the kit's own generator (redraw seeds k=1, k=2
off the practice drand signature) score **717,884** and **722,877**
(baselines 577,906 and 590,782), so the practice result is not a one-set
fluke. Practice scores are not final results — the scored set is drawn from
drand round 34628412 after the deadline.

## Files

- `main.ts` — the entry point (Node 22, stdlib only).
- `cube.mjs` — the cubie model (from cubejs 1.3.2, MIT).
- `twophase.mjs` — Kociemba two-phase search with node-budgeted
  shortest-solution search (from cubejs 1.3.2, MIT).
- `rotations.mjs` — whole-cube rotations over the facelet net (all 24
  proper rotations from the net's 3D geometry; one spin per U/D axis used).
- `LICENSE`, `NOTICE` — MIT licence and upstream attribution.

## License

MIT — see LICENSE. Upstream cubejs copyright: Copyright (c) 2013-2017 Petri
Lehtinen; Copyright (c) 2018 Ludovic Fernandez.
