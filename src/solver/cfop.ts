import type { Cube } from '../cube/cube';
import { applyMoves, type Move } from '../cube/moves';
import { solveCross } from './cross';
import { solveF2L, type F2LStep } from './f2l';
import { solveOLL, solvePLL, type OLLStep, type PLLSolution } from './last-layer';

export type CFOPSolution = {
  cross: Move[];
  f2l: F2LStep[];
  oll: OLLStep[];
  pll: PLLSolution;
};

export function stepMoves(steps: readonly { setup: Move[]; algorithm: Move[] }[]): Move[] {
  return steps.flatMap(({ setup, algorithm }) => [...setup, ...algorithm]);
}

/** Solves a Solvable cube with CFOP, building the Cross on the bottom as the cube is held. */
export function solveCFOP(cube: Cube, { twoLook = false } = {}): CFOPSolution {
  const cross = solveCross(cube);
  const crossed = applyMoves(cube, cross);
  const f2l = solveF2L(crossed);
  const paired = applyMoves(crossed, stepMoves(f2l));
  const oll = solveOLL(paired, twoLook);
  const pll = solvePLL(applyMoves(paired, stepMoves(oll)), twoLook);
  return { cross, f2l, oll, pll };
}

/** Every Move of the solution, in order. */
export function solutionMoves({ cross, f2l, oll, pll }: CFOPSolution): Move[] {
  return [
    ...cross,
    ...stepMoves(f2l),
    ...stepMoves(oll),
    ...stepMoves(pll.steps),
    ...pll.finish,
  ];
}
