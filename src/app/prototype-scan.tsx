/**
 * PROTOTYPE, throwaway. Questions:
 *  1. Does live sampling tell the six colours apart on a real cube, red and orange above all?
 *  2. Does automatic capture fire when it should, and only then?
 *  3. Is it easy to see which sides are left?
 * Confirming a Scan logs the measured colours with the right answers, for tuning.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {
  Camera, useCameraDevice, useCameraPermission, useFrameOutput, type CameraRef, type Frame,
} from 'react-native-vision-camera';
import { scheduleOnRN } from 'react-native-worklets';

import { checkSolvable, type SolvableProblem } from '@/cube/solvable';
import { COLOURS, type ColourName } from '@/cube/colours';
import { CENTRE_STICKERS } from '@/cube/stickers';
import { colourDistance, type RGB } from '@/scan/colour';
import { nameCentres, readScan } from '@/scan/read-scan';
import { solutionMoves, solveCFOP } from '@/solver/cfop';

// Tune these while watching the readout.
const GUIDE = 0.72; // guide square as a share of the frame's short side
const STEADY_READINGS = 6; // about 10 readings arrive a second
const MAX_DRIFT = 5; // colour distance a cell may move between readings
const MAX_ROUGHNESS = 14; // brightness spread allowed inside one sticker
const MIN_GAPS = 9; // of the 12 lines between stickers, how many must be visible
const GAP_CONTRAST = 14; // brightness step that counts as a line
const NEW_CENTRE = 9; // distance from every centre already captured

type Reading = { colours: number[][]; roughness: number[]; gaps: number; info: string };

/** Reads the middle of each cell, and looks for the lines between cells. */
function readGrid(frame: Frame): Reading {
  'worklet';
  const data = new Uint8Array(frame.getPixelBuffer());
  const { width, height, bytesPerRow } = frame;
  const red = frame.pixelFormat === 'rgb-bgra-8-bit' ? 2 : 0;
  const cell = (Math.min(width, height) * GUIDE) / 3;
  const pixel = (x: number, y: number) => {
    'worklet';
    const i = Math.round(height / 2 + y * cell) * bytesPerRow + Math.round(width / 2 + x * cell) * 4;
    return [data[i + red], data[i + 1], data[i + 2 - red]];
  };
  const bright = (p: number[]) => {
    'worklet';
    return 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2];
  };
  const colours: number[][] = [];
  const roughness: number[] = [];
  for (let i = 0; i < 9; i++) {
    const points: number[][] = [];
    for (let j = 0; j < 49; j++) {
      const dx = (j % 7) - 3, dy = Math.floor(j / 7) - 3;
      // Centres often carry a logo, so read those round the rim instead.
      const reach = i === 4 ? 0.34 / Math.max(1, Math.abs(dx), Math.abs(dy)) : 0.07;
      if (i === 4 && dx === 0 && dy === 0) continue;
      points.push(pixel((i % 3) - 1 + dx * reach, Math.floor(i / 3) - 1 + dy * reach));
    }
    // The median ignores glare spots and logos better than the average does.
    colours.push([0, 1, 2].map((c) => {
      'worklet';
      return points.map((p) => p[c]).sort((a, b) => a - b)[24];
    }));
    const levels = points.map(bright).sort((a, b) => a - b);
    roughness.push(levels[40] - levels[8]);
  }
  let gaps = 0;
  for (let line = 0; line < 12; line++) {
    const across = line < 6;
    const edge = (line % 2) - 0.5;
    const along = Math.floor((line % 6) / 2) - 1;
    let low = 255, high = 0;
    for (let s = -5; s <= 5; s++) {
      const at = edge + s * 0.035;
      const level = bright(across ? pixel(at, along) : pixel(along, at));
      low = Math.min(low, level);
      high = Math.max(high, level);
    }
    if (high - low > GAP_CONTRAST) gaps++;
  }
  return { colours, roughness, gaps, info: `${width}×${height} ${frame.pixelFormat} ${frame.orientation}` };
}

const css = (rgb: readonly number[]) => `rgb(${rgb.map(Math.round).join(',')})`;

function explain(problem: SolvableProblem): string {
  switch (problem.kind) {
    case 'repeated-centre': return 'Two centres read as the same colour. Scan again.';
    case 'colour-count': return 'Some colours appear more or less than nine times.';
    case 'impossible-piece': return 'The outlined pieces do not exist on a real cube. Check their colours.';
    case 'duplicate-piece': return 'The outlined pieces appear twice. Check their colours.';
    case 'twisted-corner': return 'One corner is misread, or twisted on the cube itself.';
    case 'flipped-edge': return 'One edge is misread, or flipped on the cube itself.';
    case 'swapped-pieces': return 'Two pieces look swapped. Check for a misread.';
  }
}

