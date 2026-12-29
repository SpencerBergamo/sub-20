import { SCHEME, type ColourName } from './colours';
import { compose, SOLVED, type Cube } from './cube';
import { applyMoves, type Move } from './moves';
import { FACES } from './stickers';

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

/** The colours of the centres on top and in front, as the cube is held now. */
export function describeHold(cube: Cube): { top: ColourName; front: ColourName } {
  const colourOf = (position: 'U' | 'F') => SCHEME[FACES[cube.centres[FACES.indexOf(position)]]];
  return { top: colourOf('U'), front: colourOf('F') };
}

/**
 * The Hold for a starting colour, as a solved cube: that colour on the bottom and green in
 * front, or white in front when green is on the top or bottom. `compose(cube, hold)` puts
 * a cube in it.
 */
export function holdFor(startingColour: ColourName): Cube {
  const front = startingColour === 'green' || startingColour === 'blue' ? 'white' : 'green';
  const [frontAt, bottomAt] = [FACES.indexOf('F'), FACES.indexOf('D')];
  return HOLDS.find(
    ({ centres }) =>
      SCHEME[FACES[centres[bottomAt]]] === startingColour &&
      SCHEME[FACES[centres[frontAt]]] === front,
  )!;
}
