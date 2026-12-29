import type { F2LCase } from './f2l-cases';
import type { OLLCase } from './oll-cases';
import type { PLLCase } from './pll-cases';

// The names shown in the app. Marks are stored under them, so changing one loses its marks.
export const f2lName = ({ number }: F2LCase) => `F2L ${number}`;
export const ollName = ({ number }: OLLCase) => `OLL ${number}`;
export const pllName = ({ name }: PLLCase) => `${name}-Perm`;
