import { describe, expect, test } from 'bun:test';

import { SOLVED, toStickers, type Cube } from '../cube/cube';
import { applyMoves } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { CORNERS, EDGES, type Face } from '../cube/stickers';
import { F2L_CASES, type F2LPattern } from './f2l-cases';

const cornerNamed = (name: string) => CORNERS.findIndex((faces) => faces.join('') === name);
const edgeNamed = (name: string) => EDGES.findIndex((faces) => faces.join('') === name);

/** Puts a piece in a position, and whatever was there into the piece's own place. */
function place(pieces: readonly number[], piece: number, position: number): number[] {
  return pieces.map((other, i) => (i === position ? piece : i === piece ? pieces[position] : other));
}

/** Builds the cube a pattern describes, without using the Algorithm. */
function cubeShowing({ corner, bottomColourOn, edge, frontColourOn }: F2LPattern): Cube {
  const cornerAt = cornerNamed(corner);
  const edgeAt = edgeNamed(edge);
  const cornerTwists = [...SOLVED.cornerTwists];
  const edgeFlips = [...SOLVED.edgeFlips];
  cornerTwists[cornerAt] = CORNERS[cornerAt].indexOf(bottomColourOn);
  edgeFlips[edgeAt] = EDGES[edgeAt].indexOf(frontColourOn);
  return {
    ...SOLVED,
    corners: place(SOLVED.corners, cornerNamed('DFR'), cornerAt),
    edges: place(SOLVED.edges, edgeNamed('FR'), edgeAt),
    cornerTwists,
    edgeFlips,
  };
}

/** The lower two layers as stickers: all of D, and the bottom two rows of each side. */
function lowerLayers(cube: Cube): (Face | null)[] {
  return toStickers(cube).map((sticker, i) => {
    const face = Math.floor(i / 9);
    return face === 0 || (face !== 3 && i % 9 < 3) ? null : sticker;
  });
}

/** Every way the front-right Pair can sit, apart from solved, ignoring turns of the top layer. */
function everyPattern(): F2LPattern[] {
  const patterns: F2LPattern[] = [];
  for (const bottomColourOn of ['U', 'R', 'F'] as const) {
    for (const edge of ['UR', 'UF', 'UL', 'UB', 'FR'] as const) {
      for (const frontColourOn of [...edge] as Face[]) {
        patterns.push({ corner: 'URF', bottomColourOn, edge, frontColourOn });
      }
    }
  }
  for (const bottomColourOn of ['D', 'F', 'R'] as const) {
    const shared = { corner: 'DFR', bottomColourOn } as const;
    patterns.push({ ...shared, edge: 'UR', frontColourOn: 'U' });
    patterns.push({ ...shared, edge: 'UF', frontColourOn: 'F' });
    patterns.push({ ...shared, edge: 'FR', frontColourOn: 'R' });
    if (bottomColourOn !== 'D') patterns.push({ ...shared, edge: 'FR', frontColourOn: 'F' });
  }
  return patterns;
}

describe('F2L Cases', () => {
  test('are numbered 1 to 41', () => {
    expect(F2L_CASES.map(({ number }) => number)).toEqual(Array.from({ length: 41 }, (_, i) => i + 1));
  });

  test('cover every way the Pair can sit, once each', () => {
    const key = (pattern: F2LPattern) =>
      [pattern.corner, pattern.bottomColourOn, pattern.edge, pattern.frontColourOn].join(' ');
    expect(F2L_CASES.map(({ pattern }) => key(pattern)).sort()).toEqual(
      everyPattern().map(key).sort(),
    );
  });

  test.each(F2L_CASES.map((f2l) => [f2l.number, f2l] as const))(
    'the Algorithm for Case %d solves it',
    (_, { pattern, algorithm }) => {
      const cube = cubeShowing(pattern);
      expect(lowerLayers(cube)).not.toEqual(lowerLayers(SOLVED));
      expect(lowerLayers(applyMoves(cube, parseMoves(algorithm)))).toEqual(lowerLayers(SOLVED));
    },
  );
});
