# The Cube in 17 Moves

make.fun `rubiks-cube-solver-01-run-20261129` entry by [@toni-banzai](https://github.com/agusher21).

Two-phase Rubik's Cube solver: engine [min2phase.js](https://github.com/cs0x7f/min2phase.js) by
cs0x7f (GPL-3.0, vendored unmodified — see `NOTICE`). One program answers all ten instances of a
set in a single run, in Node 22, with no dependencies.

**Practice set: 823,193 / 1,000,000 points, 10/10 answered, ~30 s of the 60 s wall.**

## How it decides

Everything is bounded by **probe counts, never by the clock**, so two executions write the same
bytes and the entry is deterministic.

1. **Uniform pass** — each instance gets one 17-move-bounded search with a 66,000-probe budget;
   the search keeps hunting for a shorter solution until the budget is spent and returns the
   shortest it found.
2. **Adaptive ladder** — the instances the uniform pass could not bring under 18 moves are exactly
   the ones where the two-phase search is weakest, so the spare wall budget (a fixed 60,000-probe
   pool) is spent only on them, at one move below their current best, worst first.

On the practice set the uniform pass alone lands 8 of 10 instances on the shortest length a
two-phase solver reaches for those cubes; the ladder takes the remaining hard instance from 20
moves to 19.

## Run it

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts   # practice set from the kit
```

Each answer is `/output/<id>/solution.txt`: space-separated face turns in the half-turn metric.

[![badge](https://img.shields.io/badge/make.fun-rubiks--cube--solver--01--run--20261129-8a2be2)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
