import type { ColourName } from '../cube/colours';
import { colourDistance, type RGB } from './colour';
import { nameCentres } from './read-scan';
import type { GridSample } from './sample-grid';

/** Samples in a row that must agree before a face is captured. About ten arrive a second. */
export const STEADY_SAMPLES = 6;
/** Colour distance a sticker may move between samples and still count as steady. */
const MAX_DRIFT = 5;
const MAX_ROUGHNESS = 14;
const MIN_LINES = 9;
/** Centres closer than this are taken to be the same face. */
const SAME_CENTRE = 9;

export type CaptureState = {
  captured: readonly (readonly RGB[])[];
  /** The colours of the captured centres, in the order they were shown. */
  done: readonly ColourName[];
  steady: number;
  hint: string;
};

export const NOTHING_CAPTURED: CaptureState = {
  captured: [],
  done: [],
  steady: 0,
  hint: 'Line the cube up with the grid',
};

const toRGB = (sample: GridSample) => sample.colours as unknown as RGB[];

/** Takes in one camera sample, capturing the face once it is new, lined up and steady. */
export function takeSample(
  state: CaptureState,
  sample: GridSample,
  previous: GridSample | undefined,
): CaptureState {
  const colours = toRGB(sample);
  const wait = (hint: string): CaptureState => ({ ...state, steady: 0, hint });

  if (sample.lines < MIN_LINES) return wait('Line the cube up with the grid');
  if (sample.roughness.filter((r) => r > MAX_ROUGHNESS).length > 1) {
    return wait('Move closer, or tilt away from glare');
  }
  const repeat = findRepeat(state, colours);
  if (repeat) return wait(`The ${repeat} side is done. Show another`);
  const drifted =
    !previous || colours.some((c, i) => colourDistance(c, toRGB(previous)[i]) > MAX_DRIFT);
  if (drifted) return wait('Hold still');

  const steady = state.steady + 1;
  return steady < STEADY_SAMPLES
    ? { ...state, steady, hint: 'Hold still' }
    : capture(state, sample);
}

/** Captures a face at once, for the manual shutter. A face already captured is refused. */
export function capture(state: CaptureState, sample: GridSample): CaptureState {
  const colours = toRGB(sample);
  const repeat = findRepeat(state, colours);
  if (repeat) return { ...state, steady: 0, hint: `The ${repeat} side is done. Show another` };
  const captured = [...state.captured, colours];
  return {
    captured,
    done: nameCentres(captured.map((face) => face[4])),
    steady: 0,
    hint: 'Show any side that is not ticked',
  };
}

function findRepeat(state: CaptureState, colours: readonly RGB[]): ColourName | undefined {
  const index = state.captured.findIndex(
    (face) => colourDistance(face[4], colours[4]) <= SAME_CENTRE,
  );
  return state.done[index];
}
