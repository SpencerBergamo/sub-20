import { describe, expect, test } from 'bun:test';
import { cube3x3x3 } from 'cubing/puzzles';

import { isSolved, SOLVED } from './cube';
import { ALL_MOVES, applyMove, applyMoves } from './moves';
import { invertMoves, parseMoves } from './notation';
import { CORNERS, EDGES, FACES } from './stickers';

// The order in which cubing.js numbers pieces, spelled with our piece names.
const CUBING_CORNERS = ['URF', 'UBR', 'ULB', 'UFL', 'DFR', 'DLF', 'DBL', 'DRB'];
const CUBING_EDGES = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL'];
const CUBING_CENTRES = ['U', 'L', 'F', 'R', 'B', 'D'];

/** Renumbers a cubing.js piece list into our order. */
function renumber(theirs: string[], ours: string[], pieces: number[]) {
  return ours.map((name) => ours.indexOf(theirs[pieces[theirs.indexOf(name)]]));
}

const names = (pieces: readonly (readonly string[])[]) => pieces.map((faces) => faces.join(''));

describe('Moves', () => {
  test('there are 18 families in three amounts', () => {
    expect(ALL_MOVES).toHaveLength(54);
  });

  test.each([...ALL_MOVES])('%s matches cubing.js', async (move) => {
    const kpuzzle = await cube3x3x3.kpuzzle();
    const { CORNERS: corners, EDGES: edges, CENTERS: centres } = kpuzzle
      .defaultPattern()
      .applyAlg(move).patternData;
    const cube = applyMove(SOLVED, move);

    expect(cube.corners).toEqual(renumber(CUBING_CORNERS, names(CORNERS), corners.pieces));
    expect(cube.edges).toEqual(renumber(CUBING_EDGES, names(EDGES), edges.pieces));
    expect(cube.centres).toEqual(renumber(CUBING_CENTRES, [...FACES], centres.pieces));
    expect(cube.cornerTwists).toEqual(
      names(CORNERS).map((name) => corners.orientation[CUBING_CORNERS.indexOf(name)]),
    );
    expect(cube.edgeFlips).toEqual(
      names(EDGES).map((name) => edges.orientation[CUBING_EDGES.indexOf(name)]),
    );
  });

  test('the T-Perm undoes itself, but only the second time', () => {
    const tPerm = parseMoves("R U R' U' R' F R2 U' R' U' R U R' F'");
    const once = applyMoves(SOLVED, tPerm);
    expect(isSolved(once)).toBe(false);
    expect(applyMoves(once, tPerm)).toEqual(SOLVED);
  });

  test('a rotated solved cube is still solved', () => {
    const rotated = applyMoves(SOLVED, ['x', "y'", 'z2']);
    expect(rotated).not.toEqual(SOLVED);
    expect(isSolved(rotated)).toBe(true);
    expect(isSolved(applyMove(rotated, 'M'))).toBe(false);
  });
});

describe('notation', () => {
  test('reads alternative spellings', () => {
    expect(parseMoves("Rw U2' R3 (M' U)2")).toEqual(['r', 'U2', "R'", "M'", 'U', "M'", 'U']);
    expect(parseMoves('')).toEqual([]);
  });

  test.each(['2R', '3Rw', 'Q', 'R U)'])('rejects %s', (notation) => {
    expect(() => parseMoves(notation)).toThrow();
  });

  test('inverted Moves undo the originals', () => {
    expect(invertMoves(['R', "U'", 'F2'])).toEqual(['F2', 'U', "R'"]);
    expect(applyMoves(SOLVED, [...ALL_MOVES, ...invertMoves(ALL_MOVES)])).toEqual(SOLVED);
  });
});
