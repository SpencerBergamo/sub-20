import { SOLVED, type Cube } from '../cube/cube';
import { nameByCentres } from '../cube/hold';
import { applyMove, type Move } from '../cube/moves';
import { EDGES } from '../cube/stickers';

/** Listed most comfortable first: of equally short solutions, the search takes the earliest. */
const CROSS_MOVES = (['R', 'L', 'U', 'D', 'F', 'B'] as const).flatMap((face): Move[] => [
  face,
  `${face}'`,
  `${face}2`,
]);

const CROSS_EDGES = EDGES.flatMap((faces, edge) => (faces[0] === 'D' ? [edge] : []));

/** Ways one edge can sit: 12 positions, each flipped or not, numbered position * 2 + flip. */
const PLACEMENTS = 24;
/** Bits needed to hold one placement. */
const BITS = 5;
const MASK = (1 << BITS) - 1;
/** 12 × 11 × 10 × 9 arrangements of the four edges, each flipped or not. */
const STATE_COUNT = 190_080;
const UNREACHED = 255;

/** NEXT_PLACEMENT[move][placement] is where the Move takes an edge from that placement. */
const NEXT_PLACEMENT = CROSS_MOVES.map((move) => {
  const next = new Uint8Array(PLACEMENTS);
  const { edges, edgeFlips } = applyMove(SOLVED, move);
  edges.forEach((from, to) => {
    for (const flip of [0, 1]) next[from * 2 + flip] = to * 2 + ((flip + edgeFlips[to]) % 2);
  });
  return next;
});

/** The four Cross edges' placements packed into one number, five bits each. */
function crossState(cube: Cube): number {
  return CROSS_EDGES.reduce((state, edge) => {
    const position = cube.edges.indexOf(edge);
    return (state << BITS) | (position * 2 + cube.edgeFlips[position]);
  }, 0);
}

function nextState(state: number, move: number): number {
  const next = NEXT_PLACEMENT[move];
  return (
    (next[state >> (3 * BITS)] << (3 * BITS)) |
    (next[(state >> (2 * BITS)) & MASK] << (2 * BITS)) |
    (next[(state >> BITS) & MASK] << BITS) |
    next[state & MASK]
  );
}

/** Fewest Moves to the Cross from every state, found by working outwards from solved. */
function buildDistances(): Uint8Array {
  const distances = new Uint8Array(1 << (4 * BITS)).fill(UNREACHED);
  const solved = crossState(SOLVED);
  distances[solved] = 0;
  const queue = new Uint32Array(STATE_COUNT);
  queue[0] = solved;
  let queued = 1;
  for (let i = 0; i < queued; i++) {
    const state = queue[i];
    for (let move = 0; move < CROSS_MOVES.length; move++) {
      const next = nextState(state, move);
      if (distances[next] === UNREACHED) {
        distances[next] = distances[state] + 1;
        queue[queued++] = next;
      }
    }
  }
  return distances;
}

let distances: Uint8Array | undefined;

/** Built on first use and then kept. Call it early to get the wait out of the way. */
export function crossDistances(): Uint8Array {
  return (distances ??= buildDistances());
}

/**
 * The shortest Moves that solve the Cross on the bottom face as the cube is held,
 * lined up with the side centres. Never more than eight.
 */
export function solveCross(cube: Cube): Move[] {
  const table = crossDistances();
  const moves: Move[] = [];
  let state = crossState(nameByCentres(cube));
  while (table[state] > 0) {
    const closer = CROSS_MOVES.findIndex((_, i) => table[nextState(state, i)] < table[state]);
    moves.push(CROSS_MOVES[closer]);
    state = nextState(state, closer);
  }
  return moves;
}
