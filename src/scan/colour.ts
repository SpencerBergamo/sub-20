import { CENTRE_STICKERS } from '../cube/stickers';

/** Red, green and blue, each 0 to 255. */
export type RGB = readonly [red: number, green: number, blue: number];
type Lab = readonly [lightness: number, a: number, b: number];

/** CIELAB, in which distances roughly match how different two colours look. */
export function toLab(rgb: RGB): Lab {
  const [r, g, b] = rgb.map((value) => {
    const v = value / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const curve = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (t * 24389) / 27 / 116 + 16 / 116);
  const x = curve((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = curve(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
  const z = curve((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** Lightness counts for less, because it changes with shadow as well as with the sticker. */
const LIGHTNESS_WEIGHT = 0.5;

export function colourDistance(first: RGB, second: RGB): number {
  const a = toLab(first);
  const b = toLab(second);
  return Math.hypot((a[0] - b[0]) * LIGHTNESS_WEIGHT, a[1] - b[1], a[2] - b[2]);
}

/**
 * Matches 54 measured stickers to the six centres. Returns, for each sticker, the centre
 * it matches, numbered 0 to 5 in the order U R F D L B. Every centre gets exactly nine
 * stickers, which settles close calls such as red against orange.
 */
export function matchToCentres(stickers: readonly RGB[]): number[] {
  const first = matchTo(stickers, CENTRE_STICKERS.map((centre) => stickers[centre]));
  // A logo can discolour a centre, so match again to the middle of each group of nine.
  return matchTo(stickers, groupMiddles(stickers, first));
}

/** The middle colour of the stickers matched to each centre. */
export function groupMiddles(stickers: readonly RGB[], matches: readonly number[]): RGB[] {
  return CENTRE_STICKERS.map((_, centre) => {
    const group = stickers.filter((_, i) => matches[i] === centre);
    const middle = (channel: 0 | 1 | 2) => group.map((c) => c[channel]).sort((a, b) => a - b)[4];
    return [middle(0), middle(1), middle(2)];
  });
}

function matchTo(stickers: readonly RGB[], references: readonly RGB[]): number[] {
  const costs = stickers.map((sticker) =>
    references.map((reference) => colourDistance(sticker, reference)),
  );
  const matches = new Array<number>(stickers.length).fill(-1);
  const room = CENTRE_STICKERS.map(() => 8);
  CENTRE_STICKERS.forEach((sticker, centre) => {
    matches[sticker] = centre;
  });

  // Start with the clearest matches, then swap pairs for as long as that helps.
  costs
    .flatMap((row, sticker) => row.map((cost, centre) => ({ cost, sticker, centre })))
    .sort((a, b) => a.cost - b.cost)
    .forEach(({ sticker, centre }) => {
      if (matches[sticker] === -1 && room[centre] > 0) {
        matches[sticker] = centre;
        room[centre]--;
      }
    });
  const free = stickers.map((_, i) => i).filter((i) => !CENTRE_STICKERS.includes(i));
  for (let improved = true; improved; ) {
    improved = false;
    for (const i of free) {
      for (const j of free) {
        const [a, b] = [matches[i], matches[j]];
        if (costs[i][b] + costs[j][a] < costs[i][a] + costs[j][b] - 1e-9) {
          [matches[i], matches[j]] = [b, a];
          improved = true;
        }
      }
    }
  }
  return matches;
}
