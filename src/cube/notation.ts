import { Alg } from 'cubing/alg';

import { MOVE_FAMILIES, type Move, type MoveFamily } from './moves';

function toMoves(alg: Alg): Move[] {
  return [...alg.experimentalLeafMoves()].flatMap((parsed): Move[] => {
    // Rw is another spelling of r.
    const name = parsed.family.replace(/^([URFDLB])w$/, (_, face: string) => face.toLowerCase());
    const family = MOVE_FAMILIES.find((known): known is MoveFamily => known === name);
    if (!family || parsed.outerLayer || parsed.innerLayer) {
      throw new Error(`Not a 3×3 Move: ${parsed}`);
    }
    const quarters = ((parsed.amount % 4) + 4) % 4;
    if (quarters === 0) return [];
    return [quarters === 1 ? family : quarters === 2 ? `${family}2` : `${family}'`];
  });
}

/** Reads standard notation, expanding brackets such as (R U R' U')2. Throws if it isn't 3×3 notation. */
export function parseMoves(notation: string): Move[] {
  return toMoves(Alg.fromString(notation));
}

/** The Moves that undo the given Moves. */
export function invertMoves(moves: readonly Move[]): Move[] {
  return toMoves(Alg.fromString(moves.join(' ')).invert());
}
