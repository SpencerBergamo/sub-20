import type { ColourName } from '../cube/colours';
import type { Cube } from '../cube/cube';
import { holdFor } from '../cube/hold';
import { applyMoves, type Move } from '../cube/moves';
import { invertMoves, parseMoves } from '../cube/notation';
import { CENTRE_STICKERS, FACES } from '../cube/stickers';
import { f2lName, ollName, pllName } from '../solver/case-names';
import { F2L_CASES } from '../solver/f2l-cases';
import { OLL_EDGE_CASES } from '../solver/last-layer';
import { OLL_CASES } from '../solver/oll-cases';
import { PLL_CASES } from '../solver/pll-cases';
import { keyStickers, type KeyPieces } from '../walkthrough/walkthrough';

export const CASE_SETS = ['F2L', 'OLL', 'PLL'] as const;
export type CaseSet = (typeof CASE_SETS)[number];

type Look = 'all' | 'edges';
type Entry = { name: string; set: CaseSet; look: Look; algorithm: string };

const ENTRIES: readonly Entry[] = [
  ...F2L_CASES.map((f2l): Entry => ({ ...f2l, name: f2lName(f2l), set: 'F2L', look: 'all' })),
  ...OLL_EDGE_CASES.map((oll): Entry => ({ ...oll, set: 'OLL', look: 'edges' })),
  ...OLL_CASES.map((oll): Entry => ({ ...oll, name: ollName(oll), set: 'OLL', look: 'all' })),
  ...PLL_CASES.map((pll): Entry => ({ ...pll, name: pllName(pll), set: 'PLL', look: 'all' })),
];

export type LibraryCase = {
  name: string;
  set: CaseSet;
  /** True for the Cases that only Two-look uses. */
  onlyTwoLook: boolean;
  /** Turns a solved cube, in the same Hold, into this Case. */
  setup: Move[];
  algorithm: Move[];
  /** The cube showing this Case, ready for the Algorithm. */
  cube: Cube;
  /** The stickers that the Case is recognised from. */
  highlighted: ReadonlySet<number>;
};

export const caseNames = (set: CaseSet): string[] =>
  ENTRIES.filter((entry) => entry.set === set).map(({ name }) => name);

/** Prepares one Case for showing, in the Hold for the starting colour. */
export function openCase(name: string, startingColour: ColourName): LibraryCase | undefined {
  const entry = ENTRIES.find((candidate) => candidate.name === name);
  if (!entry) return undefined;
  const algorithm = parseMoves(entry.algorithm);
  const setup = invertMoves(algorithm);
  const cube = applyMoves(holdFor(startingColour), setup);
  return {
    name,
    set: entry.set,
    onlyTwoLook: entry.look === 'edges',
    setup,
    algorithm,
    cube,
    highlighted: new Set(highlight(cube, entry)),
  };
}

function highlight(cube: Cube, { set, look }: Entry): number[] {
  const [, right, front] = cube.centres.map((face) => FACES[face]);
  const keyPieces: KeyPieces =
    set === 'F2L'
      ? { kind: 'pair', pair: [front, right] }
      : { kind: set === 'OLL' ? 'top-colour' : 'top-sides', look };
  const stickers = keyStickers(cube, keyPieces);
  // The centres show which side each colour of the Pair belongs to.
  return set === 'F2L' ? [...stickers, CENTRE_STICKERS[1], CENTRE_STICKERS[2]] : stickers;
}
