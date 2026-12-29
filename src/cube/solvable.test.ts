import { describe, expect, test } from 'bun:test';

import { SOLVED, toStickers, type Cube } from './cube';
import { applyMoves } from './moves';
import { checkSolvable, type SolvableProblem } from './solvable';
import { CORNER_STICKERS, EDGE_STICKERS } from './stickers';
import { scrambleMoves } from './test-scramble';

const scramble = (seed: number) => applyMoves(SOLVED, scrambleMoves(seed));

function problemWith(stickers: readonly string[]): SolvableProblem | null {
  const result = checkSolvable(stickers);
  return result.solvable ? null : result.problem;
}

function swap<T>(items: readonly T[], a: number, b: number): T[] {
  const copy = [...items];
  [copy[a], copy[b]] = [copy[b], copy[a]];
  return copy;
}

const twistCorner = (cube: Cube, by: number): Cube => ({
  ...cube,
  cornerTwists: cube.cornerTwists.map((twist, i) => (i === 3 ? (twist + by) % 3 : twist)),
});
const flipEdge = (cube: Cube): Cube => ({
  ...cube,
  edgeFlips: cube.edgeFlips.map((flip, i) => (i === 7 ? 1 - flip : flip)),
});
const swapEdges = (cube: Cube): Cube => ({ ...cube, edges: swap(cube.edges, 2, 9) });
const swapCorners = (cube: Cube): Cube => ({ ...cube, corners: swap(cube.corners, 0, 6) });

describe('checkSolvable', () => {
  test('reads back every scrambled cube exactly', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const cube = scramble(seed);
      expect(checkSolvable(toStickers(cube))).toEqual({ solvable: true, cube });
    }
  });

  test('works with any six colour names', () => {
    const colours = { U: 'teal', R: 'pink', F: 'black', D: 'lime', L: 'grey', B: 'gold' };
    const cube = scramble(7);
    expect(checkSolvable(toStickers(cube).map((face) => colours[face]))).toEqual({
      solvable: true,
      cube,
    });
  });

  test('reports two centres of the same colour', () => {
    const stickers: string[] = toStickers(SOLVED);
    stickers[13] = 'U';
    expect(problemWith(stickers)).toEqual({ kind: 'repeated-centre', suspects: [4, 13] });
  });

  test('reports a miscounted colour and highlights the overused one', () => {
    const stickers: string[] = toStickers(SOLVED);
    stickers[9] = 'U';
    expect(problemWith(stickers)).toEqual({
      kind: 'colour-count',
      counts: { U: 10, R: 8, F: 9, D: 9, L: 9, B: 9 },
      suspects: [0, 1, 2, 3, 5, 6, 7, 8, 9],
    });
  });

  test('highlights a colour that no centre has', () => {
    const stickers: string[] = toStickers(SOLVED);
    stickers[20] = 'purple';
    expect(problemWith(stickers)).toMatchObject({ kind: 'colour-count', suspects: [20] });
  });

  test('reports pieces that do not exist', () => {
    // Trading the U sticker of UF for the F sticker of DF leaves F-F and D-U.
    const [upOfUF] = EDGE_STICKERS[1];
    const [, frontOfDF] = EDGE_STICKERS[5];
    const problem = problemWith(swap(toStickers(SOLVED), upOfUF, frontOfDF));
    expect(problem).toEqual({
      kind: 'impossible-piece',
      suspects: [...EDGE_STICKERS[1], ...EDGE_STICKERS[5]],
    });
  });

  test('reports a mirrored corner as impossible', () => {
    const [, right, front] = CORNER_STICKERS[0];
    expect(problemWith(swap(toStickers(SOLVED), right, front))).toEqual({
      kind: 'impossible-piece',
      suspects: CORNER_STICKERS[0],
    });
  });

  test('reports duplicated pieces', () => {
    // Trading the side stickers of UR and DF leaves UF and DR, which already exist.
    const [, rightOfUR] = EDGE_STICKERS[0];
    const [, frontOfDF] = EDGE_STICKERS[5];
    expect(problemWith(swap(toStickers(SOLVED), rightOfUR, frontOfDF))).toEqual({
      kind: 'duplicate-piece',
      suspects: [0, 1, 4, 5].flatMap((edge) => EDGE_STICKERS[edge]),
    });
  });

  test('tells apart all twelve ways a cube can be reassembled', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const twist of [0, 1, 2]) {
        for (const flipped of [false, true]) {
          for (const swapped of [false, true]) {
            let cube = twistCorner(scramble(seed), twist);
            if (flipped) cube = flipEdge(cube);
            if (swapped) cube = seed % 2 ? swapEdges(cube) : swapCorners(cube);
            const expected = twist
              ? 'twisted-corner'
              : flipped
                ? 'flipped-edge'
                : swapped
                  ? 'swapped-pieces'
                  : undefined;
            expect(problemWith(toStickers(cube))?.kind).toBe(expected);
          }
        }
      }
    }
  });

  test('accepts a corner swap together with an edge swap', () => {
    expect(problemWith(toStickers(swapCorners(swapEdges(SOLVED))))).toBeNull();
  });

  test('refuses a list that is not 54 stickers', () => {
    expect(() => checkSolvable(['U'])).toThrow(RangeError);
  });
});
