import { COLOURS, SCHEME, type ColourName } from '../cube/colours';
import { checkSolvable } from '../cube/solvable';
import { CORNER_STICKERS, CORNERS, EDGE_STICKERS, EDGES, FACES, type Face } from '../cube/stickers';
import { colourDistance, groupMiddles, matchToCentres, type RGB } from './colour';

/** Scales a colour to full brightness, so that a dim blue is compared as a blue. */
function brighten(rgb: RGB): RGB {
  const scale = 255 / Math.max(1, ...rgb);
  return [rgb[0] * scale, rgb[1] * scale, rgb[2] * scale];
}

const COLOUR_NAMES = Object.keys(COLOURS) as ColourName[];
const REFERENCES = COLOUR_NAMES.map((name) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(COLOURS[name].slice(at, at + 2), 16));
  return brighten([r, g, b]);
});

/** Names up to six different centres, choosing the names that fit best together. */
export function nameCentres(centres: readonly RGB[]): ColourName[] {
  const costs = centres.map((centre) =>
    REFERENCES.map((reference) => colourDistance(brighten(centre), reference)),
  );
  let best: number[] = [];
  let lowest = Infinity;
  const choose = (chosen: number[], cost: number) => {
    if (cost >= lowest) return;
    if (chosen.length === centres.length) {
      best = chosen;
      lowest = cost;
      return;
    }
    costs[chosen.length].forEach((extra, name) => {
      if (!chosen.includes(name)) choose([...chosen, name], cost + extra);
    });
  };
  choose([], 0);
  return best.map((name) => COLOUR_NAMES[name]);
}

/** Every way to combine 0 to 3 quarter turns of six faces. */
const TURN_COMBINATIONS = 4 ** 6;
const QUARTER_TURN = [6, 3, 0, 7, 4, 1, 8, 5, 2];

/** Real pieces by the faces of their stickers, whichever way round they sit. */
const REAL_PIECES = new Map<number, number>();
const pieceKey = (a: number, b: number, c = 6) => (a * 7 + b) * 7 + c;
[...CORNERS, ...EDGES].forEach((faces, piece) => {
  const [a, b, c] = faces.map((face) => FACES.indexOf(face));
  if (c === undefined) [pieceKey(a, b), pieceKey(b, a)].forEach((k) => REAL_PIECES.set(k, piece));
  else
    [pieceKey(a, b, c), pieceKey(b, c, a), pieceKey(c, a, b)].forEach((k) =>
      REAL_PIECES.set(k, piece),
    );
});
const POSITIONS = [...CORNER_STICKERS, ...EDGE_STICKERS];

export type ScanResult = {
  /** All 54 stickers, with the cube in the Hold that SCHEME describes. */
  colours: ColourName[];
  /** True when more than one real cube fits, so the Net needs a closer look. */
  ambiguous: boolean;
};

/**
 * Names the 54 stickers from six captured faces, in any order and any way up.
 *
 * Each centre says which face it is, because standard cubes share one layout. What is
 * unknown is how far each face was turned when captured, so try every combination and
 * keep the one that makes a real cube. After a misread none does, so keep the one with
 * the fewest impossible or repeated pieces.
 */
export function readScan(captured: readonly (readonly RGB[])[]): ScanResult {
  const measured = captured.flat();
  const matches = matchToCentres(measured);
  const names = nameCentres(groupMiddles(measured, matches));
  const faceOf = names.map((name) => FACES.findIndex((face) => SCHEME[face] === name));

  /** turned[face][turns] holds the nine stickers of that face, as numbers in FACES. */
  const turned: number[][][] = [];
  faceOf.forEach((face, i) => {
    const turns = [matches.slice(i * 9, i * 9 + 9).map((match) => faceOf[match])];
    while (turns.length < 4) turns.push(QUARTER_TURN.map((from) => turns[turns.length - 1][from]));
    turned[face] = turns;
  });

  let fewest = Infinity;
  let candidates: number[] = [];
  for (let combination = 0; combination < TURN_COMBINATIONS; combination++) {
    const at = (sticker: number) => {
      const face = Math.floor(sticker / 9);
      return turned[face][(combination >> (face * 2)) & 3][sticker % 9];
    };
    let seen = 0;
    let bad = 0;
    for (let i = 0; i < POSITIONS.length && bad <= fewest; i++) {
      const [a, b, c] = POSITIONS[i];
      const piece = REAL_PIECES.get(pieceKey(at(a), at(b), c === undefined ? 6 : at(c)));
      if (piece === undefined || seen & (1 << piece)) bad++;
      else seen |= 1 << piece;
    }
    if (bad < fewest) {
      fewest = bad;
      candidates = [];
    }
    if (bad === fewest) candidates.push(combination);
  }

  // A face of one colour looks the same however it is turned, so compare whole cubes.
  const cubes = new Map<string, Face[]>();
  for (const combination of candidates) {
    const stickers = turned.flatMap((turns, face) =>
      turns[(combination >> (face * 2)) & 3].map((sticker) => FACES[sticker]),
    );
    cubes.set(stickers.join(''), stickers);
  }
  const all = [...cubes.values()];
  const solvable = all.filter((stickers) => checkSolvable(stickers).solvable);
  return {
    colours: (solvable[0] ?? all[0]).map((face) => SCHEME[face]),
    ambiguous: solvable.length > 1,
  };
}
