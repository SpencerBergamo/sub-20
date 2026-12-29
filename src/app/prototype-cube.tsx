/* eslint-disable react-hooks/immutability, react/no-unknown-property */
/**
 * PROTOTYPE, throwaway. Questions:
 *  1. Do expo-gl, three and @react-three/fiber animate a real solution smoothly on an iPhone?
 *  2. How long do the Cross table and a CFOP solve take on Hermes?
 * Judge both in a Release build on the phone. Simulator and debug numbers don't count.
 */
import { Canvas, useFrame } from '@react-three/fiber/native';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import * as THREE from 'three';

import { SOLVED, toStickers, type Cube } from '@/cube/cube';
import { applyMove, ALL_MOVES, applyMoves, TURNS, type Move, type MoveFamily } from '@/cube/moves';
import { invertMoves } from '@/cube/notation';
import { STICKER_PLACES, type Face } from '@/cube/stickers';
import { solutionMoves, solveCFOP } from '@/solver/cfop';
import { crossDistances } from '@/solver/cross';

const COLOURS: Record<Face, string> = {
  U: '#ffd500', R: '#ff6a00', F: '#00a651', D: '#ffffff', L: '#d0021b', B: '#0057d9',
};
const HOLD = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, -0.6, 0));
const QUARTER_TURN_SECONDS = 0.6;
/** Rest between Moves while playing, to read the next one. */
const PAUSE_SECONDS = 0.4;

function randomScramble(): Move[] {
  // The first 18 are the plain face turns.
  return Array.from({ length: 25 }, () => ALL_MOVES[Math.floor(Math.random() * 18)]);
}

function buildRig() {
  const materials = Object.fromEntries(
    Object.entries(COLOURS).map(([face, color]) => [
      face, new THREE.MeshLambertMaterial({ color }),
    ]),
  ) as Record<Face, THREE.MeshLambertMaterial>;
  const body = new THREE.MeshLambertMaterial({ color: '#141414' });
  const box = new THREE.BoxGeometry(0.97, 0.97, 0.97);
  const r = 0.12, h = 0.42;
  const shape = new THREE.Shape()
    .moveTo(-h + r, -h).lineTo(h - r, -h).quadraticCurveTo(h, -h, h, -h + r)
    .lineTo(h, h - r).quadraticCurveTo(h, h, h - r, h)
    .lineTo(-h + r, h).quadraticCurveTo(-h, h, -h, h - r)
    .lineTo(-h, -h + r).quadraticCurveTo(-h, -h, -h + r, -h);
  const tile = new THREE.ShapeGeometry(shape, 4);

  const root = new THREE.Group();
  root.quaternion.copy(HOLD);
  const cubies = new Map<string, { group: THREE.Group; home: THREE.Vector3 }>();
  const stickers = STICKER_PLACES.map(({ position, normal }) => {
    const key = position.join();
    let cubie = cubies.get(key);
    if (!cubie) {
      cubie = { group: new THREE.Group(), home: new THREE.Vector3(...position) };
      cubie.group.position.copy(cubie.home);
      cubie.group.add(new THREE.Mesh(box, body));
      root.add(cubie.group);
      cubies.set(key, cubie);
    }
    const mesh = new THREE.Mesh(tile, body);
    const outward = new THREE.Vector3(...normal);
    mesh.position.copy(outward).multiplyScalar(0.49);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
    cubie.group.add(mesh);
    return mesh;
  });
  return { root, cubies: [...cubies.values()], stickers, materials };
}

/** Everything that changes per frame lives here, outside React. */
class Player {
  rig = buildRig();
  cube: Cube = SOLVED;
  moves: Move[] = [];
  index = 0;
  playing = false;
  speed = 1;
  turning: { move: Move; step: 1 | -1; progress: number } | null = null;
  /** Seconds left before the next Move plays, at 1×. */
  rest = 0;
  refocusing = false;
  frames: number[] = [];

  constructor() {
    this.scramble();
  }
  scramble() {
    this.cube = applyMoves(SOLVED, randomScramble());
    this.moves = solutionMoves(solveCFOP(this.cube));
    this.index = 0;
    this.turning = null;
    this.playing = true;
    this.paint();
  }
  /** The model is the truth: put every cubie home and recolour it from the cube state. */
  paint() {
    for (const { group, home } of this.rig.cubies) {
      group.position.copy(home);
      group.quaternion.identity();
    }
    toStickers(this.cube).forEach((face, i) => {
      this.rig.stickers[i].material = this.rig.materials[face];
    });
  }
  go(step: 1 | -1) {
    if (this.turning) return;
    const move = step === 1 ? this.moves[this.index] : this.moves[this.index - 1];
    if (!move) {
      this.playing = false;
      return;
    }
    this.turning = { move: step === 1 ? move : invertMoves([move])[0], step, progress: 0 };
  }
  spin(dx: number, dy: number) {
    this.refocusing = false;
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(dy * 0.01, dx * 0.01, 0));
    this.rig.root.quaternion.premultiply(turn);
  }
  frame(delta: number) {
    this.frames.push(delta * 1000);
    if (this.frames.length > 600) this.frames.shift();
    if (this.refocusing) {
      this.rig.root.quaternion.slerp(HOLD, 1 - Math.exp(-10 * delta));
      if (this.rig.root.quaternion.angleTo(HOLD) < 0.002) this.refocusing = false;
    }
    if (!this.turning && this.playing) {
      this.rest -= delta * this.speed;
      if (this.rest <= 0) this.go(1);
    }
    if (!this.turning) return;

    const { move, step } = this.turning;
    const { axis, layers, quarters } = TURNS[move[0] as MoveFamily];
    const amount = move[1] === '2' ? 2 : move[1] === "'" ? -1 : 1;
    this.turning.progress += (delta * this.speed) / (QUARTER_TURN_SECONDS * (amount === 2 ? 1.5 : 1));
    if (this.turning.progress >= 1) {
      this.cube = applyMove(this.cube, move);
      this.index += step;
      this.rest = PAUSE_SECONDS;
      this.turning = null;
      this.paint();
      return;
    }
    const t = this.turning.progress;
    const angle = (-quarters * amount * Math.PI * (t * t * (3 - 2 * t))) / 2;
    const around = new THREE.Vector3(axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0);
    const turn = new THREE.Quaternion().setFromAxisAngle(around, angle);
    for (const { group, home } of this.rig.cubies) {
      if (!(layers as readonly number[]).includes(home[axis])) continue;
      group.position.copy(home).applyQuaternion(turn);
      group.quaternion.copy(turn);
    }
  }
  stats() {
    const sorted = [...this.frames].sort((a, b) => a - b);
    if (!sorted.length) return 'no frames yet';
    const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length;
    const late = sorted.filter((ms) => ms > 20).length;
    return `${(1000 / mean).toFixed(0)} fps · p95 ${sorted[Math.floor(sorted.length * 0.95)].toFixed(1)} ms · worst ${sorted.at(-1)!.toFixed(0)} ms · ${((late / sorted.length) * 100).toFixed(1)}% over 20 ms`;
  }
}

