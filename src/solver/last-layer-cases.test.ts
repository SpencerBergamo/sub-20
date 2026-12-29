import { describe, expect, test } from 'bun:test';

import { compose, isSolved, SOLVED, toStickers, type Cube } from '../cube/cube';
import { applyMove, applyMoves, type Move } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { CORNERS, EDGES } from '../cube/stickers';
import { OLL_CASES, type OLLCase } from './oll-cases';
import { PLL_CASES, type PLLCase } from './pll-cases';

const TOP = [0, 1, 2, 3];
const TOP_TURNS: Move[][] = [[], ['U'], ['U2'], ["U'"]];

/** Every list of `length` entries, each from 0 up to `options`. */
function lists(length: number, options: number): number[][] {
  if (length === 0) return [[]];
  return lists(length - 1, options).flatMap((list) =>
    Array.from({ length: options }, (_, i) => [...list, i]),
  );
}
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const orders = lists(4, 4).filter((list) => new Set(list).size === 4);
const swaps = (order: number[]) =>
  sum(order.map((a, i) => order.slice(i + 1).filter((b) => a > b).length));

/** Replaces the top-layer entries of a full piece list. */
const withTop = (top: readonly number[], all: readonly number[]) => [...top, ...all.slice(4)];

const orientedLike = (twists: number[], flips: number[]): Cube => ({
  ...SOLVED,
  cornerTwists: withTop(twists, SOLVED.cornerTwists),
  edgeFlips: withTop(flips, SOLVED.edgeFlips),
});
const permutedLike = (corners: readonly number[], edges: readonly number[]): Cube => ({
  ...SOLVED,
  corners: withTop(corners, SOLVED.corners),
  edges: withTop(edges, SOLVED.edges),
});

// Both build the cube from the pattern, without using the Algorithm.
const showingOLL = ({ corners, edges }: OLLCase['pattern']) =>
  orientedLike(
    corners.map((face, i) => CORNERS[i].indexOf(face)),
    edges.map((face, i) => EDGES[i].indexOf(face)),
  );
const showingPLL = ({ corners, edges }: PLLCase['pattern']) => permutedLike(corners, edges);

/** The same text for every way of turning the top layer of one OLL Case. */
function ollKey(cube: Cube): string {
  return TOP_TURNS.map((turn) => {
    const { cornerTwists, edgeFlips } = applyMoves(cube, turn);
    return [...cornerTwists.slice(0, 4), ...edgeFlips.slice(0, 4)].join('');
  }).sort()[0];
}

/** As ollKey, but the finished top layer may also be left a turn out of line. */
function pllKey(cube: Cube): string {
  return TOP_TURNS.flatMap((before) =>
    TOP_TURNS.map((after) => {
      const { corners, edges } = applyMoves(compose(applyMoves(SOLVED, before), cube), after);
      return [...corners.slice(0, 4), ...edges.slice(0, 4)].join('');
    }),
  ).sort()[0];
}

/** The two lower layers and centres, sticker by sticker. */
const lowerLayers = (cube: Cube) =>
  toStickers(cube).filter((_, i) => i >= 27 && i < 36 ? true : i >= 9 && i % 9 >= 3);

describe('OLL Cases', () => {
  test('are numbered 1 to 57', () => {
    expect(OLL_CASES.map(({ number }) => number)).toEqual(Array.from({ length: 57 }, (_, i) => i + 1));
  });

  test('cover every orientation of the top layer, once each', () => {
    const every = new Set(
      lists(4, 3)
        .filter((twists) => sum(twists) % 3 === 0)
        .flatMap((twists) =>
          lists(4, 2)
            .filter((flips) => sum(flips) % 2 === 0)
            .map((flips) => ollKey(orientedLike(twists, flips))),
        ),
    );
    every.delete(ollKey(SOLVED));
    expect(OLL_CASES.map(({ pattern }) => ollKey(showingOLL(pattern))).sort()).toEqual(
      [...every].sort(),
    );
  });

  test.each(OLL_CASES.map((oll) => [oll.number, oll] as const))(
    'the Algorithm for Case %d solves it',
    (_, { pattern, algorithm }) => {
      const after = applyMoves(showingOLL(pattern), parseMoves(algorithm));
      expect(TOP.map((i) => after.cornerTwists[i] + after.edgeFlips[i])).toEqual([0, 0, 0, 0]);
      expect(lowerLayers(after)).toEqual(lowerLayers(SOLVED));
    },
  );
});

describe('PLL Cases', () => {
  test('have the 21 usual names', () => {
    expect(PLL_CASES.map(({ name }) => name).join(' ')).toBe(
      'Aa Ab E F Ga Gb Gc Gd H Ja Jb Na Nb Ra Rb T Ua Ub V Y Z',
    );
  });

  test('cover every permutation of the top layer, once each', () => {
    const every = new Set(
      orders.flatMap((corners) =>
        orders
          .filter((edges) => swaps(edges) % 2 === swaps(corners) % 2)
          .map((edges) => pllKey(permutedLike(corners, edges))),
      ),
    );
    every.delete(pllKey(applyMove(SOLVED, 'U')));
    expect(PLL_CASES.map(({ pattern }) => pllKey(showingPLL(pattern))).sort()).toEqual(
      [...every].sort(),
    );
  });

  test.each(PLL_CASES.map((pll) => [pll.name, pll] as const))(
    'the Algorithm for the %s-Perm solves it',
    (_, { pattern, algorithm }) => {
      const cube = showingPLL(pattern);
      expect(isSolved(cube)).toBe(false);
      expect(applyMoves(cube, parseMoves(algorithm))).toEqual(SOLVED);
    },
  );
});
