import { describe, expect, test } from 'bun:test';
import cubeSolver from 'cube-solver';

import { SOLVED, toStickers, type Cube } from '../cube/cube';
import { applyMoves, type Move } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { EDGE_STICKERS, EDGES } from '../cube/stickers';
import { scrambleMoves } from '../cube/test-scramble';
import { crossDistances, solveCross } from './cross';

/** Judged from the stickers alone: each bottom edge matches both centres it touches. */
function hasCross(cube: Cube): boolean {
  const stickers = toStickers(cube);
  return EDGE_STICKERS.filter((_, i) => EDGES[i][0] === 'D')
    .flat()
    .every((sticker) => stickers[sticker] === stickers[Math.floor(sticker / 9) * 9 + 4]);
}

describe('solveCross', () => {
  test('does nothing when the Cross is already solved', () => {
    expect(solveCross(SOLVED)).toEqual([]);
    expect(solveCross(applyMoves(SOLVED, ['U', "y'"]))).toEqual([]);
    expect(solveCross(applyMoves(SOLVED, ['x', "y'"]))).toEqual([]);
  });

  test('solves the Cross on the bottom in every Hold', () => {
    const tilts: Move[][] = [[], ['x'], ['x2'], ["x'"], ['z'], ["z'"]];
    const spins: Move[][] = [[], ['y'], ['y2'], ["y'"]];
    for (let seed = 1; seed <= 50; seed++) {
      for (const tilt of tilts) {
        for (const spin of spins) {
          const held = applyMoves(SOLVED, [...scrambleMoves(seed), ...tilt, ...spin]);
          const moves = solveCross(held);
          expect(moves.length).toBeLessThanOrEqual(8);
          expect(hasCross(applyMoves(held, moves))).toBe(true);
        }
      }
    }
  });

  test('matches the published count of Crosses at each distance', () => {
    const counts = new Array<number>(9).fill(0);
    for (const distance of crossDistances()) if (distance !== 255) counts[distance]++;
    expect(counts).toEqual([1, 15, 158, 1394, 9809, 46381, 97254, 34966, 102]);
  });

  // cube-solver's Cross is sometimes one Move longer than it needs to be.
  test('is never longer than cube-solver, which solves the same Cross', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const scramble = scrambleMoves(seed);
      const scrambled = applyMoves(SOLVED, scramble);
      const theirs = parseMoves(cubeSolver.solve(scramble.join(' '), 'cross'));
      expect(hasCross(applyMoves(scrambled, theirs))).toBe(true);
      expect(solveCross(scrambled).length).toBeLessThanOrEqual(theirs.length);
    }
  }, 60_000);
});
