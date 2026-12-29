/**
 * Sticker layout and geometry. The 54 stickers are listed face by face in the
 * order U R F D L B, each face read left to right, top to bottom as on the Net.
 */

export const FACES = ['U', 'R', 'F', 'D', 'L', 'B'] as const;
export type Face = (typeof FACES)[number];

export const STICKER_COUNT = 54;

/** x points right, y up, z towards the user. */
export type Vector = readonly [x: number, y: number, z: number];

/** Outward normal of each face, then the directions its columns and rows run on the Net. */
const FACE_AXES: Record<Face, { normal: Vector; right: Vector; down: Vector }> = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] },
};

export type StickerPlace = {
  /** Centre of the small cube the sticker is on; each coordinate is -1, 0 or 1. */
  position: Vector;
  /** The direction the sticker faces. */
  normal: Vector;
};

export const STICKER_PLACES: readonly StickerPlace[] = FACES.flatMap((face) => {
  const { normal, right, down } = FACE_AXES[face];
  return Array.from({ length: 9 }, (_, i) => {
    const column = (i % 3) - 1;
    const row = Math.floor(i / 3) - 1;
    const along = (axis: 0 | 1 | 2) => normal[axis] + column * right[axis] + row * down[axis];
    return { position: [along(0), along(1), along(2)] as const, normal };
  });
});

export function stickerAt(position: Vector, normal: Vector): number {
  const same = (a: Vector, b: Vector) => a.every((value, axis) => value === b[axis]);
  return STICKER_PLACES.findIndex(
    (place) => same(place.position, position) && same(place.normal, normal),
  );
}

/** The stickers of the piece touching the given faces, in the order the faces are named. */
function pieceStickers(faces: readonly Face[]): number[] {
  const normals = faces.map((face) => FACE_AXES[face].normal);
  const along = (axis: 0 | 1 | 2) => normals.reduce((sum, normal) => sum + normal[axis], 0);
  const position: Vector = [along(0), along(1), along(2)];
  return normals.map((normal) => stickerAt(position, normal));
}

/**
 * Pieces are numbered by their place in these lists, and so are the positions they
 * sit in. Corner faces run clockwise from U or D. Edge faces start with U or D, or
 * with F or B for the middle layer.
 */
export const CORNERS: readonly (readonly Face[])[] = [
  ['U', 'R', 'F'],
  ['U', 'F', 'L'],
  ['U', 'L', 'B'],
  ['U', 'B', 'R'],
  ['D', 'F', 'R'],
  ['D', 'L', 'F'],
  ['D', 'B', 'L'],
  ['D', 'R', 'B'],
];

export const EDGES: readonly (readonly Face[])[] = [
  ['U', 'R'],
  ['U', 'F'],
  ['U', 'L'],
  ['U', 'B'],
  ['D', 'R'],
  ['D', 'F'],
  ['D', 'L'],
  ['D', 'B'],
  ['F', 'R'],
  ['F', 'L'],
  ['B', 'L'],
  ['B', 'R'],
];

export const CORNER_STICKERS = CORNERS.map(pieceStickers);
export const EDGE_STICKERS = EDGES.map(pieceStickers);
export const CENTRE_STICKERS = FACES.map((_, face) => face * 9 + 4);
