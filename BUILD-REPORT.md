# Build report — rubiks-cube-solver-01-run-20261206

Competition: "Build the best Rubik's Cube solver, 6 December 2026", $150 pot.
Entry deadline 2026-12-08T00:00:00Z (07:00 WIB Tue 8 Dec), acceptingSubmissions
verified live 07:50 WIB Sun 6 Dec 2026. Build + local verify only: no GitHub
repo created, no transcripts bundled, no submission, ~/.makefun/credentials
untouched.

## Kit

Downloaded from https://make.fun/c/rubiks-cube-solver-01-run-20261206/kit
(tarball sha256 9b3d9d2a34a6c72ae7e1f014c8297d611157f06e54d53180da55dcbee195d89b,
matches the X-Kit-Tarball-Sha256 header; kit.json bundle
d1b66f221995aa102867edd4ae4c6b5953dac32f459c03691582fb4a8fd82557).
Kit files verified by the kit's own `grade-local` (46 files).

Scoring (kit checker): per instance 200 + 800 * min(1, par/moves)^2 when the
moves solve the cube, else 0; par = scramble length − 2 (14–16). Score =
1000 × mean over 10 instances. A reward needs a score strictly above the
house baseline (two-phase 1.0.0) and every instance answered. Repo cap
1 MiB; runtime 1 CPU, 512 MB, 60 s wall for all 10 cubes, run twice with
byte-identical outputs required (deterministic, node-budgeted — never clock).

## Design

Kociemba two-phase (kit baseline engine, cubejs-derived, MIT) driven harder
than the baseline's first-solution-≤22:

1. Seed: first solution on the cube as given.
2. Improvement: node-budgeted search for a strictly shorter solution in 6
   orientations — 3 whole-cube rotations (one per U/D axis) × {cube, inverse}.
   Each orientation gets 2,000,000 search nodes; a shorter solution found
   tightens the bound for later orientations.

Rotation code written fresh from the net's 3D geometry (all 24 proper
rotations); verified by self-checks (solved-cube invariance, round-trip,
rotated cube is a valid cube) and end-to-end (solve rotated cube, map moves
back, original cube solved) on all 48 cube/inverse variants of i001.

Tuning evidence (1 CPU, practice set, kit checker):
- Baseline first ≤22: lengths 22,22,22,22,20,22,22,22,22,21 → 585,404.
- 48 first-solutions (24 rotations × inverse): best lengths
  21,20,22,20,20,21,22,20,20,19 → ~630,900, 5.4 s.
- Improvement search 6 var × 500k nodes: 669,557, 2.0 s.
- Improvement search 6 var × 1M nodes: 688,834, 3.2 s.
- Improvement search 6 var × 1.5M nodes: 696,723, 4.4 s.
- Improvement search 6 var × 2M nodes: **700,906**, 5.7 s. ← chosen
- Improvement search 6 var × 8M nodes: 700,906 (same lengths), 23 s —
  the search saturates; extra nodes buy nothing on this set.
- 24 variants × 2M nodes: 700,906 (same) — spins within one U/D axis add
  nothing, as expected (the subgroup is defined by the axis).

## Verification (all with the kit's own scorer/checker)

Practice set (kit `grade-local --driver process`):
- Score **700,906**, passed 1, answered 10/10. Lengths
  19, 20, 20, 19, 19, 19, 20, 19, 20, 16 (pars 14–16).
- Two executions 7.5 s each of the 60 s budget (13%, inside a third).
  L1 regrade reproduced byte for byte.
- Entry size 30,403 bytes over 5 files (cap 1,048,576).
- Independent determinism check: two manual runs, `diff -r` identical.
- Every solution re-verified solved by the kit checker ("solved in N moves").

Holdout sets drawn with the kit's own generator (seed = sha256(domain ||
u32be(k) || practice drand signature); k=0 redraw reproduces the practice
set byte for byte, confirming the derivation):
- k=1: **717,884** (baseline 577,906), lengths 19,18,16,19,19,21,19,18,19,18.
- k=2: **722,877** (baseline 590,782), lengths 19,19,16,19,20,18,19,20,21,16,
  including one perfect 1,000,000 instance (16 moves = par).
- Wall ~7.7 s per set on 1 CPU. The entry beats the baseline by
  +115k/+140k/+132k on practice/k=1/k=2 — not a one-set fluke.

Kit-check notes (grade-local): "eligible ranked yes, prize yes".
result_sha256 cannot equal the server's only because this machine runs Node
v24.22.1 while the harness names Node v26.13.1 and the server grades on Node
22.23.4 — a harness difference, not an entry difference. "cost unpriced /
authored 0" lines concern transcripts, which this competition does not
require and this build did not bundle.

## Caveats (honest)

- Practice scores are not final results: the scored set is drawn from drand
  round 34628412 after entries close (2026-12-08T00:10:00Z) and can be harder.
  Holdouts suggest ~700k–723k, but a harder draw could score lower.
- The two-phase search saturates around 19–20 moves on these scrambles;
  near-optimal (14–16 move) solutions would need a true optimal solver,
  which does not fit the 60 s / 1 CPU budget in JavaScript — so ~700k is
  the realistic ceiling of this approach, not 1,000,000.
- Wall time was measured on this VM under `taskset -c 0` (1 CPU); the
  grader's gVisor sandbox on shared nodes may run slower, but 7.5 s leaves
  ~8× headroom to the 60 s hard limit.
- Local Node is v24.22.1; the grader runs Node 22.23.4. The entry is plain
  JavaScript in a `.ts` file (no TS-only syntax), so it runs identically
  under Node 22 type stripping; this was not executed on a Node 22 binary
  locally (none installed here).
- Handed-over entries rank but take no paid place where the competition's
  handed_over_places is none; this build-only task created no GitHub repo
  and submitted nothing, so that question is for the submission step.
