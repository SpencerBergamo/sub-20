import { SCHEME, type ColourName } from '../cube/colours';
import type { Cube } from '../cube/cube';
import { checkSolvable, type SolvableProblem } from '../cube/solvable';
import { CENTRE_STICKERS, FACES, STICKER_COUNT } from '../cube/stickers';

/** The 54 colours on the Net. `null` is a sticker not entered yet. */
export type Net = readonly (ColourName | null)[];

/** A Net with only the centres filled in, for entering a cube by hand. */
export const EMPTY_NET: Net = Array.from({ length: STICKER_COUNT }, (_, i) =>
  CENTRE_STICKERS.includes(i) ? SCHEME[FACES[Math.floor(i / 9)]] : null,
);

export type NetCheck =
  { cube: Cube } | { cube: null; message: string; suspects: readonly number[] };

/** Reads the cube from the Net, or says in plain words what is wrong. */
export function checkNet(net: Net): NetCheck {
  const missing = net.filter((colour) => colour === null).length;
  if (missing > 0) {
    const message = `${missing} ${missing === 1 ? 'sticker' : 'stickers'} left to fill in.`;
    return { cube: null, message, suspects: [] };
  }
  const result = checkSolvable(net as readonly ColourName[]);
  if (result.solvable) return { cube: result.cube };
  const { problem } = result;
  return {
    cube: null,
    message: explain(problem),
    // Highlighting every sticker of an overused colour would hide more than it shows.
    suspects: 'suspects' in problem && problem.kind !== 'colour-count' ? problem.suspects : [],
  };
}

function explain(problem: SolvableProblem): string {
  switch (problem.kind) {
    case 'repeated-centre':
      return 'Two centres have the same colour. Scan the cube again.';
    case 'colour-count': {
      const wrong = Object.entries(problem.counts)
        .filter(([, count]) => count !== 9)
        .map(([colour, count]) => `${count} ${colour}`);
      return `Each colour needs nine stickers. This has ${wrong.join(' and ')}.`;
    }
    case 'impossible-piece':
      return 'The outlined pieces do not exist on a real cube. Check their colours.';
    case 'duplicate-piece':
      return 'The outlined pieces appear twice. Check their colours.';
    case 'twisted-corner':
      return 'One corner has its colours the wrong way round. If the colours here match your cube, a corner is twisted: turn it in place until it fits.';
    case 'flipped-edge':
      return 'One edge has its two colours swapped. If the colours here match your cube, an edge is flipped: take it out and put it back the other way round.';
    case 'swapped-pieces':
      return 'Two pieces are swapped. If the colours here match your cube, it was put together wrongly: take out two edges and swap them.';
  }
}
