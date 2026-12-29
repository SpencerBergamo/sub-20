import { describe, expect, test } from 'bun:test';

import { COLOURS, SCHEME, type ColourName } from '../cube/colours';
import { isSolved, SOLVED, toStickers } from '../cube/cube';
import { describeHold } from '../cube/hold';
import { ALL_MOVES, applyMove, applyMoves } from '../cube/moves';
import type { Face } from '../cube/stickers';
import { scrambleMoves } from '../cube/test-scramble';
import { moveCue } from './move-cue';
import { Playback } from './playback';
import { buildWalkthrough, keyStickers, stepAt } from './walkthrough';

const scrambled = (seed: number) => applyMoves(SOLVED, scrambleMoves(seed));

describe('buildWalkthrough', () => {
  test.each([false, true])(
    'its Steps cover every Move once and solve the cube, Two-look %p',
    (twoLook) => {
      for (let seed = 1; seed <= 100; seed++) {
        const { cube, moves, steps } = buildWalkthrough(scrambled(seed), { twoLook });
        expect(isSolved(applyMoves(cube, moves))).toBe(true);
        expect(steps[0].start).toBe(0);
        steps.forEach((step, i) => {
          expect(step.end).toBeGreaterThan(step.start);
          expect(step.end).toBe(steps[i + 1]?.start ?? moves.length);
          if (step.case) expect(step.case.algorithmStart).toBeLessThan(step.end);
        });
      }
    },
  );

  test.each(Object.keys(COLOURS) as ColourName[])('builds on %s', (startingColour) => {
    for (let seed = 1; seed <= 20; seed++) {
      const { cube, moves, steps } = buildWalkthrough(scrambled(seed), { startingColour });
      expect(isSolved(applyMoves(cube, moves))).toBe(true);
      expect(steps[0].lookFor).toContain(startingColour);

      const crossed = toStickers(applyMoves(cube, moves.slice(0, steps[0].end)));
      const bottomEdges = [28, 30, 31, 32, 34].map((sticker) => SCHEME[crossed[sticker]]);
      expect(new Set(bottomEdges)).toEqual(new Set([startingColour]));

      for (const { case: recognised, lookFor } of steps) {
        if (!recognised) continue;
        const at = applyMoves(cube, moves.slice(0, recognised.algorithmStart));
        const lit = keyStickers(at, recognised.keyPieces).map((s) => SCHEME[toStickers(at)[s]]);
        if (recognised.keyPieces.kind === 'pair') {
          expect(lit).toHaveLength(5);
          for (const colour of lit) expect(lookFor).toContain(colour);
        }
        if (recognised.keyPieces.kind === 'top-colour') {
          expect(new Set(lit)).toEqual(new Set([describeHold(cube).top]));
          expect(lit).toHaveLength(9);
        }
      }
    }
  });

  test('survives being stored as text', () => {
    const walkthrough = buildWalkthrough(scrambled(4), { twoLook: true });
    expect(JSON.parse(JSON.stringify(walkthrough))).toEqual(walkthrough);
  });

  test('has no Steps for a solved cube', () => {
    expect(buildWalkthrough(SOLVED).steps).toEqual([]);
  });

  test('finds the Step for a Move', () => {
    const { steps, moves } = buildWalkthrough(scrambled(2));
    steps.forEach((step, i) => {
      expect(stepAt(steps, step.start)).toBe(i);
      expect(stepAt(steps, step.end - 1)).toBe(i);
    });
    expect(stepAt(steps, moves.length)).toBe(steps.length - 1);
  });

  test('highlights the Pair, in the right colours, at the moment to recognise it', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { cube, moves, steps } = buildWalkthrough(scrambled(seed));
      for (const { case: recognised } of steps) {
        if (recognised?.keyPieces.kind !== 'pair') continue;
        const at = applyMoves(cube, moves.slice(0, recognised.algorithmStart));
        const [a, b] = recognised.keyPieces.pair;
        const colours = keyStickers(at, recognised.keyPieces).map((s) => toStickers(at)[s]);
        const expected: Face[] = [a, a, b, b, 'D'];
        expect(colours.sort()).toEqual(expected.sort());
      }
    }
  });
});