export default function PrototypeScan() {
  'use no memo';
  const { width } = useWindowDimensions();
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const camera = useRef<CameraRef>(null);
  const [live, setLive] = useState<Reading & { steady: number; blocked: string }>();
  const [captured, setCaptured] = useState<RGB[][]>([]);
  const [session, setSession] = useState(0);
  const [lock, setLock] = useState(true);
  const state = useRef({ captured: [] as RGB[][], last: undefined as Reading | undefined, steady: 0, lock: true });

  const capture = useCallback((reading: Reading) => {
    const s = state.current;
    if (s.captured.length >= 6) return;
    s.captured = [...s.captured, reading.colours as unknown as RGB[]];
    s.steady = 0;
    setCaptured(s.captured);
    console.log('[scan] captured', s.captured.length, reading.info, JSON.stringify(reading.colours));
    if (s.captured.length === 1 && s.lock) {
      const controller = camera.current?.controller;
      Promise.all([controller?.lockCurrentExposure(), controller?.lockCurrentWhiteBalance()])
        .then(() => console.log('[scan] exposure and white balance locked'))
        .catch((error) => console.log('[scan] lock failed', String(error)));
    }
  }, []);

  const onReading = useCallback((reading: Reading) => {
    const s = state.current;
    if (s.captured.length >= 6) return;
    const rgb = reading.colours as unknown as RGB[];
    const drift = s.last
      ? Math.max(...rgb.map((c, i) => colourDistance(c, s.last!.colours[i] as unknown as RGB)))
      : Infinity;
    const repeat = s.captured.findIndex((face) => colourDistance(face[4], rgb[4]) <= NEW_CENTRE);
    const blocked =
      reading.gaps < MIN_GAPS ? 'Line the cube up with the grid'
      : reading.roughness.filter((r) => r > MAX_ROUGHNESS).length > 1 ? 'Move closer, or avoid glare'
      : repeat >= 0 ? `The ${nameCentres(s.captured.map((face) => face[4]))[repeat]} side is done. Show another`
      : drift > MAX_DRIFT ? 'Hold still' : '';
    s.steady = blocked ? 0 : s.steady + 1;
    s.last = reading;
    setLive({ ...reading, steady: s.steady, blocked });
    if (s.steady >= STEADY_READINGS) capture(reading);
  }, [capture]);

  const onFrame = useCallback((frame: Frame) => {
    'worklet';
    const memory = globalThis as unknown as { scanFrames?: number };
    memory.scanFrames = (memory.scanFrames ?? 0) + 1;
    try {
      if (memory.scanFrames % 3 === 0) scheduleOnRN(onReading, readGrid(frame));
    } finally {
      frame.dispose();
    }
  }, [onReading]);
  const output = useFrameOutput({ pixelFormat: 'rgb', enablePhysicalBufferRotation: true, onFrame, onFrameDropped: () => {} });

  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission, requestPermission]);

  const restart = () => {
    state.current = { captured: [], last: undefined, steady: 0, lock };
    setCaptured([]);
    setSession(session + 1); // a new camera also clears the locks
  };

  if (captured.length === 6) return <Review captured={captured} onRestart={restart} />;
  if (!hasPermission) return <Message text="Camera access is needed. Allow it in Settings." />;
  if (!device) return <Message text="No camera here. The simulator has none." />;

  const guide = width * GUIDE;
  const done = nameCentres(captured.map((face) => face[4]));
  return (
    <View style={styles.screen}>
      <Text style={styles.cue}>{captured.length ? 'Show any side that is not ticked' : 'Hold any side to the camera'}</Text>
      <View style={styles.row}>
        {(Object.keys(COLOURS) as ColourName[]).map((name) => (
          <View key={name} accessibilityLabel={`${name} side ${done.includes(name) ? 'scanned' : 'not scanned'}`}
            style={[styles.mark, { backgroundColor: COLOURS[name] }, done.includes(name) && styles.markDone]}>
            {done.includes(name) && <Text style={styles.tick}>✓</Text>}
          </View>
        ))}
      </View>
      <View style={{ width, height: width, overflow: 'hidden' }}>
        <Camera key={session} ref={camera} style={StyleSheet.absoluteFill} device={device} isActive resizeMode="cover"
          outputs={[output]} constraints={[{ fps: 30 }]} />
        <View pointerEvents="none" style={[styles.grid, { width: guide, height: guide, left: (width - guide) / 2, top: (width - guide) / 2, borderColor: live?.steady ? '#3ddc84' : '#fff' }]}>
          {Array.from({ length: 9 }, (_, i) => (
            <View key={i} style={styles.cell}>
              <View style={[styles.dot, live && { backgroundColor: css(live.colours[i]) }]} />
            </View>
          ))}
        </View>
      </View>
      <Text style={styles.status}>{live?.blocked || 'Hold still…'}</Text>
      <Text style={styles.small}>
        {live ? `lines ${live.gaps}/12 · roughest ${Math.max(...live.roughness).toFixed(0)} · steady ${live.steady}/${STEADY_READINGS}\n${live.info}` : 'Waiting for the camera'}
      </Text>
      <View style={styles.row}>
        <Button label="Capture now" onPress={() => state.current.last && capture(state.current.last)} />
        <Button label="Start again" onPress={restart} />
      </View>
      <Button label={`Lock light after first face: ${lock ? 'on' : 'off'}`} onPress={() => { state.current.lock = !lock; setLock(!lock); }} />
    </View>
  );
}

