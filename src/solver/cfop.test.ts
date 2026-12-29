import { describe, expect, test } from 'bun:test';

import { isSolved, SOLVED, toStickers, type Cube } from '../cube/cube';
import { applyMoves, type Move } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { scrambleMoves } from '../cube/test-scramble';
import { solutionMoves, solveCFOP, stepMoves } from './cfop';
import { solveOLL, solvePLL } from './last-layer';

/** Every list of four entries, each from 0 up to `options`. */
function lists(options: number, length = 4): number[][] {
  if (length === 0) return [[]];
  return lists(options, length - 1).flatMap((list) =>
    Array.from({ length: options }, (_, i) => [...list, i]),
  );
}
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const swaps = (order: number[]) =>
  sum(order.map((a, i) => order.slice(i + 1).filter((b) => a > b).length));
const orders = lists(4).filter((list) => new Set(list).size === 4);

/** All 216 ways to orient the top layer, and all 288 ways to arrange it. */
const ORIENTATIONS: Cube[] = lists(3)
  .filter((twists) => sum(twists) % 3 === 0)
  .flatMap((twists) =>
    lists(2)
      .filter((flips) => sum(flips) % 2 === 0)
      .map((flips) => ({
        ...SOLVED,
        cornerTwists: [...twists, 0, 0, 0, 0],
        edgeFlips: [...flips, ...SOLVED.edgeFlips.slice(4)],
      })),
  );
const PERMUTATIONS: Cube[] = orders.flatMap((corners) =>
  orders
    .filter((edges) => swaps(edges) % 2 === swaps(corners) % 2)
    .map((edges) => ({
      ...SOLVED,
      corners: [...corners, ...SOLVED.corners.slice(4)],
      edges: [...edges, ...SOLVED.edges.slice(4)],
    })),
);

const topIsOneColour = (cube: Cube) => new Set(toStickers(cube).slice(0, 9)).size === 1;

describe.each([false, true])('last layer, Two-look %p', (twoLook) => {
  const mostSteps = twoLook ? 2 : 1;

  test('OLL solves every orientation', () => {
    expect(ORIENTATIONS).toHaveLength(216);
    for (const cube of ORIENTATIONS) {
      const steps = solveOLL(cube, twoLook);
      expect(steps.length).toBeLessThanOrEqual(mostSteps);
      expect(topIsOneColour(applyMoves(cube, stepMoves(steps)))).toBe(true);
    }
  });

  test('PLL solves every arrangement', () => {
    expect(PERMUTATIONS).toHaveLength(288);
    for (const cube of PERMUTATIONS) {
      const { steps, finish } = solvePLL(cube, twoLook);
      expect(steps.length).toBeLessThanOrEqual(mostSteps);
      expect(applyMoves(cube, [...stepMoves(steps), ...finish])).toEqual(SOLVED);
    }
  });
});

test('Two-look uses only its ten OLL and six PLL Cases', () => {
  const oll = ORIENTATIONS.flatMap((cube) => solveOLL(cube, true));
  const pll = PERMUTATIONS.flatMap((cube) => solvePLL(cube, true).steps);
  const names = (steps: { case: { name: string } | { number: number } }[]) =>
    [...new Set(steps.map((step) => String(Object.values(step.case)[0])))].sort();
  expect(names(oll)).toEqual(['21', '22', '23', '24', '25', '26', '27', 'Dot', 'L-shape', 'Line']);
  expect(names(pll)).toEqual(['H', 'T', 'Ua', 'Ub', 'Y', 'Z']);
});

test('the last layer is refused until the layers below are solved', () => {
  const unsolved = applyMoves(SOLVED, ['R']);
  expect(() => solveOLL(unsolved)).toThrow('F2L');
  expect(() => solvePLL(unsolved)).toThrow('F2L');
  expect(() => solvePLL(applyMoves(SOLVED, parseMoves("R U R' U R U2 R'")))).toThrow('OLL');
});

describe('solveCFOP', () => {
  const holds: Move[][] = [[], ['x2'], ['z', 'y'], ["x'"]];

  test.each([false, true])('solves scrambled cubes in any Hold, Two-look %p', (twoLook) => {
    for (let seed = 1; seed <= 200; seed++) {
      const cube = applyMoves(SOLVED, [...scrambleMoves(seed), ...holds[seed % holds.length]]);
      expect(isSolved(applyMoves(cube, solutionMoves(solveCFOP(cube, { twoLook }))))).toBe(true);
    }
  });

  test('has nothing to do on a solved cube', () => {
    expect(solutionMoves(solveCFOP(SOLVED))).toEqual([]);
    expect(solutionMoves(solveCFOP(applyMoves(SOLVED, ['x', 'y'])))).toEqual([]);
  });
});
