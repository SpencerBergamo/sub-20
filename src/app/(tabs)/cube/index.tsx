import { useIsFocused, useRouter, useTheme } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameOutput,
  type CameraRef,
  type Frame,
} from 'react-native-vision-camera';
import { scheduleOnRN } from 'react-native-worklets';

import { Button } from '@/components/button';
import { ColourMarks } from '@/components/colour-marks';
import { capture, NOTHING_CAPTURED, takeSample, type CaptureState } from '@/scan/face-capture';
import { readScan } from '@/scan/read-scan';
import { GUIDE_SHARE, sampleGrid, type GridSample } from '@/scan/sample-grid';
import { useSession } from '@/store';

/** Reading every third frame of 30 a second is plenty, and leaves the phone cool. */
const FRAMES_PER_SAMPLE = 3;

export default function ScanScreen() {
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const enterByHand = useEnterByHand();

  useEffect(() => {
    // Tabs load before they are opened, so wait until the user is really here.
    if (isFocused && canRequestPermission) requestPermission();
  }, [isFocused, canRequestPermission, requestPermission]);

  if (!hasPermission) {
    return (
      <Notice text="sub-20 needs the camera to scan your cube. Pictures never leave your phone.">
        {!canRequestPermission && (
          <Button kind="primary" label="Open Settings" onPress={() => Linking.openSettings()} />
        )}
        <Button label="Enter colours by hand" onPress={enterByHand} />
      </Notice>
    );
  }
  if (!device) {
    return (
      <Notice text="No camera was found on this device.">
        <Button kind="primary" label="Enter colours by hand" onPress={enterByHand} />
      </Notice>
    );
  }
  // Leaving this screen releases the camera, and coming back starts a new Scan.
  return isFocused ? <Scanner device={device} /> : null;
}

/** Opens the Net with only its centres filled in. */
function useEnterByHand() {
  const router = useRouter();
  const clearNet = useSession((session) => session.clearNet);
  return () => {
    clearNet();
    router.push('/cube/net');
  };
}

function Scanner({ device }: { device: NonNullable<ReturnType<typeof useCameraDevice>> }) {
  const router = useRouter();
  const { colors } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const setNet = useSession((session) => session.setNet);
  const enterByHand = useEnterByHand();

  const camera = useRef<CameraRef>(null);
  const latest = useRef<{ state: CaptureState; sample?: GridSample }>({ state: NOTHING_CAPTURED });
  const [state, setState] = useState(NOTHING_CAPTURED);
  const [cameraKey, setCameraKey] = useState(0);

  const advance = useCallback(
    (next: CaptureState) => {
      const before = latest.current.state.captured.length;
      latest.current.state = next;
      setState(next);
      if (next.captured.length === before) return;
      if (next.captured.length === 1) {
        // Otherwise the camera re-balances for each face and shifts its colours.
        const controller = camera.current?.controller;
        Promise.all([
          controller?.lockCurrentExposure(),
          controller?.lockCurrentWhiteBalance(),
        ]).catch(() => {
          // Some cameras cannot lock. Scanning still works, only less reliably.
        });
      }
      if (next.captured.length === 6) {
        const { colours, ambiguous } = readScan(next.captured);
        setNet(colours, ambiguous);
        router.push('/cube/net');
      }
    },
    [router, setNet],
  );

  const onSample = useCallback(
    (sample: GridSample) => {
      const { state: current, sample: previous } = latest.current;
      if (current.captured.length === 6) return;
      latest.current.sample = sample;
      advance(takeSample(current, sample, previous));
    },
    [advance],
  );

  const onFrame = useCallback(
    (frame: Frame) => {
      'worklet';
      const counter = globalThis as unknown as { scanFrames?: number };
      counter.scanFrames = (counter.scanFrames ?? 0) + 1;
      try {
        if (counter.scanFrames % FRAMES_PER_SAMPLE === 0) scheduleOnRN(onSample, sampleGrid(frame));
      } finally {
        frame.dispose();
      }
    },
    [onSample],
  );
  const output = useFrameOutput({
    pixelFormat: 'rgb',
    enablePhysicalBufferRotation: true,
    onFrame,
    onFrameDropped: ignoreDroppedFrame,
  });

  const captureNow = () => {
    const { state: current, sample } = latest.current;
    if (sample && current.captured.length < 6) advance(capture(current, sample));
  };
  const startAgain = () => {
    latest.current = { state: NOTHING_CAPTURED };
    setState(NOTHING_CAPTURED);
    setCameraKey((key) => key + 1); // a fresh camera also clears the locks
  };

  const size = Math.min(screenWidth, screenHeight * 0.45);
  const guide = size * GUIDE_SHARE;
  return (
    <View
      style={{
        flex: 1,
        paddingTop: headerHeight + 12,
        paddingBottom: insets.bottom + 12,
        gap: 16,
        justifyContent: 'space-between',
      }}
    >
      <ColourMarks done={state.done} />
      <View style={{ width: size, height: size, alignSelf: 'center', overflow: 'hidden' }}>
        <Camera
          key={cameraKey}
          ref={camera}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive
          resizeMode="cover"
          outputs={[output]}
          constraints={CAMERA_CONSTRAINTS}
        />
        <Guide size={guide} offset={(size - guide) / 2} steady={state.steady > 0} />
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={{
          color: colors.text,
          fontSize: 20,
          fontWeight: '600',
          textAlign: 'center',
          padding: 8,
        }}
      >
        {state.hint}
      </Text>
      <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16 }}>
        <Button style={{ flex: 1 }} label="Start again" onPress={startAgain} />
        <Button style={{ flex: 1 }} label="By hand" onPress={enterByHand} />
        <Button style={{ flex: 1 }} label="Capture" onPress={captureNow} />
      </View>
    </View>
  );
}

const CAMERA_CONSTRAINTS = [{ fps: 30 }];
const ignoreDroppedFrame = () => {};

/** The 3×3 grid to line the cube up with. Turns green while the reading is steady. */
function Guide({ size, offset, steady }: { size: number; offset: number; steady: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: offset,
        top: offset,
        width: size,
        height: size,
        flexDirection: 'row',
        flexWrap: 'wrap',
        borderWidth: 3,
        borderRadius: 8,
        borderColor: steady ? '#3ddc84' : '#fff',
      }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <View
          key={i}
          style={{ width: '33.33%', height: '33.33%', borderWidth: 1, borderColor: '#fff9' }}
        />
      ))}
    </View>
  );
}

function Notice({ text, children }: { text: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}>
      <Text style={{ color: colors.text, fontSize: 18, textAlign: 'center' }}>{text}</Text>
      {children}
    </View>
  );
}
