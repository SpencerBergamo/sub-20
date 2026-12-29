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

/**
 * The standard cube in the app's usual Hold: yellow on top, green facing the user.
 * Opposites: white-yellow, green-blue, red-orange.
 */
export const SCHEME: Record<Face, ColourName> = {
  U: 'yellow',
  R: 'orange',
  F: 'green',
  D: 'white',
  L: 'red',
  B: 'blue',
};
