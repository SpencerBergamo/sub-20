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
 * The colour of each face on the standard cube. Cube states are read with yellow as U and
 * green as F; `holdFor` in hold.ts turns them to suit another starting colour.
 */
export const SCHEME: Record<Face, ColourName> = {
  U: 'yellow',
  R: 'orange',
  F: 'green',
  D: 'white',
  L: 'red',
  B: 'blue',
};
