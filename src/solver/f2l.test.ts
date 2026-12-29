import { describe, expect, test } from 'bun:test';

import { SOLVED, toStickers, type Cube } from '../cube/cube';
import { ALL_MOVES, applyMoves, type Move } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { EDGE_STICKERS, CORNER_STICKERS, FACES, type Face } from '../cube/stickers';
import { scrambleMoves } from '../cube/test-scramble';
import { solveCross } from './cross';
import { countMoves, solveF2L } from './f2l';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

function withCross(seed: number, hold: Move[] = []): Cube {
  const scrambled = applyMoves(SOLVED, [...scrambleMoves(seed), ...hold]);
  return applyMoves(scrambled, solveCross(scrambled));
}

const centreOf = (sticker: number) => Math.floor(sticker / 9) * 9 + 4;

function matchCentres(cube: Cube, stickers: number[]): boolean {
  const colours = toStickers(cube);
  return stickers.every((sticker) => colours[sticker] === colours[centreOf(sticker)]);
}

/** Stickers of the lower two layers: all of D, and the bottom two rows of each side. */
const LOWER = Array.from({ length: 54 }, (_, i) => i).filter((i) => {
  const face = FACES[Math.floor(i / 9)];
  return face === 'D' || (face !== 'U' && i % 9 >= 3);
});
const CROSS = EDGE_STICKERS.slice(4, 8).flat();

/** The Pairs in place, each named by its two side colours. */
function solvedPairs(cube: Cube): string[] {
  const colours = toStickers(cube);
  return [0, 1, 2, 3].flatMap((slot) => {
    const edge = EDGE_STICKERS[8 + slot];
    const solved = matchCentres(cube, [...edge, ...CORNER_STICKERS[4 + slot]]);
    return solved ? [pairName(edge.map((sticker) => colours[sticker]))] : [];
  });
}
const pairName = (faces: readonly Face[]) => [...faces].sort().join('');

describe('solveF2L', () => {
  test('solves the lower two layers', () => {
    for (const seed of SEEDS) {
      const cube = withCross(seed);
      const moves = solveF2L(cube).flatMap(({ setup, algorithm }) => [...setup, ...algorithm]);
      expect(matchCentres(applyMoves(cube, moves), LOWER)).toBe(true);
    }
  });

  test('works with any colour on the bottom', () => {
    for (const tilt of ['x', 'x2', "x'", 'z', "z'"] as const) {
      for (const seed of SEEDS.slice(0, 20)) {
        const cube = withCross(seed, [tilt]);
        const moves = solveF2L(cube).flatMap(({ setup, algorithm }) => [...setup, ...algorithm]);
        expect(matchCentres(applyMoves(cube, moves), LOWER)).toBe(true);
      }
    }
  });

  test('each Step solves the Pair it names and keeps everything already solved', () => {
    for (const seed of SEEDS) {
      let cube = withCross(seed);
      for (const step of solveF2L(cube)) {
        const before = solvedPairs(cube);
        expect(before).not.toContain(pairName(step.pair));
        cube = applyMoves(cube, step.setup);
        expect(matchCentres(cube, CROSS)).toBe(true);
        expect(solvedPairs(cube)).toEqual(expect.arrayContaining(before));
        cube = applyMoves(cube, step.algorithm);
        expect(matchCentres(cube, CROSS)).toBe(true);
        expect(solvedPairs(cube)).toEqual(expect.arrayContaining([...before, pairName(step.pair)]));
      }
    }
  });

  test('the Algorithm in each Step is exactly the one listed for its Case', () => {
    for (const seed of SEEDS) {
      for (const step of solveF2L(withCross(seed))) {
        expect(step.algorithm).toEqual(parseMoves(step.case.algorithm));
      }
    }
  });

  // Whatever the Hold, the same order is available for at most one extra rotation, so a
  // larger difference would mean a better order had been missed.
  test('finds an equally good order from every side', () => {
    for (const seed of SEEDS) {
      const cube = withCross(seed);
      const counts = ([[], ['y'], ['y2'], ["y'"]] as Move[][]).map((turn) =>
        countMoves(solveF2L(applyMoves(cube, turn))),
      );
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    }
  });

  test('skips Pairs that are already solved', () => {
    expect(solveF2L(SOLVED)).toEqual([]);
    const steps = solveF2L(applyMoves(SOLVED, parseMoves("R U R' U'")));
    expect(steps.map(({ pair }) => pair)).toEqual([['F', 'R']]);
  });

  test('refuses a cube without a Cross', () => {
    expect(() => solveF2L(applyMoves(SOLVED, [ALL_MOVES[0], 'F']))).toThrow('Cross');
  });
});
