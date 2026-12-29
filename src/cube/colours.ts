import type { Face } from './stickers';

/** The standard colours, as shown everywhere in the app whatever the light was in a Scan. */
export const COLOURS = {
  white: '#ffffff',
  yellow: '#ffd500',
  green: '#00a651',
  blue: '#0057d9',
  red: '#d0021b',
  orange: '#ff6a00',
} as const;
export type ColourName = keyof typeof COLOURS;

/** The standard cube with white up and green in front. Opposites: white-yellow, green-blue, red-orange. */
export const SCHEME: Record<Face, ColourName> = {
  U: 'white',
  R: 'red',
  F: 'green',
  D: 'yellow',
  L: 'orange',
  B: 'blue',
};
