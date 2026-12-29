import { expect, test } from 'bun:test';
import * as THREE from 'three';

import { SOLVED } from '../cube/cube';
import { ALL_MOVES, applyMove, applyMoves } from '../cube/moves';
import { scrambleMoves } from '../cube/test-scramble';
import { Playback } from '../walkthrough/playback';
import { CubeRig } from './cube-rig';

/** The colour at each place in space, whichever small cube brought it there. */
function look(rig: CubeRig): Record<string, string> {
  rig.root.quaternion.identity();
  rig.root.updateMatrixWorld(true);
  const colours: Record<string, string> = {};
  rig.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object.position.length() === 0) return;
    const place = new THREE.Vector3().setFromMatrixPosition(object.matrixWorld);
    const key = place
      .toArray()
      .map((n) => (Math.round(n * 100) / 100 + 0).toFixed(2))
      .join();
    colours[key] = object.material.color.getHexString();
  });
  return colours;
}

test('every Move is animated the way it really turns', () => {
  const start = applyMoves(SOLVED, scrambleMoves(7));
  for (const move of ALL_MOVES) {
    const animated = new CubeRig();
    animated.show(start, null, { move, progress: 1 });
    const actual = new CubeRig();
    actual.show(applyMove(start, move), null, null);
    expect(look(animated)).toEqual(look(actual));
  }
});

test('Restart during the first Move leaves nothing half turned', () => {
  const playback = new Playback(SOLVED, ['R', 'U']);
  const rig = new CubeRig();
  const frame = (seconds: number) => {
    playback.tick(seconds);
    rig.show(playback.cube, null, playback.turning);
  };
  frame(0);
  const before = look(rig);
  playback.next();
  frame(0.3);
  expect(look(rig)).not.toEqual(before);
  playback.restart();
  frame(0.02);
  expect(look(rig)).toEqual(before);
});
