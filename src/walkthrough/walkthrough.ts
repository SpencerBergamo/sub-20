import { SCHEME, type ColourName } from '../cube/colours';
import { compose, toStickers, type Cube } from '../cube/cube';
import { describeHold, holdFor } from '../cube/hold';
import type { Move } from '../cube/moves';
import {
  CENTRE_STICKERS,
  CORNER_STICKERS,
  CORNERS,
  EDGE_STICKERS,
  EDGES,
  type Face,
} from '../cube/stickers';
import { f2lName, ollName, pllName } from '../solver/case-names';
import { solveCFOP } from '../solver/cfop';

export const CFOP_PHASES = ['Cross', 'F2L', 'OLL', 'PLL'] as const;
export type PhaseName = (typeof CFOP_PHASES)[number];

/** What to point at while the user recognises a Case. */
export type KeyPieces =
  | { kind: 'pair'; pair: readonly [Face, Face] }
  | { kind: 'top-colour'; look: 'all' | 'edges' | 'corners' }
  | { kind: 'top-sides'; look: 'all' | 'edges' | 'corners' };

export type WalkthroughStep = {
  phase: PhaseName;
  title: string;
  lookFor: string;
  goal: string;
  /** The Moves of the whole Walkthrough that belong to this Step: from `start` up to `end`. */
  start: number;
  end: number;
  /** The Case to recognise. Its Algorithm begins at `algorithmStart`, after any setup. */
  case?: { name: string; algorithmStart: number; keyPieces: KeyPieces };
};

/** `cube` is in the Hold the Walkthrough begins with. */
export type Walkthrough = { cube: Cube; moves: Move[]; steps: WalkthroughStep[] };

type WalkthroughOptions = { twoLook?: boolean; startingColour?: ColourName };

/** Solves a cube as read from the Net with CFOP, and describes each Step. */
export function buildWalkthrough(
  scanned: Cube,
  { twoLook, startingColour = 'white' }: WalkthroughOptions = {},
): Walkthrough {
  const cube = compose(scanned, holdFor(startingColour));
  const { cross, f2l, oll, pll } = solveCFOP(cube, { twoLook });
  const moves: Move[] = [];
  const steps: WalkthroughStep[] = [];

  type Description = Pick<WalkthroughStep, 'phase' | 'title' | 'lookFor' | 'goal'>;
  const add = (
    description: Description,
    setup: Move[],
    recognised?: { name: string; keyPieces: KeyPieces; algorithm: Move[] },
  ) => {
    const start = moves.length;
    moves.push(...setup);
    const algorithmStart = moves.length;
    if (recognised) moves.push(...recognised.algorithm);
    steps.push({
      ...description,
      start,
      end: moves.length,
      ...(recognised && {
        case: { name: recognised.name, algorithmStart, keyPieces: recognised.keyPieces },
      }),
    });
  };

  const base = startingColour;
  const { top } = describeHold(cube);
  if (cross.length > 0) {
    add(
      {
        phase: 'Cross',
        title: `${capitalise(base)} Cross`,
        lookFor: `The four edges with ${base} on them`,
        goal: `A ${base} Cross on the bottom, with each edge matching the centre beside it`,
      },
      cross,
    );
  }
  for (const { pair, setup, algorithm, case: f2lCase } of f2l) {
    const [first, second] = pair.map((face) => SCHEME[face]);
    add(
      {
        phase: 'F2L',
        title: `${capitalise(first)} and ${second} Pair`,
        lookFor: `The ${base}, ${first} and ${second} corner, and the ${first} and ${second} edge`,
        goal: 'Both pieces in the front-right Slot, matching the centres',
      },
      setup,
      { name: f2lName(f2lCase), keyPieces: { kind: 'pair', pair }, algorithm },
    );
  }
  for (const step of oll) {
    const { look, setup, algorithm } = step;
    add(
      {
        phase: 'OLL',
        title: look === 'edges' ? `${capitalise(top)} Cross` : `${capitalise(top)} top`,
        lookFor: `The pattern the ${top} stickers make`,
        goal: look === 'edges' ? `A ${top} Cross on top` : `The whole top ${top}`,
      },
      setup,
      {
        name: step.look === 'edges' ? step.case.name : ollName(step.case),
        keyPieces: { kind: 'top-colour', look },
        algorithm,
      },
    );
  }
  for (const { look, setup, algorithm, case: pllCase } of pll.steps) {
    add(
      {
        phase: 'PLL',
        title: look === 'corners' ? 'Top corners' : look === 'edges' ? 'Top edges' : 'Top layer',
        lookFor: 'Matching colours around the sides of the top layer',
        goal: look === 'corners' ? 'The top corners in place' : 'Every top piece in place',
      },
      setup,
      { name: pllName(pllCase), keyPieces: { kind: 'top-sides', look }, algorithm },
    );
  }
  if (pll.finish.length > 0) {
    add(
      {
        phase: 'PLL',
        title: 'Last turn',
        lookFor: 'A top layer that is solved but not lined up',
        goal: 'A solved cube',
      },
      pll.finish,
    );
  }
  return { cube, moves, steps };
}

/** The Step a Move belongs to. After the last Move, still the last Step. */
export function stepAt(steps: readonly WalkthroughStep[], index: number): number {
  const found = steps.findIndex(({ end }) => index < end);
  return found === -1 ? steps.length - 1 : found;
}

const [TOP_CENTRE, , , BOTTOM_CENTRE] = CENTRE_STICKERS;

/** The stickers to highlight on this cube so that a Case can be recognised. */
export function keyStickers(cube: Cube, keyPieces: KeyPieces): number[] {
  const colours = toStickers(cube);
  if (keyPieces.kind === 'pair') {
    const { pair } = keyPieces;
    const cornerFaces = [colours[BOTTOM_CENTRE], ...pair];
    const corner = CORNERS.findIndex((faces) => cornerFaces.every((face) => faces.includes(face)));
    const edge = EDGES.findIndex((faces) => pair.every((face) => faces.includes(face)));
    return [
      ...CORNER_STICKERS[cube.corners.indexOf(corner)],
      ...EDGE_STICKERS[cube.edges.indexOf(edge)],
    ];
  }
  const { kind, look } = keyPieces;
  const topLayer = [
    ...(look === 'edges' ? [] : CORNER_STICKERS.slice(0, 4)),
    ...(look === 'corners' ? [] : EDGE_STICKERS.slice(0, 4)),
  ].flat();
  if (kind === 'top-sides') return topLayer.filter((sticker) => sticker >= 9);
  return [TOP_CENTRE, ...topLayer.filter((sticker) => colours[sticker] === colours[TOP_CENTRE])];
}

function capitalise(text: string): string {
  return text[0].toUpperCase() + text.slice(1);
}
