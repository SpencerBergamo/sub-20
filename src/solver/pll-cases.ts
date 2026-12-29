/**
 * A permutation Case, held as its Algorithm expects. Entry i of each list is the piece
 * sitting in position i, numbered as in CORNERS and EDGES.
 */
export type PLLCase = {
  /** The commonly used letter name: 'T' is the T-Perm. */
  name: string;
  pattern: {
    /** Positions URF, UFL, ULB, UBR. */
    corners: readonly [number, number, number, number];
    /** Positions UR, UF, UL, UB. */
    edges: readonly [number, number, number, number];
  };
  /** Solves the cube, leaving nothing to line up. */
  algorithm: string;
};

export const PLL_CASES: readonly PLLCase[] = [
  { name: 'Aa', pattern: { corners: [2, 1, 3, 0], edges: [0, 1, 2, 3] }, algorithm: "x R' U R' D2 R U' R' D2 R2 x'" },
  { name: 'Ab', pattern: { corners: [3, 1, 0, 2], edges: [0, 1, 2, 3] }, algorithm: "x R2 D2 R U R' D2 R U' R x'" },
  { name: 'E', pattern: { corners: [3, 2, 1, 0], edges: [0, 1, 2, 3] }, algorithm: "x' R U' R' D R U R' D' R U R' D R U' R' D' x" },
  { name: 'F', pattern: { corners: [3, 1, 2, 0], edges: [0, 3, 2, 1] }, algorithm: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R" },
  { name: 'Ga', pattern: { corners: [3, 1, 2, 0], edges: [2, 0, 3, 1] }, algorithm: "R2 U R' U R' U' R U' R2 U' D R' U R D'" },
  { name: 'Gb', pattern: { corners: [3, 1, 2, 0], edges: [1, 3, 0, 2] }, algorithm: "R' U' R U D' R2 U R' U R U' R U' R2 D" },
  { name: 'Gc', pattern: { corners: [3, 1, 2, 0], edges: [2, 3, 1, 0] }, algorithm: "R2 U' R U' R U R' U R2 U D' R U' R' D" },
  { name: 'Gd', pattern: { corners: [3, 1, 2, 0], edges: [3, 2, 0, 1] }, algorithm: "R U R' U' D R2 U' R U' R' U R' U R2 D'" },
  { name: 'H', pattern: { corners: [0, 1, 2, 3], edges: [2, 3, 0, 1] }, algorithm: 'M2 U M2 U2 M2 U M2' },
  { name: 'Ja', pattern: { corners: [1, 2, 0, 3], edges: [1, 2, 0, 3] }, algorithm: "R' U L' U2 R U' R' U2 R L" },
  { name: 'Jb', pattern: { corners: [0, 2, 3, 1], edges: [2, 1, 3, 0] }, algorithm: "R U R' F' R U R' U' R' F R2 U' R'" },
  { name: 'Na', pattern: { corners: [0, 3, 2, 1], edges: [2, 1, 0, 3] }, algorithm: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'" },
  { name: 'Nb', pattern: { corners: [2, 1, 0, 3], edges: [2, 1, 0, 3] }, algorithm: "R' U R U' R' F' U' F R U R' F R' F' R U' R" },
  { name: 'Ra', pattern: { corners: [0, 2, 3, 1], edges: [1, 2, 0, 3] }, algorithm: "R U' R' U' R U R D R' U' R D' R' U2 R'" },
  { name: 'Rb', pattern: { corners: [1, 2, 0, 3], edges: [2, 1, 3, 0] }, algorithm: "R' U2 R U2 R' F R U R' U' R' F' R2" },
  { name: 'T', pattern: { corners: [3, 1, 2, 0], edges: [2, 1, 0, 3] }, algorithm: "R U R' U' R' F R2 U' R' U' R U R' F'" },
  { name: 'Ua', pattern: { corners: [0, 1, 2, 3], edges: [2, 0, 1, 3] }, algorithm: "M2 U M U2 M' U M2" },
  { name: 'Ub', pattern: { corners: [0, 1, 2, 3], edges: [1, 2, 0, 3] }, algorithm: "M2 U' M U2 M' U' M2" },
  { name: 'V', pattern: { corners: [2, 1, 0, 3], edges: [3, 1, 2, 0] }, algorithm: "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2" },
  { name: 'Y', pattern: { corners: [2, 1, 0, 3], edges: [0, 1, 3, 2] }, algorithm: "F R U' R' U' R U R' F' R U R' U' R' F R F'" },
  { name: 'Z', pattern: { corners: [1, 2, 3, 0], edges: [0, 3, 2, 1] }, algorithm: "M' U M2 U M2 U M' U2 M2" },
];
