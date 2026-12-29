import { expect, test } from 'bun:test';

import { SOLVED, toStickers } from '../cube/cube';
import { applyMove, applyMoves } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { TOP_VIEW } from './top-view';

/** Draws the view as text, one letter per sticker. */
function draw(colours: readonly string[]): string[] {
  const rows = Array.from({ length: 5 }, () => new Array(5).fill(' '));
  for (const { sticker, column, row } of TOP_VIEW) rows[row][column] = colours[sticker];
  return rows.map((row) => row.join(''));
}

test('shows the top with each side along its own edge', () => {
  expect(draw(toStickers(SOLVED))).toEqual([' BBB ', 'LUUUR', 'LUUUR', 'LUUUR', ' FFF ']);
});

test('turns clockwise with U', () => {
  expect(draw(toStickers(applyMove(SOLVED, 'U')))).toEqual([
    ' LLL ',
    'FUUUB',
    'FUUUB',
    'FUUUB',
    ' RRR ',
  ]);
});

test('draws the Sune Case the way algorithm sheets do', () => {
  // Front-left corner done; the others face the front, the right and the back.
  const cube = applyMoves(SOLVED, parseMoves("R U2 R' U' R U' R'"));
  const picture = draw(toStickers(cube).map((face) => (face === 'U' ? 'U' : '.')));
  expect(picture).toEqual([' U.. ', '..U.U', '.UUU.', '.UU..', ' ..U ']);
});
