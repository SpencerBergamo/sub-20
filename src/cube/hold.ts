import { compose, SOLVED, type Cube } from './cube';
import { applyMoves, type Move } from './moves';

const SPINS: Move[][] = [[], ['y'], ['y2'], ["y'"]];
const TILTS: Move[][] = [[], ['x'], ['x2'], ["x'"], ['z'], ["z'"]];

/** A solved cube held in each of the 24 possible ways. */
const HOLDS: readonly Cube[] = TILTS.flatMap((tilt) =>
  SPINS.map((spin) => applyMoves(SOLVED, [...tilt, ...spin])),
);

/**
 * Renames the pieces by where the centres are now, so that a solver can treat the
 * bottom centre as D, the front centre as F and so on, whatever the Hold. The same
 * Moves solve both cubes.
 */
export function nameByCentres(cube: Cube): Cube {
  const renaming = HOLDS.find((hold) => cube.centres.every((from, i) => hold.centres[from] === i));
  return compose(renaming!, cube);
}
