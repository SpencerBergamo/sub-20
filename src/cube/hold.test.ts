import { expect, test } from 'bun:test';

import { COLOURS, SCHEME, type ColourName } from './colours';
import { compose, isSolved, SOLVED, stickerOrigins, toStickers } from './cube';
import { describeHold, holdFor } from './hold';
import { applyMoves } from './moves';
import { scrambleMoves } from './test-scramble';

const NAMES = Object.keys(COLOURS) as ColourName[];

test('the usual Hold leaves the cube as it was read', () => {
  expect(holdFor('white')).toEqual(SOLVED);
  expect(describeHold(SOLVED)).toEqual({ top: 'yellow', front: 'green' });
});

test.each(NAMES)('puts %s on the bottom', (colour) => {
  const hold = holdFor(colour);
  expect(isSolved(hold)).toBe(true);
  expect(SCHEME[toStickers(hold)[31]]).toBe(colour);
});

test('sticker origins show where a turned cube got each sticker', () => {
  const cube = applyMoves(SOLVED, scrambleMoves(3));
  for (const colour of NAMES) {
    const hold = holdFor(colour);
    const stickers = toStickers(cube);
    expect(stickerOrigins(hold).map((origin) => stickers[origin])).toEqual(
      toStickers(compose(cube, hold)),
    );
  }
});
