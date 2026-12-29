import type { Face } from '../cube/stickers';

/**
 * An orientation Case, held as its Algorithm expects. The pattern lists the face that
 * the top-colour sticker of each top-layer piece is on; U means the piece is oriented.
 */
export type OLLCase = {
  /** The commonly used number, 1 to 57. */
  number: number;
  pattern: {
    /** In the order URF, UFL, ULB, UBR. */
    corners: readonly [Face, Face, Face, Face];
    /** In the order UR, UF, UL, UB. */
    edges: readonly [Face, Face, Face, Face];
  };
  /** Turns the whole top face to the top colour, leaving F2L alone. */
  algorithm: string;
};

export const OLL_CASES: readonly OLLCase[] = [
  { number: 1, pattern: { corners: ['R', 'L', 'L', 'R'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "R U2 R2 F R F' U2 R' F R F'" },
  { number: 2, pattern: { corners: ['F', 'L', 'L', 'B'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "F R U R' U' F' f R U R' U' f'" },
  { number: 3, pattern: { corners: ['U', 'L', 'B', 'R'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "f R U R' U' f' U' F R U R' U' F'" },
  { number: 4, pattern: { corners: ['R', 'F', 'L', 'U'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "f R U R' U' f' U F R U R' U' F'" },
  { number: 5, pattern: { corners: ['U', 'L', 'B', 'R'], edges: ['U', 'U', 'L', 'B'] }, algorithm: "r' U2 R U R' U r" },
  { number: 6, pattern: { corners: ['R', 'F', 'L', 'U'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "r U2 R' U' R U' r'" },
  { number: 7, pattern: { corners: ['F', 'U', 'B', 'R'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "r U R' U R U2 r'" },
  { number: 8, pattern: { corners: ['R', 'F', 'U', 'B'], edges: ['R', 'U', 'U', 'B'] }, algorithm: "r' U' R U' R' U2 r" },
  { number: 9, pattern: { corners: ['U', 'F', 'L', 'B'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "R U R' U' R' F R2 U R' U' F'" },
  { number: 10, pattern: { corners: ['F', 'L', 'B', 'U'], edges: ['R', 'U', 'U', 'B'] }, algorithm: "R U R' U R' F R F' R U2 R'" },
  { number: 11, pattern: { corners: ['F', 'L', 'B', 'U'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "r U R' U R' F R F' R U2 r'" },
  { number: 12, pattern: { corners: ['R', 'F', 'U', 'B'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "M' R' U' R U' R' U2 R U' M" },
  { number: 13, pattern: { corners: ['F', 'U', 'B', 'R'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "F U R U' R2 F' R U R U' R'" },
  { number: 14, pattern: { corners: ['U', 'F', 'L', 'B'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "R' F R U R' F' R F U' F'" },
  { number: 15, pattern: { corners: ['U', 'L', 'B', 'R'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "r' U' r R' U' R U r' U r" },
  { number: 16, pattern: { corners: ['R', 'F', 'L', 'U'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "r U r' R U R' U' r U' r'" },
  { number: 17, pattern: { corners: ['U', 'L', 'U', 'B'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "R U R' U R' F R F' U2 R' F R F'" },
  { number: 18, pattern: { corners: ['F', 'F', 'U', 'U'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "r U R' U R U2 r2 U' R U' R' U2 r" },
  { number: 19, pattern: { corners: ['R', 'L', 'U', 'U'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "M U R U R' U' M' R' F R F'" },
  { number: 20, pattern: { corners: ['U', 'U', 'U', 'U'], edges: ['R', 'F', 'L', 'B'] }, algorithm: "r U R' U' M2 U R U' R' U' M'" },
  { number: 21, pattern: { corners: ['F', 'F', 'B', 'B'], edges: ['U', 'U', 'U', 'U'] }, algorithm: "R U2 R' U' R U R' U' R U' R'" },
  { number: 22, pattern: { corners: ['F', 'L', 'L', 'B'], edges: ['U', 'U', 'U', 'U'] }, algorithm: "R U2 R2 U' R2 U' R2 U2 R" },
  { number: 23, pattern: { corners: ['U', 'U', 'B', 'B'], edges: ['U', 'U', 'U', 'U'] }, algorithm: "R2 D' R U2 R' D R U2 R" },
  { number: 24, pattern: { corners: ['U', 'F', 'B', 'U'], edges: ['U', 'U', 'U', 'U'] }, algorithm: "r U R' U' r' F R F'" },
  { number: 25, pattern: { corners: ['F', 'U', 'L', 'U'], edges: ['U', 'U', 'U', 'U'] }, algorithm: "F' r U R' U' r' F R" },
  { number: 26, pattern: { corners: ['R', 'F', 'L', 'U'], edges: ['U', 'U', 'U', 'U'] }, algorithm: "R U2 R' U' R U' R'" },
  { number: 27, pattern: { corners: ['F', 'U', 'B', 'R'], edges: ['U', 'U', 'U', 'U'] }, algorithm: "R U R' U R U2 R'" },
  { number: 28, pattern: { corners: ['U', 'U', 'U', 'U'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "r U R' U' r' R U R U' R'" },
  { number: 29, pattern: { corners: ['U', 'F', 'B', 'U'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "R U R' U' R U' R' F' U' F R U R'" },
  { number: 30, pattern: { corners: ['U', 'U', 'L', 'R'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "F R' F R2 U' R' U' R U R' F2" },
  { number: 31, pattern: { corners: ['U', 'F', 'B', 'U'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "R' U' F U R U' R' F' R" },
  { number: 32, pattern: { corners: ['F', 'U', 'U', 'B'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "L U F' U' L' U L F L'" },
  { number: 33, pattern: { corners: ['U', 'F', 'B', 'U'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "R U R' U' R' F R F'" },
  { number: 34, pattern: { corners: ['U', 'U', 'L', 'R'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "R U R2 U' R' F R U R U' F'" },
  { number: 35, pattern: { corners: ['U', 'F', 'U', 'R'], edges: ['U', 'U', 'L', 'B'] }, algorithm: "R U2 R2 F R F' R U2 R'" },
  { number: 36, pattern: { corners: ['U', 'L', 'U', 'B'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "L' U' L U' L' U L U L F' L' F" },
  { number: 37, pattern: { corners: ['U', 'F', 'U', 'R'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "F R' F' R U R U' R'" },
  { number: 38, pattern: { corners: ['R', 'U', 'B', 'U'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "R U R' U R U' R' U' R' F R F'" },
  { number: 39, pattern: { corners: ['R', 'U', 'B', 'U'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "L F' L' U' L U F U' L'" },
  { number: 40, pattern: { corners: ['U', 'L', 'U', 'B'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "R' F R U R' U' F' U R" },
  { number: 41, pattern: { corners: ['U', 'U', 'B', 'B'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "R U R' U R U2 R' F R U R' U' F'" },
  { number: 42, pattern: { corners: ['F', 'F', 'U', 'U'], edges: ['R', 'U', 'U', 'B'] }, algorithm: "R' U' R U' R' U2 R F R U R' U' F'" },
  { number: 43, pattern: { corners: ['U', 'L', 'L', 'U'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "F' U' L' U L F" },
  { number: 44, pattern: { corners: ['R', 'U', 'U', 'R'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "F U R U' R' F'" },
  { number: 45, pattern: { corners: ['U', 'L', 'L', 'U'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "F R U R' U' F'" },
  { number: 46, pattern: { corners: ['R', 'U', 'U', 'R'], edges: ['R', 'U', 'L', 'U'] }, algorithm: "R' U' R' F R F' U R" },
  { number: 47, pattern: { corners: ['R', 'F', 'B', 'R'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "R' U' R' F R F' R' F R F' U R" },
  { number: 48, pattern: { corners: ['F', 'L', 'L', 'B'], edges: ['R', 'F', 'U', 'U'] }, algorithm: "F R U R' U' R U R' U' F'" },
  { number: 49, pattern: { corners: ['F', 'L', 'L', 'B'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "r U' r2 U r2 U r2 U' r" },
  { number: 50, pattern: { corners: ['F', 'L', 'L', 'B'], edges: ['U', 'U', 'L', 'B'] }, algorithm: "r' U r2 U' r2 U' r2 U r'" },
  { number: 51, pattern: { corners: ['F', 'L', 'L', 'B'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "f R U R' U' R U R' U' f'" },
  { number: 52, pattern: { corners: ['F', 'L', 'L', 'B'], edges: ['R', 'U', 'L', 'U'] }, algorithm: "R' F' U' F U' R U R' U R" },
  { number: 53, pattern: { corners: ['R', 'L', 'L', 'R'], edges: ['U', 'U', 'L', 'B'] }, algorithm: "r' U' R U' R' U R U' R' U2 r" },
  { number: 54, pattern: { corners: ['R', 'L', 'L', 'R'], edges: ['U', 'F', 'L', 'U'] }, algorithm: "r U R' U R U' R' U R U2 r'" },
  { number: 55, pattern: { corners: ['F', 'F', 'B', 'B'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "R' F R U R U' R2 F' R2 U' R' U R U R'" },
  { number: 56, pattern: { corners: ['R', 'L', 'L', 'R'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "r U r' U R U' R' U R U' R' r U' r'" },
  { number: 57, pattern: { corners: ['U', 'U', 'U', 'U'], edges: ['U', 'F', 'U', 'B'] }, algorithm: "R U R' U' M' U R U' r'" },
];
