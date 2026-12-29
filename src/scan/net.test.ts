import { expect, test } from 'bun:test';

import { SCHEME } from '../cube/colours';
import { SOLVED, toStickers } from '../cube/cube';
import { applyMoves } from '../cube/moves';
import { checkNet, EMPTY_NET, type Net } from './net';

const cube = applyMoves(SOLVED, ['R', 'U', 'F2', "L'"]);
const net: Net = toStickers(cube).map((face) => SCHEME[face]);

test('reads the cube when everything fits', () => {
  expect(checkNet(net)).toEqual({ cube });
});

test('counts the stickers still to fill in', () => {
  expect(checkNet(EMPTY_NET)).toMatchObject({
    cube: null,
    message: '48 stickers left to fill in.',
  });
  expect(checkNet(net.map((c, i) => (i === 0 ? null : c)))).toMatchObject({
    message: '1 sticker left to fill in.',
  });
});

test('says which colours are miscounted', () => {
  const solved = toStickers(SOLVED).map((face) => SCHEME[face]);
  expect(checkNet(solved.map((c, i) => (i === 0 ? 'white' : c)))).toMatchObject({
    message: 'Each colour needs nine stickers. This has 8 yellow and 10 white.',
    suspects: [],
  });
});
