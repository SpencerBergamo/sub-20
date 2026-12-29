import type { Frame } from 'react-native-vision-camera';

/** Side of the guide square, as a share of the frame's shorter side. */
export const GUIDE_SHARE = 0.72;

export type GridSample = {
  /** The middle colour of each of the nine cells, row by row, as RGB from 0 to 255. */
  colours: number[][];
  /** How uneven the brightness is inside each cell. High when a cell straddles two stickers. */
  roughness: number[];
  /** How many of the 12 lines between stickers are visible, which shows the cube is lined up. */
  lines: number;
};

/** Brightness step that counts as a line between stickers. */
const LINE_CONTRAST = 14;

/** Reads the nine stickers inside the guide square. The frame must be upright and RGB. */
export function sampleGrid(frame: Frame): GridSample {
  'worklet';
  const data = new Uint8Array(frame.getPixelBuffer());
  const { width, height, bytesPerRow } = frame;
  const red = frame.pixelFormat === 'rgb-bgra-8-bit' ? 2 : 0;
  const cell = (Math.min(width, height) * GUIDE_SHARE) / 3;

  /** The pixel at a place measured in cells from the middle of the grid. */
  const pixel = (x: number, y: number) => {
    'worklet';
    const row = Math.round(height / 2 + y * cell);
    const i = row * bytesPerRow + Math.round(width / 2 + x * cell) * 4;
    return [data[i + red], data[i + 1], data[i + 2 - red]];
  };
  const brightness = (p: number[]) => {
    'worklet';
    return 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2];
  };
  const ascending = (a: number, b: number) => {
    'worklet';
    return a - b;
  };

  const colours: number[][] = [];
  const roughness: number[] = [];
  for (let i = 0; i < 9; i++) {
    const points: number[][] = [];
    for (let j = 0; j < 49; j++) {
      const dx = (j % 7) - 3;
      const dy = Math.floor(j / 7) - 3;
      const isCentre = i === 4;
      if (isCentre && dx === 0 && dy === 0) continue;
      // Centres often carry a logo, so read them round the rim.
      const reach = isCentre ? 0.34 / Math.max(Math.abs(dx), Math.abs(dy)) : 0.07;
      points.push(pixel((i % 3) - 1 + dx * reach, Math.floor(i / 3) - 1 + dy * reach));
    }
    // The median ignores spots of glare that an average would mix in.
    const middle = Math.floor(points.length / 2);
    const colour: number[] = [];
    for (let channel = 0; channel < 3; channel++) {
      const values: number[] = [];
      for (const point of points) values.push(point[channel]);
      colour.push(values.sort(ascending)[middle]);
    }
    colours.push(colour);
    const levels: number[] = [];
    for (const point of points) levels.push(brightness(point));
    levels.sort(ascending);
    roughness.push(levels[40] - levels[8]);
  }

  let lines = 0;
  for (let line = 0; line < 12; line++) {
    const vertical = line < 6;
    const edge = (line % 2) - 0.5;
    const along = Math.floor((line % 6) / 2) - 1;
    let low = 255;
    let high = 0;
    for (let step = -5; step <= 5; step++) {
      const across = edge + step * 0.035;
      const level = brightness(vertical ? pixel(across, along) : pixel(along, across));
      low = Math.min(low, level);
      high = Math.max(high, level);
    }
    if (high - low > LINE_CONTRAST) lines++;
  }
  return { colours, roughness, lines };
}
