import { expect, test } from 'bun:test';

import { NOTHING_CAPTURED, STEADY_SAMPLES, takeSample, type CaptureState } from './face-capture';
import { REAL_SCANS } from './real-scan.fixture';
import type { GridSample } from './sample-grid';

const faces = REAL_SCANS[1].captured.map((colours): GridSample => ({
  colours: colours.map((c) => [...c]),
  roughness: new Array(9).fill(3),
  lines: 12,
}));

function hold(state: CaptureState, sample: GridSample, times: number): CaptureState {
  let previous: GridSample | undefined;
  for (let i = 0; i < times; i++) {
    state = takeSample(state, sample, previous);
    previous = sample;
  }
  return state;
}

test('captures all six real faces, each once it is steady', () => {
  let state = NOTHING_CAPTURED;
  faces.forEach((face, i) => {
    state = hold(state, face, STEADY_SAMPLES);
    expect(state.captured).toHaveLength(i);
    state = hold(state, face, STEADY_SAMPLES + 1);
    expect(state.captured).toHaveLength(i + 1);
  });
  expect(state.done).toEqual(['green', 'yellow', 'blue', 'white', 'orange', 'red']);
});

test('says so when a finished side is shown again', () => {
  const state = hold(NOTHING_CAPTURED, faces[0], 20);
  expect(state.captured).toHaveLength(1);
  expect(state.hint).toBe('The green side is done. Show another');
});

test('waits while the cube is not lined up, or is moving', () => {
  expect(hold(NOTHING_CAPTURED, { ...faces[0], lines: 4 }, 20).captured).toHaveLength(0);
  let state = NOTHING_CAPTURED;
  for (let i = 0; i < 20; i++) state = takeSample(state, faces[i % 2], faces[(i + 1) % 2]);
  expect(state.captured).toHaveLength(0);
});
