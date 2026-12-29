import { readPieces, type Cube, type PieceReading } from './cube';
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

/** `suspects` holds the sticker numbers to highlight on the Net. */
export type SolvableProblem =
  | { kind: 'repeated-centre'; suspects: number[] }
  | { kind: 'colour-count'; counts: Record<string, number>; suspects: number[] }
  | { kind: 'impossible-piece'; suspects: number[] }
  | { kind: 'duplicate-piece'; suspects: number[] }
  // These reveal the type of fault but not which piece has it.
  | { kind: 'twisted-corner' }
  | { kind: 'flipped-edge' }
  | { kind: 'swapped-pieces' };

export type SolvableResult =
  | { solvable: true; cube: Cube }
  | { solvable: false; problem: SolvableProblem };

/**
 * Decides whether 54 scanned stickers form a Solvable cube, and reads the cube state
 * if they do. Colours can be any six distinct names: each belongs to the face whose
 * centre has it. Returns the first problem found, in the order set out in CONTEXT.md.
 */
export function checkSolvable(stickers: readonly string[]): SolvableResult {
  if (stickers.length !== STICKER_COUNT) {
    throw new RangeError(`Expected ${STICKER_COUNT} stickers, got ${stickers.length}`);
  }
  const fail = (problem: SolvableProblem): SolvableResult => ({ solvable: false, problem });

  const centres = CENTRE_STICKERS.map((sticker) => stickers[sticker]);
  const repeatedCentres = CENTRE_STICKERS.filter(
    (_, i) => centres.indexOf(centres[i]) !== centres.lastIndexOf(centres[i]),
  );
  if (repeatedCentres.length > 0) {
    return fail({ kind: 'repeated-centre', suspects: repeatedCentres });
  }

  const counts = new Map<string, number>(centres.map((colour) => [colour, 0]));
  for (const colour of stickers) counts.set(colour, (counts.get(colour) ?? 0) + 1);
  if (counts.size !== 6 || [...counts.values()].some((count) => count !== 9)) {
    const overused = (colour: string) => counts.get(colour)! > (centres.includes(colour) ? 9 : 0);
    return fail({
      kind: 'colour-count',
      counts: Object.fromEntries(counts),
      suspects: stickers.flatMap((colour, i) =>
        overused(colour) && !CENTRE_STICKERS.includes(i) ? [i] : [],
      ),
    });
  }

  const faceOf = new Map<string, Face>(centres.map((colour, i) => [colour, FACES[i]]));
  const faces = stickers.map((colour) => faceOf.get(colour)!);
  const corners = readPieces(faces, CORNER_STICKERS, CORNERS);
  const edges = readPieces(faces, EDGE_STICKERS, EDGES);

  const impossible = [
    ...CORNER_STICKERS.filter((_, i) => corners[i] === null),
    ...EDGE_STICKERS.filter((_, i) => edges[i] === null),
  ].flat();
  if (!allRead(corners) || !allRead(edges)) {
    return fail({ kind: 'impossible-piece', suspects: impossible });
  }

  const duplicates = [
    ...CORNER_STICKERS.filter((_, i) => isRepeated(corners, i)),
    ...EDGE_STICKERS.filter((_, i) => isRepeated(edges, i)),
  ].flat();
  if (duplicates.length > 0) return fail({ kind: 'duplicate-piece', suspects: duplicates });

  const cube: Cube = {
    corners: corners.map(({ piece }) => piece),
    cornerTwists: corners.map(({ turn }) => turn),
    edges: edges.map(({ piece }) => piece),
    edgeFlips: edges.map(({ turn }) => turn),
    centres: FACES.map((_, i) => i),
  };
  if (sum(cube.cornerTwists) % 3 !== 0) return fail({ kind: 'twisted-corner' });
  if (sum(cube.edgeFlips) % 2 !== 0) return fail({ kind: 'flipped-edge' });
  if (isOdd(cube.corners) !== isOdd(cube.edges)) return fail({ kind: 'swapped-pieces' });

  return { solvable: true, cube };
}

function allRead(readings: (PieceReading | null)[]): readings is PieceReading[] {
  return readings.every((reading) => reading !== null);
}

function isRepeated(readings: PieceReading[], i: number): boolean {
  return readings.some((other, j) => j !== i && other.piece === readings[i].piece);
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** Whether a permutation takes an odd number of two-piece swaps to undo. */
function isOdd(permutation: readonly number[]): boolean {
  let odd = false;
  permutation.forEach((a, i) => {
    for (const b of permutation.slice(i + 1)) if (a > b) odd = !odd;
  });
  return odd;
}
