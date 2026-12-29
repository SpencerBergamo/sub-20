import type { Move, MoveFamily } from '../cube/moves';

/** What turns, then where it goes for a plain turn and for its inverse, as the user sees it. */
const CUES: Record<MoveFamily, [part: string, plain: string, inverse: string]> = {
  U: ['top', 'to the left', 'to the right'],
  D: ['bottom', 'to the right', 'to the left'],
  R: ['right side', 'up', 'down'],
  L: ['left side', 'down', 'up'],
  F: ['front', 'clockwise', 'anticlockwise'],
  // Named as seen from the front, so the opposite of its notation.
  B: ['back', 'anticlockwise, seen from the front', 'clockwise, seen from the front'],
  u: ['top two layers', 'to the left', 'to the right'],
  d: ['bottom two layers', 'to the right', 'to the left'],
  r: ['right two layers', 'up', 'down'],
  l: ['left two layers', 'down', 'up'],
  f: ['front two layers', 'clockwise', 'anticlockwise'],
  b: ['back two layers', 'anticlockwise, seen from the front', 'clockwise, seen from the front'],
  M: ['middle column', 'down', 'up'],
  E: ['middle row', 'to the right', 'to the left'],
  S: ['middle slice', 'clockwise', 'anticlockwise'],
  x: ['whole cube', 'up, away from you', 'down, towards you'],
  y: ['whole cube', 'to the left', 'to the right'],
  z: ['whole cube', 'clockwise', 'anticlockwise'],
};

/** A Move in plain English, such as "right side up" for R. */
export function moveCue(move: Move): string {
  const [part, plain, inverse] = CUES[move[0] as MoveFamily];
  if (move.endsWith('2')) return `${part}, half turn`;
  return `${part} ${move.endsWith("'") ? inverse : plain}`;
}
