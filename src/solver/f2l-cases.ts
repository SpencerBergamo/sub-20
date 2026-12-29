import type { Face } from '../cube/stickers';

/**
 * What to recognise: where the front-right Pair is, and which way each piece faces.
 * The corner starts either above its Slot or inside it. When only the edge is in the
 * top layer, it starts above the centre that matches its side sticker.
 */
export type F2LPattern = {
  corner: 'URF' | 'DFR';
  /** The face that the corner's bottom-colour sticker is on. */
  bottomColourOn: Face;
  edge: 'UR' | 'UF' | 'UL' | 'UB' | 'FR';
  /** The face that the edge's front-colour sticker is on. */
  frontColourOn: Face;
};

export type F2LCase = {
  /** The commonly used number, 1 to 41. */
  number: number;
  pattern: F2LPattern;
  /** Solves the Pair into the front-right Slot, leaving the Cross and other Slots alone. */
  algorithm: string;
};

export const F2L_CASES: readonly F2LCase[] = [
  // Both in the top layer, bottom colour on the side
  { number: 1, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UR', frontColourOn: 'U' }, algorithm: "U R U' R'" },
  { number: 2, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UF', frontColourOn: 'F' }, algorithm: "U' F' U F" },
  { number: 3, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UL', frontColourOn: 'L' }, algorithm: "F' U' F" },
  { number: 4, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UB', frontColourOn: 'U' }, algorithm: "R U R'" },
  { number: 5, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UB', frontColourOn: 'U' }, algorithm: "U' R U R' U2 R U' R'" },
  { number: 6, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UL', frontColourOn: 'L' }, algorithm: "U F' U' F U2 F' U F" },
  { number: 7, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UL', frontColourOn: 'U' }, algorithm: "U' R U2 R' U2 R U' R'" },
  { number: 8, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UB', frontColourOn: 'B' }, algorithm: "U F' U2 F U2 F' U F" },
  { number: 9, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UB', frontColourOn: 'B' }, algorithm: "U F' U' F U' F' U' F" },
  { number: 10, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UL', frontColourOn: 'U' }, algorithm: "U' R U R' U R U R'" },
  { number: 11, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UR', frontColourOn: 'R' }, algorithm: "U' R U2 R' U F' U' F" },
  { number: 12, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UF', frontColourOn: 'U' }, algorithm: "R' U2 R2 U R2 U R" },
  { number: 13, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UF', frontColourOn: 'F' }, algorithm: "U F' U F U' F' U' F" },
  { number: 14, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UR', frontColourOn: 'U' }, algorithm: "U' R U' R' U R U R'" },
  { number: 15, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'UF', frontColourOn: 'U' }, algorithm: "R' D' R U' R' D R U R U' R'" },
  { number: 16, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'UR', frontColourOn: 'R' }, algorithm: "R U' R' U2 F' U' F" },
  // Both in the top layer, bottom colour on top
  { number: 17, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UR', frontColourOn: 'U' }, algorithm: "R U2 R' U' R U R'" },
  { number: 18, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UF', frontColourOn: 'F' }, algorithm: "F' U2 F U F' U' F" },
  { number: 19, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UB', frontColourOn: 'U' }, algorithm: "U R U2 R' U R U' R'" },
  { number: 20, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UL', frontColourOn: 'L' }, algorithm: "U' F' U2 F U' F' U F" },
  { number: 21, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UL', frontColourOn: 'U' }, algorithm: "U2 R U R' U R U' R'" },
  { number: 22, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UB', frontColourOn: 'B' }, algorithm: "F' U F U2 F' U' F" },
  { number: 23, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UF', frontColourOn: 'U' }, algorithm: "U R U' R' U' R U' R' U R U' R'" },
  { number: 24, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'UR', frontColourOn: 'R' }, algorithm: "F U R U' R' F' R U' R'" },
  // Corner in the Slot, edge in the top layer
  { number: 25, pattern: { corner: 'DFR', bottomColourOn: 'D', edge: 'UR', frontColourOn: 'U' }, algorithm: "U' R' F R F' R U R'" },
  { number: 26, pattern: { corner: 'DFR', bottomColourOn: 'D', edge: 'UF', frontColourOn: 'F' }, algorithm: "U R U' R' U' F' U F" },
  { number: 27, pattern: { corner: 'DFR', bottomColourOn: 'F', edge: 'UR', frontColourOn: 'U' }, algorithm: "R U' R' U R U' R'" },
  { number: 28, pattern: { corner: 'DFR', bottomColourOn: 'R', edge: 'UF', frontColourOn: 'F' }, algorithm: "F' U F U' F' U F" },
  { number: 29, pattern: { corner: 'DFR', bottomColourOn: 'F', edge: 'UF', frontColourOn: 'F' }, algorithm: "F' U' F U F' U' F" },
  { number: 30, pattern: { corner: 'DFR', bottomColourOn: 'R', edge: 'UR', frontColourOn: 'U' }, algorithm: "R U R' U' R U R'" },
  // Corner in the top layer, edge in the Slot
  { number: 31, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'FR', frontColourOn: 'R' }, algorithm: "U' R' F R F' R U' R'" },
  { number: 32, pattern: { corner: 'URF', bottomColourOn: 'U', edge: 'FR', frontColourOn: 'F' }, algorithm: "U R U' R' U R U' R' U R U' R'" },
  { number: 33, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'FR', frontColourOn: 'F' }, algorithm: "U' R U' R' U2 R U' R'" },
  { number: 34, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'FR', frontColourOn: 'F' }, algorithm: "U R U R' U2 R U R'" },
  { number: 35, pattern: { corner: 'URF', bottomColourOn: 'F', edge: 'FR', frontColourOn: 'R' }, algorithm: "U' R U R' U F' U' F" },
  { number: 36, pattern: { corner: 'URF', bottomColourOn: 'R', edge: 'FR', frontColourOn: 'R' }, algorithm: "U F' U' F U' R U R'" },
  // Both in the Slot, but not solved
  { number: 37, pattern: { corner: 'DFR', bottomColourOn: 'D', edge: 'FR', frontColourOn: 'R' }, algorithm: "R2 U2 F R2 F' U2 R' U R'" },
  { number: 38, pattern: { corner: 'DFR', bottomColourOn: 'F', edge: 'FR', frontColourOn: 'F' }, algorithm: "R U' R' U' R U R' U2 R U' R'" },
  { number: 39, pattern: { corner: 'DFR', bottomColourOn: 'R', edge: 'FR', frontColourOn: 'F' }, algorithm: "R U' R' U R U2 R' U R U' R'" },
  { number: 40, pattern: { corner: 'DFR', bottomColourOn: 'F', edge: 'FR', frontColourOn: 'R' }, algorithm: "r U' r' U2 r U r' R U R'" },
  { number: 41, pattern: { corner: 'DFR', bottomColourOn: 'R', edge: 'FR', frontColourOn: 'R' }, algorithm: "R U' R' r U' r' U2 r U r'" },
];
