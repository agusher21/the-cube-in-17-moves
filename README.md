# The World in One Solver

make.fun `rubiks-cube-solver-01-run-20261129` entry by [@toni-banzai](https://github.com/toni-banzai).

Kociemba two-phase, engine [min2phase.js](https://github.com/cs0x7f/min2phase.js) by cs0x7f (GPL-3.0, vendored unmodified).
One probe-count-bounded search per instance: the search keeps hunting for shorter
solutions until 66,000 probes are spent, then returns the shortest it found —
deterministic (no clock reads), ~40 s wall for ten instances.

Practice set: **818,331 / 1,000,000** points, 10/10 answered.

[![badge](https://img.shields.io/badge/make.fun-rubiks--cube--solver--01--run--20261129-8a2be2)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
