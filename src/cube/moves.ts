import { compose, readPieces, SOLVED, toStickers, type Cube, type PieceReading } from './cube';
import {
  CENTRE_STICKERS,
  CORNERS,
  CORNER_STICKERS,
  EDGES,
  EDGE_STICKERS,
  FACES,
  stickerAt,
  STICKER_PLACES,
  type Vector,
} from './stickers';

type Turn = {
  axis: 'x' | 'y' | 'z';
  /** Which layers turn, by coordinate along the axis. */
  layers: readonly number[];
  /** Clockwise quarter turns, seen from the positive end of the axis (R, U or F). */
  quarters: 1 | -1;
};

export const TURNS = {
  U: { axis: 'y', layers: [1], quarters: 1 },
  D: { axis: 'y', layers: [-1], quarters: -1 },
  R: { axis: 'x', layers: [1], quarters: 1 },
  L: { axis: 'x', layers: [-1], quarters: -1 },
  F: { axis: 'z', layers: [1], quarters: 1 },
  B: { axis: 'z', layers: [-1], quarters: -1 },
  u: { axis: 'y', layers: [0, 1], quarters: 1 },
  d: { axis: 'y', layers: [-1, 0], quarters: -1 },
  r: { axis: 'x', layers: [0, 1], quarters: 1 },
  l: { axis: 'x', layers: [-1, 0], quarters: -1 },
  f: { axis: 'z', layers: [0, 1], quarters: 1 },
  b: { axis: 'z', layers: [-1, 0], quarters: -1 },
  // Slices follow a neighbouring face: M follows L, E follows D, S follows F.
  M: { axis: 'x', layers: [0], quarters: -1 },
  E: { axis: 'y', layers: [0], quarters: -1 },
  S: { axis: 'z', layers: [0], quarters: 1 },
  x: { axis: 'x', layers: [-1, 0, 1], quarters: 1 },
  y: { axis: 'y', layers: [-1, 0, 1], quarters: 1 },
  z: { axis: 'z', layers: [-1, 0, 1], quarters: 1 },
} as const satisfies Record<string, Turn>;

export type MoveFamily = keyof typeof TURNS;
export type Move = MoveFamily | `${MoveFamily}'` | `${MoveFamily}2`;

export const MOVE_FAMILIES = Object.keys(TURNS) as MoveFamily[];

const AXIS_INDEX = { x: 0, y: 1, z: 2 } as const;

/** One clockwise quarter turn about an axis. */
const ROTATE: Record<Turn['axis'], (v: Vector) => Vector> = {
  x: ([x, y, z]) => [x, z, 0 - y],
  y: ([x, y, z]) => [0 - z, y, x],
  z: ([x, y, z]) => [y, 0 - x, z],
};

/** Works out a quarter turn by moving the stickers of a solved cube through space. */
function quarterTurn({ axis, layers, quarters }: Turn): Cube {
  const before = toStickers(SOLVED);
  const after = [...before];
  STICKER_PLACES.forEach(({ position, normal }, from) => {
    if (!layers.includes(position[AXIS_INDEX[axis]])) return;
    let to = { position, normal };
    for (let i = 0; i < (quarters === 1 ? 1 : 3); i++) {
      to = { position: ROTATE[axis](to.position), normal: ROTATE[axis](to.normal) };
    }
    after[stickerAt(to.position, to.normal)] = before[from];
  });

  // Turning a real cube always leaves real pieces.
  const corners = readPieces(after, CORNER_STICKERS, CORNERS) as PieceReading[];
  const edges = readPieces(after, EDGE_STICKERS, EDGES) as PieceReading[];
  return {
    corners: corners.map(({ piece }) => piece),
    cornerTwists: corners.map(({ turn }) => turn),
    edges: edges.map(({ piece }) => piece),
    edgeFlips: edges.map(({ turn }) => turn),
    centres: CENTRE_STICKERS.map((sticker) => FACES.indexOf(after[sticker])),
  };
}

const MOVE_EFFECTS = new Map<Move, Cube>(
  MOVE_FAMILIES.flatMap((family): [Move, Cube][] => {
    const once = quarterTurn(TURNS[family]);
    const twice = compose(once, once);
    return [
      [family, once],
      [`${family}2`, twice],
      [`${family}'`, compose(twice, once)],
    ];
  }),
);

export const ALL_MOVES: readonly Move[] = [...MOVE_EFFECTS.keys()];

export function applyMove(cube: Cube, move: Move): Cube {
  return compose(cube, MOVE_EFFECTS.get(move)!);
}

export function applyMoves(cube: Cube, moves: readonly Move[]): Cube {
  return moves.reduce(applyMove, cube);
}
