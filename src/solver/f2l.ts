import type { Cube } from '../cube/cube';
import { nameByCentres } from '../cube/hold';
import { applyMoves, type Move } from '../cube/moves';
import { parseMoves } from '../cube/notation';
import { CORNERS, EDGES, FACES, type Face } from '../cube/stickers';
import { F2L_CASES, type F2LCase } from './f2l-cases';
import { cornerPaths, edgePaths, PLACEMENTS } from './placements';

/** Solves one Pair: the setup brings up a recognisable Case, then its Algorithm solves it. */
export type F2LStep = {
  /** The two side colours of the Pair, named by the faces they had when the solve began. */
  pair: readonly [Face, Face];
  /** Any whole-cube rotation, Moves that free a trapped piece, and turn of the top layer. */
  setup: Move[];
  case: F2LCase;
  algorithm: Move[];
};

/** Each Slot by the number its corner and its edge have as positions. */
const SLOTS = [
  { corner: 4, edge: 8 }, // front-right
  { corner: 5, edge: 9 }, // front-left
  { corner: 6, edge: 10 }, // back-left
  { corner: 7, edge: 11 }, // back-right
];
const [FRONT_RIGHT] = SLOTS;
const CROSS_EDGES = [4, 5, 6, 7];

type Setup = { moves: Move[]; corner: Uint8Array; edge: Uint8Array };

function setup(moves: Move[]): Setup {
  return { moves, corner: cornerPaths(moves), edge: edgePaths(moves) };
}

const TOP_TURNS: Move[][] = [[], ['U'], ["U'"], ['U2']];
const ALIGNMENTS = TOP_TURNS.map(setup);

/** The turns that lift each Slot into the top layer and lower it again, in SLOTS order. */
const LIFTS: [Move, Move][] = [
  ['R', "R'"],
  ["L'", 'L'],
  ['L', "L'"],
  ["R'", 'R'],
];

/** Ways to take whatever is in a Slot out to the top layer, disturbing no other Slot. */
const RELEASES = LIFTS.map(([lift, lower]) =>
  TOP_TURNS.flatMap((before) =>
    TOP_TURNS.slice(1).map((turn) => setup([...before, lift, ...turn, lower])),
  ),
);

type KnownCase = { case: F2LCase; algorithm: Move[] };

let knownCases: Map<number, KnownCase> | undefined;

/** Every Case, keyed by the placements of its corner and edge. */
function casesByPlacement(): Map<number, KnownCase> {
  return (knownCases ??= new Map(
    F2L_CASES.map((f2l) => {
      const { corner, bottomColourOn, edge, frontColourOn } = f2l.pattern;
      const cornerAt = CORNERS.findIndex((faces) => faces.join('') === corner);
      const edgeAt = EDGES.findIndex((faces) => faces.join('') === edge);
      const key = caseKey(
        cornerAt * 3 + CORNERS[cornerAt].indexOf(bottomColourOn),
        edgeAt * 2 + EDGES[edgeAt].indexOf(frontColourOn),
      );
      return [key, { case: f2l, algorithm: parseMoves(f2l.algorithm) }];
    }),
  ));
}

function caseKey(corner: number, edge: number): number {
  return corner * PLACEMENTS + edge;
}

function isPairSolved(cube: Cube, { corner, edge }: (typeof SLOTS)[number]): boolean {
  return (
    cube.corners[corner] === corner &&
    cube.cornerTwists[corner] === 0 &&
    cube.edges[edge] === edge &&
    cube.edgeFlips[edge] === 0
  );
}

/** Sequences of releases that free the front-right Pair's pieces from other Slots. */
function* releasesFor(cornerAt: number, edgeAt: number): Generator<Setup[]> {
  const cornerSlot = SLOTS.findIndex(({ corner }) => corner === cornerAt);
  const edgeSlot = SLOTS.findIndex(({ edge }) => edge === edgeAt);
  const trapped = [...new Set([cornerSlot, edgeSlot])].filter((slot) => slot > 0);
  if (trapped.length === 0) yield [];
  if (trapped.length === 1) for (const only of RELEASES[trapped[0]]) yield [only];
  if (trapped.length === 2) {
    for (const [first, second] of [trapped, [trapped[1], trapped[0]]]) {
      for (const a of RELEASES[first]) for (const b of RELEASES[second]) yield [a, b];
    }
  }
}

/** The fewest Moves that solve the front-right Pair as a setup and a Case. */
function solveFrontRight(cube: Cube): Omit<F2LStep, 'pair'> {
  const cornerAt = cube.corners.indexOf(FRONT_RIGHT.corner);
  const edgeAt = cube.edges.indexOf(FRONT_RIGHT.edge);
  const cornerStart = cornerAt * 3 + cube.cornerTwists[cornerAt];
  const edgeStart = edgeAt * 2 + cube.edgeFlips[edgeAt];

  let best: { setups: Setup[]; known: KnownCase } | undefined;
  let fewest = Infinity;
  for (const releases of releasesFor(cornerAt, edgeAt)) {
    const corner = releases.reduce((at, { corner: path }) => path[at], cornerStart);
    const edge = releases.reduce((at, { edge: path }) => path[at], edgeStart);
    for (const alignment of ALIGNMENTS) {
      const known = casesByPlacement().get(caseKey(alignment.corner[corner], alignment.edge[edge]));
      if (!known) continue;
      const setups = [...releases, alignment];
      const count =
        setups.reduce((sum, { moves }) => sum + moves.length, 0) + known.algorithm.length;
      if (count < fewest) {
        fewest = count;
        best = { setups, known };
      }
    }
  }
  // The Cases and releases between them cover every arrangement of the Pair.
  const { setups, known } = best!;
  return { setup: setups.flatMap(({ moves }) => moves), ...known };
}

export function countMoves(steps: readonly F2LStep[]): number {
  return steps.reduce((sum, step) => sum + step.setup.length + step.algorithm.length, 0);
}

const ROTATIONS: Move[][] = [[], ['y'], ["y'"], ['y2']];

/**
 * Solves the four Pairs, in the order that takes the fewest Moves in total. Rotations
 * count as Moves. Pairs that are already solved get no Step. The Cross must be solved,
 * on the bottom as the cube is held.
 */
export function solveF2L(cube: Cube): F2LStep[] {
  const start = nameByCentres(cube);
  if (CROSS_EDGES.some((edge) => start.edges[edge] !== edge || start.edgeFlips[edge] !== 0)) {
    throw new Error('The Cross must be solved before F2L');
  }

  let best: F2LStep[] = [];
  let fewest = Infinity;
  const explore = (current: Cube, done: F2LStep[], count: number) => {
    if (count >= fewest) return;
    const named = nameByCentres(current);
    if (SLOTS.every((slot) => isPairSolved(named, slot))) {
      best = done;
      fewest = count;
      return;
    }
    for (const rotation of ROTATIONS) {
      const held = applyMoves(current, rotation);
      const heldNamed = nameByCentres(held);
      if (isPairSolved(heldNamed, FRONT_RIGHT)) continue;
      const solved = solveFrontRight(heldNamed);
      const centre = (face: Face) => FACES[held.centres[FACES.indexOf(face)]];
      const step: F2LStep = {
        ...solved,
        pair: [centre('F'), centre('R')],
        setup: [...rotation, ...solved.setup],
      };
      explore(
        applyMoves(held, [...solved.setup, ...solved.algorithm]),
        [...done, step],
        count + countMoves([step]),
      );
    }
  };
  explore(cube, [], 0);
  return best;
}
