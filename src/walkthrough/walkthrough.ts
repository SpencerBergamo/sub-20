import { SCHEME } from '../cube/colours';
import type { Cube } from '../cube/cube';
import type { Move } from '../cube/moves';
import { CORNER_STICKERS, CORNERS, EDGE_STICKERS, EDGES, type Face } from '../cube/stickers';
import { toStickers } from '../cube/cube';
import { solveCFOP } from '../solver/cfop';

export const CFOP_PHASES = ['Cross', 'F2L', 'OLL', 'PLL'] as const;
export type PhaseName = (typeof CFOP_PHASES)[number];

/** What to point at while the user recognises a Case. */
type KeyPieces =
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

export type Walkthrough = { cube: Cube; moves: Move[]; steps: WalkthroughStep[] };

/** Solves the cube with CFOP and describes each Step. The cube must be in the usual Hold. */
export function buildWalkthrough(cube: Cube, options?: { twoLook?: boolean }): Walkthrough {
  const { cross, f2l, oll, pll } = solveCFOP(cube, options);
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

  const base = SCHEME.D;
  const top = SCHEME.U;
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
      { name: `F2L ${f2lCase.number}`, keyPieces: { kind: 'pair', pair }, algorithm },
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
        name: step.look === 'edges' ? step.case.name : `OLL ${step.case.number}`,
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
      { name: `${pllCase.name}-Perm`, keyPieces: { kind: 'top-sides', look }, algorithm },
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

const TOP_CENTRE = 4;

/** The stickers to highlight on this cube so that a Case can be recognised. */
export function keyStickers(cube: Cube, keyPieces: KeyPieces): number[] {
  if (keyPieces.kind === 'pair') {
    const { pair } = keyPieces;
    const corner = CORNERS.findIndex((faces) =>
      ['D', ...pair].every((f) => faces.includes(f as Face)),
    );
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
  const colours = toStickers(cube);
  return [TOP_CENTRE, ...topLayer.filter((sticker) => colours[sticker] === 'U')];
}

function capitalise(text: string): string {
  return text[0].toUpperCase() + text.slice(1);
}
