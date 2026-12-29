import type { Cube } from '../cube/cube';
import { nameByCentres } from '../cube/hold';
import { applyMoves, type Move } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { CORNERS, EDGES, type Face } from '../cube/stickers';
import { OLL_CASES, type OLLCase } from './oll-cases';
import { PLL_CASES, type PLLCase } from './pll-cases';

/** The first look of Two-look OLL, recognised from the top-layer edges alone. */
export type OLLEdgeCase = {
  name: 'Dot' | 'L-shape' | 'Line';
  /** The face each top-colour sticker is on, in the order UR, UF, UL, UB. */
  edges: readonly [Face, Face, Face, Face];
  algorithm: string;
};

export const OLL_EDGE_CASES: readonly OLLEdgeCase[] = [
  { name: 'Dot', edges: ['R', 'F', 'L', 'B'], algorithm: "F R U R' U' F' f R U R' U' f'" },
  { name: 'L-shape', edges: ['R', 'F', 'U', 'U'], algorithm: "F U R U' R' F'" },
  { name: 'Line', edges: ['U', 'F', 'U', 'B'], algorithm: "F R U R' U' F'" },
];

type LastLayerStep<Look, Case> = {
  /**
   * What the Case is recognised from. `all` is a full OLL or PLL. In a Two-look, the
   * other pieces may not match the Case's pattern, so point only at these ones.
   */
  look: Look;
  /** The turn of the top layer, if any, that lines the Case up. */
  setup: Move[];
  case: Case;
  algorithm: Move[];
};

export type OLLStep =
  | LastLayerStep<'all' | 'corners', OLLCase>
  | LastLayerStep<'edges', OLLEdgeCase>;
export type PLLStep = LastLayerStep<'all' | 'corners' | 'edges', PLLCase>;

/** `finish` is the last turn of the top layer, if one is needed to line it up. */
export type PLLSolution = { steps: PLLStep[]; finish: Move[] };

const TOP = [0, 1, 2, 3];
const TOP_TURNS: Move[][] = [[], ['U'], ["U'"], ['U2']];

const twistKey = (cube: Cube) => TOP.map((i) => cube.cornerTwists[i]).join('');
const flipKey = (cube: Cube) => TOP.map((i) => cube.edgeFlips[i]).join('');
/** Pieces counted round from the one at URF, so a finished layer matches in any alignment. */
const cornerKey = (cube: Cube) =>
  TOP.map((i) => (cube.corners[i] - cube.corners[0] + 4) % 4).join('');
const pieceKey = (cube: Cube) =>
  cornerKey(cube) + TOP.map((i) => (cube.edges[i] - cube.corners[0] + 4) % 4).join('');

/** A way to recognise some Cases: `key` is the same for a cube and for its Case's pattern. */
type Lookup<Case> = {
  key: (cube: Cube) => string;
  cases: Map<string, { case: Case; algorithm: Move[] }>;
};

function lookup<Case extends { algorithm: string }>(
  key: (cube: Cube) => string,
  cases: readonly Case[],
  caseKey: (item: Case) => string,
): Lookup<Case> {
  return {
    key,
    cases: new Map(
      cases.map((item) => [caseKey(item), { case: item, algorithm: parseMoves(item.algorithm) }]),
    ),
  };
}

const twistsOf = ({ pattern }: OLLCase) =>
  pattern.corners.map((face, i) => CORNERS[i].indexOf(face)).join('');
const flipsOf = (edges: readonly Face[]) => edges.map((face, i) => EDGES[i].indexOf(face)).join('');
const cornersOf = ({ pattern: { corners } }: PLLCase) =>
  corners.map((piece) => (piece - corners[0] + 4) % 4).join('');
const piecesOf = (pll: PLLCase) =>
  cornersOf(pll) +
  pll.pattern.edges.map((piece) => (piece - pll.pattern.corners[0] + 4) % 4).join('');

const isPLL =
  (...names: string[]) =>
  ({ name }: PLLCase) =>
    names.includes(name);