// Timed before anything else uses the solver, so the first-use costs are real.
function timeColdStart() {
  const time = (work: () => void) => {
    const start = performance.now();
    work();
    return performance.now() - start;
  };
  const table = time(() => crossDistances());
  const first = time(() => solveCFOP(applyMoves(SOLVED, randomScramble())));
  const runs = Array.from({ length: 50 }, () => {
    const cube = applyMoves(SOLVED, randomScramble());
    return time(() => solveCFOP(cube));
  });
  const mean = runs.reduce((a, b) => a + b, 0) / runs.length;
  const result = `Cross table ${table.toFixed(0)} ms · first solve ${first.toFixed(0)} ms · then ${mean.toFixed(1)} ms avg, ${Math.max(...runs).toFixed(0)} ms worst`;
  console.log('[prototype]', result);
  return result;
}

function Scene({ player }: { player: Player }) {
  useFrame((state, delta) => {
    // expo-gl queues frames without limit, so a slow GL thread falls behind unseen. getError
    // waits for the previous frame to finish, which makes the frame times below real.
    state.gl.getContext().getError();
    player.frame(delta);
  });
  return (
    <>
      <ambientLight intensity={1.6} />
      <directionalLight position={[3, 5, 6]} intensity={2} />
      <primitive object={player.rig.root} />
    </>
  );
}

export default function PrototypeCube() {
  'use no memo'; // The player changes outside React on purpose.
  const [timing] = useState(timeColdStart);
  const [player] = useState(() => new Player());
  const [view, setView] = useState({ index: 0, stats: '', playing: true });
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    let ticks = 0;
    const timer = setInterval(() => {
      const stats = player.stats();
      setView({ index: player.index, stats, playing: player.playing });
      if (++ticks % 20 === 0) console.log('[prototype]', stats);
    }, 250);
    return () => clearInterval(timer);
  }, [player]);

  const pan = Gesture.Pan().runOnJS(true).onChange((e) => player.spin(e.changeX, e.changeY));
  const button = (label: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Text style={styles.text}>{`PROTOTYPE · ${__DEV__ ? 'DEBUG BUILD, timings not meaningful' : 'release'}`}</Text>
      <Text style={styles.text}>{timing}</Text>
      <Text style={styles.text}>{view.stats}</Text>
      <GestureDetector gesture={pan}>
        <View style={styles.canvas}>
          <Canvas flat camera={{ position: [0, 0, 8.5], fov: 40, near: 4, far: 14 }}>
            <Scene player={player} />
          </Canvas>
        </View>
      </GestureDetector>
      <Text style={styles.moves}>
        {player.moves.slice(Math.max(0, view.index - 3), view.index).join(' ')}{' '}
        <Text style={styles.current}>{player.moves[view.index] ?? 'solved'}</Text>{' '}
        {player.moves.slice(view.index + 1, view.index + 5).join(' ')}
      </Text>
      <Text style={styles.text}>{`Move ${view.index} of ${player.moves.length}`}</Text>
      <View style={styles.row}>
        {button('Back', () => { player.playing = false; player.go(-1); })}
        {button(view.playing ? 'Pause' : 'Play', () => { player.playing = !player.playing; })}
        {button('Next', () => { player.playing = false; player.go(1); })}
        {button(`${speed}×`, () => {
          const next = speed === 2 ? 0.5 : speed * 2;
          player.speed = next;
          setSpeed(next);
        })}
      </View>
      <View style={styles.row}>
        {button('Refocus', () => { player.refocusing = true; })}
        {button('New scramble', () => player.scramble())}
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#20242c', padding: 12, paddingTop: 120, paddingBottom: 40, gap: 6 },
  canvas: { flex: 1 },
  text: { color: '#c8ced8', fontSize: 12, textAlign: 'center' },
  moves: { color: '#8b93a1', fontSize: 24, textAlign: 'center', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  current: { color: '#fff', fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  button: { backgroundColor: '#3a4150', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
