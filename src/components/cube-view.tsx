/* eslint-disable react/no-unknown-property -- three.js elements, not DOM ones */
import { Canvas, useFrame } from '@react-three/fiber/native';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import type { Cube } from '@/cube/cube';
import type { Playback } from '@/walkthrough/playback';

import type { CubeRig } from './cube-rig';

/** Close enough to fill the view, far enough that a turning corner stays inside it. */
const CAMERA_DISTANCE = 8.5;

type CubeViewProps = {
  rig: CubeRig;
  playback: Playback;
  /** The stickers to keep bright while the others dim, or null to show all. */
  highlighted: ReadonlySet<number> | null;
};

/** The 3D cube, following a Playback. Dragging spins the view. */
export function CubeView({ rig, playback, highlighted }: CubeViewProps) {
  const drag = Gesture.Pan()
    .runOnJS(true)
    .onChange(({ changeX, changeY }) => rig.spin(changeX, changeY));

  return (
    <GestureDetector gesture={drag}>
      <View style={{ flex: 1 }} accessible accessibilityLabel="3D cube. Drag to look around it.">
        <Canvas flat camera={{ position: [0, 0, CAMERA_DISTANCE], fov: 40, near: 4, far: 24 }}>
          <ambientLight intensity={2.4} />
          <directionalLight position={[2, 4, 8]} intensity={1} />
          <primitive object={rig.root} />
          <Animate rig={rig} playback={playback} highlighted={highlighted} />
        </Canvas>
      </View>
    </GestureDetector>
  );
}

function Animate({ rig, playback, highlighted }: CubeViewProps) {
  const painted = useRef<{ cube: Cube; highlighted: ReadonlySet<number> | null } | null>(null);

  useEffect(() => {
    painted.current = null;
  }, [rig, playback]);

  useFrame(({ gl, camera, size }, delta) => {
    // The field of view is vertical, so step back when the view is taller than it is wide.
    camera.position.setZ(CAMERA_DISTANCE / Math.min(1, size.width / size.height));

    // expo-gl queues frames without limit. Waiting for the last one keeps a slow phone
    // from falling further and further behind.
    gl.getContext().getError();
    // After a stall, such as returning to the app, carry on rather than leap ahead.
    const seconds = Math.min(delta, 0.1);
    playback.tick(seconds);
    rig.tick(seconds);

    const { cube, turning } = playback;
    if (painted.current?.cube !== cube || painted.current.highlighted !== highlighted) {
      rig.paint(cube, highlighted);
      painted.current = { cube, highlighted };
    }
    if (turning) rig.turn(turning.move, turning.progress);
  });
  return null;
}
