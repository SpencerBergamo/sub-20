import { describe, expect, test } from 'bun:test';

import { compose, isSolved } from '../cube/cube';
import { holdFor, nameByCentres } from '../cube/hold';
import { applyMoves } from '../cube/moves';
import { buildWalkthrough } from '../walkthrough/walkthrough';
import { CASE_SETS, caseNames, openCase } from './library';

const all = CASE_SETS.flatMap(caseNames);

test('holds every Case once', () => {
  expect(CASE_SETS.map((set) => caseNames(set).length)).toEqual([41, 60, 21]);
  expect(new Set(all).size).toBe(all.length);
  expect(openCase('nonsense', 'white')).toBeUndefined();
});

describe.each(all)('%s', (name) => {
  test('its Setup and Algorithm go from solved to solved in one Hold', () => {
    for (const colour of ['white', 'green'] as const) {
      const { cube, setup, algorithm } = openCase(name, colour)!;
      const solved = holdFor(colour);
      expect(applyMoves(solved, setup)).toEqual(cube);
      expect(cube.centres).toEqual(solved.centres);
      expect(isSolved(applyMoves(cube, algorithm))).toBe(true);
    }
  });

  test('the solver recognises its Setup as the same Case', () => {
    const { cube, onlyTwoLook } = openCase(name, 'white')!;
    const [first] = buildWalkthrough(cube, { twoLook: onlyTwoLook }).steps;
    expect(first.case?.name).toBe(name);
  });
});

test('shows the same Case whatever the starting colour', () => {
  for (const name of all) {
    const white = openCase(name, 'white')!;
    const red = openCase(name, 'red')!;
    expect(nameByCentres(red.cube)).toEqual(white.cube);
    expect(red.highlighted).toEqual(white.highlighted);
    expect(compose(holdFor('white'), white.cube)).toEqual(white.cube);
  }
});