function buildLookups() {
  return {
    fullOLL: lookup(
      (cube) => twistKey(cube) + flipKey(cube),
      OLL_CASES,
      (oll) => twistsOf(oll) + flipsOf(oll.pattern.edges),
    ),
    ollEdges: lookup(flipKey, OLL_EDGE_CASES, ({ edges }) => flipsOf(edges)),
    ollCorners: lookup(
      twistKey,
      OLL_CASES.filter(({ pattern }) => pattern.edges.every((face) => face === 'U')),
      twistsOf,
    ),
    fullPLL: lookup(pieceKey, PLL_CASES, piecesOf),
    // T swaps two neighbouring corners and Y two opposite ones, whatever the edges do.
    pllCorners: lookup(cornerKey, PLL_CASES.filter(isPLL('T', 'Y')), cornersOf),
    pllEdges: lookup(pieceKey, PLL_CASES.filter(isPLL('Ua', 'Ub', 'H', 'Z')), piecesOf),
  };
}

let builtLookups: ReturnType<typeof buildLookups> | undefined;
const lookups = () => (builtLookups ??= buildLookups());

/** The turn that lines up a top layer whose pieces are otherwise solved. */
function finishingTurn(cube: Cube): Move[] | undefined {
  return TOP_TURNS.find((turn) => {
    const { corners, edges } = applyMoves(cube, turn);
    return TOP.every((i) => corners[i] === i && edges[i] === i);
  });
}

/** Lines the Case up. If several turns would do, takes the one with the shortest finish. */
function recognise<Case>(cube: Cube, { key, cases }: Lookup<Case>) {
  let best: { setup: Move[]; case: Case; algorithm: Move[]; after: Cube } | undefined;
  let fewest = Infinity;
  for (const setup of TOP_TURNS) {
    const aligned = applyMoves(cube, setup);
    const found = cases.get(key(aligned));
    if (!found) continue;
    const after = applyMoves(aligned, found.algorithm);
    const count = setup.length + (finishingTurn(after)?.length ?? 0);
    if (count < fewest) {
      fewest = count;
      best = { setup, ...found, after };
    }
  }
  if (!best) throw new Error('No Case matches this top layer');
  return best;
}

const isUniform = (key: string) => /^0*$/.test(key);

function requireF2L(cube: Cube) {
  const solved =
    cube.corners.every((piece, i) => i < 4 || (piece === i && cube.cornerTwists[i] === 0)) &&
    cube.edges.every((piece, i) => i < 4 || (piece === i && cube.edgeFlips[i] === 0));
  if (!solved) throw new Error('F2L must be solved before the last layer');
}

/** Turns the whole top face to the top colour. No Steps if it already is. */
export function solveOLL(cube: Cube, twoLook = false): OLLStep[] {
  let current = nameByCentres(cube);
  requireF2L(current);
  const steps: OLLStep[] = [];

  if (twoLook && !isUniform(flipKey(current))) {
    const { after, ...step } = recognise(current, lookups().ollEdges);
    steps.push({ look: 'edges', ...step });
    current = after;
  }
  if (!isUniform(twistKey(current) + flipKey(current))) {
    const { ollCorners, fullOLL } = lookups();
    const { after: _, ...step } = recognise(current, twoLook ? ollCorners : fullOLL);
    steps.push({ look: twoLook ? 'corners' : 'all', ...step });
  }
  return steps;
}

/** Moves the top-layer pieces home, finishing the cube. OLL must be solved. */
export function solvePLL(cube: Cube, twoLook = false): PLLSolution {
  let current = nameByCentres(cube);
  requireF2L(current);
  if (!isUniform(twistKey(current) + flipKey(current))) {
    throw new Error('OLL must be solved before PLL');
  }
  const steps: PLLStep[] = [];

  if (twoLook && cornerKey(current) !== '0123') {
    const { after, ...step } = recognise(current, lookups().pllCorners);
    steps.push({ look: 'corners', ...step });
    current = after;
  }
  if (!finishingTurn(current)) {
    const { pllEdges, fullPLL } = lookups();
    const { after, ...step } = recognise(current, twoLook ? pllEdges : fullPLL);
    steps.push({ look: twoLook ? 'edges' : 'all', ...step });
    current = after;
  }
  return { steps, finish: finishingTurn(current)! };
}
