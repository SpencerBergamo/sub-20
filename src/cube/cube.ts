import {
  CENTRE_STICKERS,
  CORNERS,
  CORNER_STICKERS,
  EDGES,
  EDGE_STICKERS,
  FACES,
  STICKER_COUNT,
  type Face,
} from './stickers';

/**
 * A cube state, piece by piece. Entry i of each list describes what sits in
 * position i, numbered as in CORNERS, EDGES and FACES.
 */
export type Cube = {
  readonly corners: readonly number[];
  /** Clockwise thirds of a turn away from oriented: 0, 1 or 2. */
  readonly cornerTwists: readonly number[];
  readonly edges: readonly number[];
  /** 1 when flipped, otherwise 0. */
  readonly edgeFlips: readonly number[];
  /** Centres move only under slice Moves, wide Moves and whole-cube rotations. */
  readonly centres: readonly number[];
};

export const SOLVED: Cube = {
  corners: CORNERS.map((_, i) => i),
  cornerTwists: CORNERS.map(() => 0),
  edges: EDGES.map((_, i) => i),
  edgeFlips: EDGES.map(() => 0),
  centres: FACES.map((_, i) => i),
};

/** The state reached by doing whatever produced `first`, then whatever produced `second`. */
export function compose(first: Cube, second: Cube): Cube {
  return {
    corners: second.corners.map((from) => first.corners[from]),
    cornerTwists: second.corners.map(
      (from, i) => (first.cornerTwists[from] + second.cornerTwists[i]) % 3,
    ),
    edges: second.edges.map((from) => first.edges[from]),
    edgeFlips: second.edges.map((from, i) => (first.edgeFlips[from] + second.edgeFlips[i]) % 2),
    centres: second.centres.map((from) => first.centres[from]),
  };
}

export type PieceReading = { piece: number; turn: number };

/**
 * Identifies the piece in each position from its stickers, where every sticker is
 * named by the face its colour belongs to. `null` marks a combination that no real
 * piece has.
 */
export function readPieces(
  stickers: readonly Face[],
  positions: readonly (readonly number[])[],
  pieces: readonly (readonly Face[])[],
): (PieceReading | null)[] {
  return positions.map((position) => {
    const size = position.length;
    for (let piece = 0; piece < pieces.length; piece++) {
      for (let turn = 0; turn < size; turn++) {
        if (pieces[piece].every((face, i) => stickers[position[(i + turn) % size]] === face)) {
          return { piece, turn };
        }
      }
    }
    return null;
  });
}

/** The 54 stickers, each named by the face its colour belongs to on a solved cube. */
export function toStickers(cube: Cube): Face[] {
  const stickers = new Array<Face>(STICKER_COUNT);
  const place = (
    positions: readonly (readonly number[])[],
    pieces: readonly (readonly Face[])[],
    placed: readonly number[],
    turns: readonly number[],
  ) =>
    positions.forEach((position, i) =>
      pieces[placed[i]].forEach((face, j) => {
        stickers[position[(j + turns[i]) % position.length]] = face;
      }),
    );

  place(CORNER_STICKERS, CORNERS, cube.corners, cube.cornerTwists);
  place(EDGE_STICKERS, EDGES, cube.edges, cube.edgeFlips);
  CENTRE_STICKERS.forEach((sticker, i) => {
    stickers[sticker] = FACES[cube.centres[i]];
  });
  return stickers;
}

/** True when every face is one colour, however the whole cube is being held. */
export function isSolved(cube: Cube): boolean {
  return toStickers(cube).every(
    (face, i, stickers) => face === stickers[CENTRE_STICKERS[Math.floor(i / 9)]],
  );
}
