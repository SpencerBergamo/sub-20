import { ALL_MOVES, type Move } from './moves';

const FACE_MOVES = ALL_MOVES.filter((move) => /^[URFDLB]/.test(move));

/** For tests: the same seed always gives the same scramble, so a failure can be reproduced. */
export function scrambleMoves(seed: number): Move[] {
  let state = seed;
  return Array.from({ length: 40 }, () => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    return FACE_MOVES[(state >>> 16) % FACE_MOVES.length];
  });
}