/** Where each face sits on the Net, in columns and rows of faces. */
const NET = [[1, 0], [2, 1], [1, 1], [1, 2], [0, 1], [3, 1]];

function Review({ captured, onRestart }: { captured: RGB[][]; onRestart: () => void }) {
  'use no memo';
  const { width } = useWindowDimensions();
  const [{ colours: guess, ambiguous }] = useState(() => readScan(captured));
  const [colours, setColours] = useState(guess);
  const [brush, setBrush] = useState<ColourName>('white');
  const [note, setNote] = useState('');

  const result = checkSolvable(colours);
  const suspects = !result.solvable && 'suspects' in result.problem ? result.problem.suspects : [];
  const fixes = colours.filter((c, i) => c !== guess[i]).length;
  const size = (width - 24) / 12;

  const confirm = () => {
    console.log('[scan] confirmed', JSON.stringify({ fixes, solvable: result.solvable, captured, truth: colours }));
    if (result.solvable) {
      const moves = solutionMoves(solveCFOP(result.cube));
      setNote(`Logged, ${fixes} fixed by hand.\n\n${moves.length} Moves: ${moves.join(' ')}`);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ gap: 14 }}>
      <Text style={styles.cue}>Hold white on top, green facing you, and compare</Text>
      <Text style={styles.small}>Pick a colour, then tap a sticker to fix it.</Text>
      <View style={{ width: size * 12, height: size * 9 }}>
        {colours.map((colour, i) => {
          const [column, row] = NET[Math.floor(i / 9)];
          const centre = CENTRE_STICKERS.includes(i);
          return (
            <Pressable key={i} disabled={centre}
              onPress={() => { setNote(''); setColours(colours.map((c, j) => (j === i ? brush : c))); }}
              style={{
                position: 'absolute', width: size - 2, height: size - 2, borderRadius: 4,
                left: (column * 3 + (i % 3)) * size, top: (row * 3 + Math.floor((i % 9) / 3)) * size,
                backgroundColor: COLOURS[colour],
                borderWidth: suspects.includes(i) ? 3 : 0, borderColor: '#ff3bd4',
              }} />
          );
        })}
      </View>
      <View style={styles.row}>
        {(Object.keys(COLOURS) as ColourName[]).map((name) => (
          <Pressable key={name} onPress={() => setBrush(name)}
            style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: COLOURS[name], borderWidth: brush === name ? 5 : 0, borderColor: '#3ddc84' }} />
        ))}
      </View>
      <Text style={styles.status}>{result.solvable ? (ambiguous ? 'More than one cube fits this scan. Check every sticker.' : 'Solvable. Does it match your cube?') : explain(result.problem)}</Text>
      <View style={styles.row}>
        <Button label="It matches" onPress={confirm} />
        <Button label="Scan again" onPress={onRestart} />
      </View>
      <Text style={styles.small}>{note}</Text>
    </ScrollView>
  );
}

const Message = ({ text }: { text: string }) => (
  <View style={styles.screen}><Text style={styles.cue}>{text}</Text></View>
);
const Button = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable onPress={onPress} style={styles.button}><Text style={styles.buttonText}>{label}</Text></Pressable>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#20242c', paddingTop: 116, gap: 10 },
  cue: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center', paddingHorizontal: 12 },
  status: { color: '#3ddc84', fontSize: 18, fontWeight: '600', textAlign: 'center', paddingHorizontal: 12 },
  small: { color: '#c8ced8', fontSize: 13, textAlign: 'center', paddingHorizontal: 12 },
  grid: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap', borderWidth: 3, borderRadius: 6 },
  cell: { width: '33.33%', height: '33.33%', borderWidth: 1, borderColor: '#fff8', alignItems: 'center', justifyContent: 'center' },
  mark: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  markDone: { opacity: 0.55, borderWidth: 3, borderColor: '#3ddc84' },
  tick: { color: '#000', fontSize: 26, fontWeight: '900' },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#fff' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  button: { backgroundColor: '#3a4150', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, alignSelf: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
