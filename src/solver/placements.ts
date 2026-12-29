import { SOLVED } from '../cube/cube';
import { applyMoves, type Move } from '../cube/moves';

/**
 * A placement is where one piece sits and how it is turned, as a single number:
 * position * 3 + twist for a corner, position * 2 + flip for an edge. Both have 24.
 * Following a few placements is much faster than turning the whole cube.
 */
export const PLACEMENTS = 24;

/** Entry p is where the Moves take a corner that starts in placement p. */
export function cornerPaths(moves: readonly Move[]): Uint8Array {
  const { corners, cornerTwists } = applyMoves(SOLVED, moves);
  return paths(corners, cornerTwists, 3);
}

/** Entry p is where the Moves take an edge that starts in placement p. */
export function edgePaths(moves: readonly Move[]): Uint8Array {
  const { edges, edgeFlips } = applyMoves(SOLVED, moves);
  return paths(edges, edgeFlips, 2);
}

function paths(from: readonly number[], turns: readonly number[], size: number): Uint8Array {
  const result = new Uint8Array(PLACEMENTS);
  from.forEach((start, end) => {
    for (let turn = 0; turn < size; turn++) {
      result[start * size + turn] = end * size + ((turn + turns[end]) % size);
    }
  });
  return result;
}
