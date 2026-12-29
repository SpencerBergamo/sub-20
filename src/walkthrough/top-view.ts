import { STICKER_PLACES } from '../cube/stickers';

export type TopViewSticker = {
  sticker: number;
  /** Place on a 5×5 grid: the top face fills the middle 3×3, the sides go round the edge. */
  column: number;
  row: number;
};

/** The top layer seen from above, with the front of the cube at the bottom. */
export const TOP_VIEW: readonly TopViewSticker[] = STICKER_PLACES.flatMap(
  ({ position, normal }, sticker) =>
    position[1] === 1
      ? [{ sticker, column: position[0] + normal[0] + 2, row: position[2] + normal[2] + 2 }]
      : [],
);