describe('moveCue', () => {
  test('describes a few familiar Moves', () => {
    expect(moveCue('R')).toBe('right side up');
    expect(moveCue("U'")).toBe('top to the right');
    expect(moveCue('F2')).toBe('front, half turn');
  });

  // Follow a front sticker the Move carries: its new face is where the cue says it goes.
  test('directions agree with what the Moves do', () => {
    const destination = { up: 'U', down: 'D', left: 'L', right: 'R' } as const;
    for (const move of ALL_MOVES) {
      const words = moveCue(move).match(/ (up|down|to the left|to the right)(,|$)/);
      if (!words || move.endsWith('2')) continue;
      const stickers = toStickers(applyMove(SOLVED, move));
      const face = destination[words[1].replace('to the ', '') as keyof typeof destination];
      const from = ['U', 'R', 'F', 'D', 'L', 'B'].indexOf(face) * 9;
      expect(stickers.slice(from, from + 9)).toContain('F');
    }
  });

  test('clockwise agrees with what the Moves do, seen from the front', () => {
    for (const move of ALL_MOVES) {
      const cue = moveCue(move);
      if (!cue.includes('clockwise')) continue;
      const right = toStickers(applyMove(SOLVED, move)).slice(9, 18);
      expect(right).toContain(cue.includes('anticlockwise') ? 'D' : 'U');
    }
  });
});

describe('Playback', () => {
  const moves = ['R', 'U2', "R'", 'F'] as const;
  const finishTurn = (playback: Playback) => playback.tick(1);

  test('plays to the end and stops', () => {
    const playback = new Playback(SOLVED, moves);
    playback.play();
    for (let i = 0; i < 600; i++) playback.tick(1 / 60);
    expect(playback.getState()).toMatchObject({ index: 4, playing: false });
    expect(playback.cube).toEqual(applyMoves(SOLVED, moves));
  });

  test('back undoes one Move', () => {
    const playback = new Playback(SOLVED, moves);
    playback.next();
    finishTurn(playback);
    playback.next();
    finishTurn(playback);
    playback.back();
    expect(playback.turning?.move).toBe('U2');
    finishTurn(playback);
    expect(playback.cube).toEqual(applyMove(SOLVED, 'R'));
  });

  test('pressing Next quickly never loses a Move', () => {
    const playback = new Playback(SOLVED, moves);
    for (let i = 0; i < 4; i++) playback.next();
    finishTurn(playback);
    expect(playback.getState().index).toBe(4);
  });

  test('Train mode waits at each Case until it is revealed', () => {
    const playback = new Playback(SOLVED, moves, [1]);
    playback.play();
    for (let i = 0; i < 300; i++) playback.tick(1 / 60);
    expect(playback.getState()).toMatchObject({ index: 1, recalling: true });
    playback.next();
    expect(playback.turning).toBeNull();
    playback.reveal();
    playback.play();
    for (let i = 0; i < 600; i++) playback.tick(1 / 60);
    expect(playback.getState().index).toBe(4);
  });

  test('carries on from a saved position', () => {
    const position = { index: 2, speed: 2, training: true };
    const playback = new Playback(SOLVED, moves, [2], position);
    expect(playback.getState()).toMatchObject({ ...position, playing: false, recalling: true });
    expect(playback.cube).toEqual(applyMoves(SOLVED, ['R', 'U2']));
    playback.back();
    finishTurn(playback);
    expect(playback.cube).toEqual(applyMove(SOLVED, 'R'));
  });

  test('Watch mode does not wait, and restart hides Cases again', () => {
    const playback = new Playback(SOLVED, moves, [0]);
    expect(playback.getState().recalling).toBe(true);
    playback.setTraining(false);
    expect(playback.getState().recalling).toBe(false);
    playback.setTraining(true);
    playback.reveal();
    playback.jumpTo(3);
    playback.restart();
    expect(playback.getState()).toMatchObject({ index: 0, recalling: true });
  });
});
