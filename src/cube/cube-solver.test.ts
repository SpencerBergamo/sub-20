import { expect, test } from 'bun:test';
import cubeSolver from 'cube-solver';

import { isSolved, SOLVED } from './cube';
import { applyMoves } from './moves';
import { parseMoves } from './notation';
import { scrambleMoves } from './test-scramble';

// Slow, and so in its own file: cube-solver takes about 15 seconds to set itself up.
test('cube-solver solutions solve our cube', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const scramble = scrambleMoves(seed);
    const scrambled = applyMoves(SOLVED, scramble);
    const solution = parseMoves(cubeSolver.solve(scramble.join(' '), 'kociemba'));
    expect(isSolved(scrambled)).toBe(false);
    expect(isSolved(applyMoves(scrambled, solution))).toBe(true);
  }
}, 120_000);
