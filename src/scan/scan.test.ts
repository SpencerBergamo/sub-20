import { describe, expect, test } from 'bun:test';

import { COLOURS, SCHEME, type ColourName } from '../cube/colours';
import { SOLVED, toStickers, type Cube } from '../cube/cube';
import { applyMoves } from '../cube/moves';
import { checkSolvable } from '../cube/solvable';
import { FACES } from '../cube/stickers';
import { scrambleMoves } from '../cube/test-scramble';
import { matchToCentres, toLab, type RGB } from './colour';
import { nameCentres, readScan } from './read-scan';
import { REAL_SCANS } from './real-scan.fixture';

const coloursOf = (cube: Cube) => toStickers(cube).map((face) => SCHEME[face]);

function measure(name: ColourName, light: number): RGB {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(COLOURS[name].slice(i, i + 2), 16) * light);
  return [r, g, b];
}

/** Captures the faces in a shuffled order, each turned by some number of quarters. */
function captureMuddled(colours: ColourName[], seed: number): RGB[][] {
  return [0, 1, 2, 3, 4, 5].map((i) => {
    const face = (i * 5 + seed) % 6;
    let cells = colours.slice(face * 9, face * 9 + 9);
    for (let n = (seed >> i) % 4; n > 0; n--) cells = [6, 3, 0, 7, 4, 1, 8, 5, 2].map((from) => cells[from]);
    return cells.map((name) => measure(name, 0.6));
  });
}

describe('readScan', () => {
  test.each(REAL_SCANS)('reads a real cube: $light', ({ captured }) => {
    const { colours, ambiguous } = readScan(captured);
    expect(checkSolvable(colours).solvable).toBe(true);
    expect(ambiguous).toBe(false);
  });

  test('names real centres in the order they were shown', () => {
    const names = REAL_SCANS.slice(1).map(({ captured }) => nameCentres(captured.map((face) => face[4])));
    expect(names).toEqual([
      ['green', 'yellow', 'blue', 'white', 'orange', 'red'],
      ['blue', 'white', 'green', 'yellow', 'orange', 'red'],
      ['yellow', 'green', 'orange', 'white', 'blue', 'red'],
    ]);
  });

  test('takes the sides in any order and any way up', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const truth = coloursOf(applyMoves(SOLVED, scrambleMoves(seed)));
      expect(readScan(captureMuddled(truth, seed))).toEqual({ colours: truth, ambiguous: false });
    }
  });

  test('reads a solved cube, and flags a nearly solved one as unclear', () => {
    const solved = coloursOf(SOLVED);
    expect(readScan(captureMuddled(solved, 3))).toEqual({ colours: solved, ambiguous: false });
    expect(readScan(captureMuddled(coloursOf(applyMoves(SOLVED, ['R'])), 3)).ambiguous).toBe(true);
  });

  test('leaves only the misread stickers to fix', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const truth = coloursOf(applyMoves(SOLVED, scrambleMoves(seed)));
      const misread = [...truth];
      const other = misread.findIndex((name, i) => i > 9 && i % 9 !== 4 && name !== truth[0]);
      [misread[0], misread[other]] = [misread[other], misread[0]];
      expect(readScan(captureMuddled(misread, seed)).colours).toEqual(misread);
    }
  });
});

describe('colours', () => {
  test('toLab matches known values', () => {
    const near = (rgb: RGB, lab: number[]) =>
      toLab(rgb).forEach((value, i) => expect(value).toBeCloseTo(lab[i], 0));
    near([255, 255, 255], [100, 0, 0]);
    near([255, 0, 0], [53.2, 80.1, 67.2]);
    near([0, 0, 255], [32.3, 79.2, -107.9]);
    near([0, 0, 0], [0, 0, 0]);
  });

  test('matches scrambled stickers in warm light with uneven brightness', () => {
    const warm: RGB[] = [
      [225, 190, 40], [205, 85, 30], [40, 130, 60], [235, 215, 170], [170, 35, 30], [25, 60, 120],
    ];
    for (let seed = 1; seed <= 50; seed++) {
      const truth = toStickers(applyMoves(SOLVED, scrambleMoves(seed))).map((f) => FACES.indexOf(f));
      const measured = truth.map((colour, i): RGB => {
        const light = 0.85 + (((i * 37 + seed * 11) % 31) / 30) * 0.3;
        const [r, g, b] = warm[colour];
        return [Math.min(255, r * light), Math.min(255, g * light), Math.min(255, b * light)];
      });
      expect(matchToCentres(measured)).toEqual(truth);
    }
  });
});
