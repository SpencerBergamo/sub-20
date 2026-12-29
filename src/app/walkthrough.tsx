import { Redirect, useLocalSearchParams, useRouter, useTheme } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Alert, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { CubeRig } from '@/components/cube-rig';
import { CubeView } from '@/components/cube-view';
import { MarkButtons } from '@/components/mark-buttons';
import { MoveList } from '@/components/move-list';
import { Segments } from '@/components/segments';
import { TopView } from '@/components/top-view';
import { SCHEME } from '@/cube/colours';
import { FACES } from '@/cube/stickers';
import { useSavedWalkthrough } from '@/progress';
import { useSettings } from '@/settings';
import { useSession } from '@/store';
import { moveCue } from '@/walkthrough/move-cue';
import { Playback, SPEEDS, type PlaybackPosition } from '@/walkthrough/playback';
import {
  buildWalkthrough,
  CFOP_PHASES,
  keyStickers,
  stepAt,
  type Walkthrough,
} from '@/walkthrough/walkthrough';

/** Room for the tallest Step: two lines each for the texts and the Moves. */
const PANEL_HEIGHT = 350;

/** Solves the confirmed cube, or with `?resume=1` carries on with the saved Walkthrough. */
export default function WalkthroughScreen() {
  const { resume } = useLocalSearchParams<{ resume?: string }>();
  const cube = useSession((session) => session.cube);
  const twoLook = useSettings((settings) => settings.twoLook);
  const [opened] = useState((): PlayerProps | null => {
    if (resume) {
      const { saved } = useSavedWalkthrough.getState();
      return saved && { walkthrough: saved.walkthrough, resumeAt: saved.position };
    }
    return cube && { walkthrough: buildWalkthrough(cube, { twoLook }) };
  });
  return opened ? <Player {...opened} /> : <Redirect href="/" />;
}

type PlayerProps = { walkthrough: Walkthrough; resumeAt?: PlaybackPosition };

function Player({ walkthrough, resumeAt }: PlayerProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const { cube, moves, steps } = walkthrough;
  const [playback] = useState(
    () =>
      new Playback(
        cube,
        moves,
        steps.flatMap((step) => (step.case ? [step.case.algorithmStart] : [])),
        resumeAt,
      ),
  );
  const [rig] = useState(() => new CubeRig());
  const [started, setStarted] = useState(false);
  const { index, playing, speed, training, recalling } = useSyncExternalStore(
    playback.subscribe,
    playback.getState,
  );

  const { save, clear } = useSavedWalkthrough.getState();
  const finished = index === moves.length;
  useEffect(() => {
    if (!started) return;
    if (finished) clear();
    else save({ walkthrough, position: { index, speed, training } });
  }, [started, finished, walkthrough, index, speed, training, save, clear]);

  const step = steps[stepAt(steps, index)];
  const recalledCase = started && recalling ? step.case : undefined;
  // The cube only changes with the index, so this set stays the same between frames.
  const [highlight, setHighlight] = useState<{ at: number; stickers: ReadonlySet<number> } | null>(
    null,
  );
  if (recalledCase ? highlight?.at !== index : highlight !== null) {
    setHighlight(
      recalledCase
        ? { at: index, stickers: new Set(keyStickers(playback.cube, recalledCase.keyPieces)) }
        : null,
    );
  }

  const goToPhase = (phase: string) => {
    const target = steps.find((candidate) => candidate.phase === phase);
    if (!target || target.phase === step.phase) return;
    Alert.alert(
      `Go to ${phase}?`,
      'Your cube will not match the screen unless you also do the Moves in between.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: `Go to ${phase}`, onPress: () => playback.jumpTo(target.start) },
      ],
    );
  };

  // Whole-cube Moves change the Hold, so when resuming it may not be the first one.
  const [top, front] = [0, 2].map((face) => SCHEME[FACES[playback.cube.centres[face]]]);
  const shownCase =
    started && !finished && !recalling && step.case && index >= step.case.algorithmStart
      ? step.case
      : undefined;

  const text = { color: colors.text, textAlign: 'center' } as const;
  return (
    <View
      style={{
        flex: 1,
        paddingTop: headerHeight + 8,
        paddingBottom: insets.bottom + 8,
        paddingHorizontal: 16,
        gap: 12,
      }}
    >
      <View style={{ minHeight: 46 }}>
        {started && (
          <Segments
            options={CFOP_PHASES.map((phase) => ({
              label: phase,
              disabled: !steps.some((candidate) => candidate.phase === phase),
            }))}
            selected={step.phase}
            onSelect={goToPhase}
          />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <CubeView rig={rig} playback={playback} highlighted={highlight?.stickers ?? null} />
        {recalledCase && highlight && recalledCase.keyPieces.kind !== 'pair' && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: 0 }}>
            <TopView cube={playback.cube} highlighted={highlight.stickers} size={88} />
          </View>
        )}
        {shownCase && (
          <View style={{ position: 'absolute', left: 0, bottom: 0 }}>
            <MarkButtons caseName={shownCase.name} />
          </View>
        )}
        <View style={{ position: 'absolute', right: 0, bottom: 0 }}>
          <Button label="Refocus" onPress={() => rig.refocus()} />
        </View>
      </View>

      {/* A fixed height, because the cube is briefly stretched whenever its view resizes. */}
      <View style={{ minHeight: PANEL_HEIGHT, justifyContent: 'flex-end', gap: 12 }}>
        {moves.length === 0 ? (
          <>
            <Text style={[text, { fontSize: 22, fontWeight: '700' }]}>Already solved</Text>
            <Button kind="primary" label="Scan a cube" onPress={() => router.dismissTo('/')} />
          </>
        ) : !started ? (
          <>
            <Text style={[text, { fontSize: 22, fontWeight: '700' }]}>
              Hold {top} on top, {front} facing you
            </Text>
            <Text style={[text, { fontSize: 16 }]}>
              {resumeAt
                ? `Carry on from Move ${index + 1} of ${moves.length}. Check that your cube matches the one above.`
                : `${moves.length} Moves in ${steps.length} Steps. Keep this Hold until a Move turns the whole cube.`}
            </Text>
            <Segments
              options={[{ label: 'Train' }, { label: 'Watch' }]}
              selected={training ? 'Train' : 'Watch'}
              onSelect={(mode) => playback.setTraining(mode === 'Train')}
            />
            <Text style={[text, { fontSize: 15, opacity: 0.7 }]}>
              {training
                ? 'Pauses at each Case so you can recall it first.'
                : 'Plays straight through.'}
            </Text>
            <Button
              kind="primary"
              label={resumeAt ? 'Continue' : 'Start'}
              onPress={() => setStarted(true)}
            />
          </>
        ) : finished ? (
          <>
            <Text style={[text, { fontSize: 22, fontWeight: '700' }]}>Solved</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button style={{ flex: 1 }} label="Back" onPress={() => playback.back()} />
              <Button style={{ flex: 1 }} label="Restart" onPress={() => playback.restart()} />
            </View>
            <Button
              kind="primary"
              label="Scan another cube"
              onPress={() => router.dismissTo('/')}
            />
          </>
        ) : (
          <>
            {/* Room for two lines each, so that the cube does not shift between Steps. */}
            <View style={{ gap: 4, minHeight: 108 }}>
              <Text style={[text, { fontSize: 20, fontWeight: '700' }]}>
                {step.title}
                {shownCase ? ` · ${shownCase.name}` : ''}
              </Text>
              <Text style={[text, { fontSize: 15, opacity: 0.8 }]}>Look for: {step.lookFor}</Text>
              <Text style={[text, { fontSize: 15, opacity: 0.8 }]}>Goal: {step.goal}</Text>
            </View>
            <MoveList
              moves={moves}
              step={step}
              index={index}
              hideAlgorithm={training && isHidden(index, step, recalling)}
            />
            <Text style={[text, { fontSize: 18, fontWeight: '600' }]}>
              {recalling ? 'Do you know this Case?' : `${moves[index]}: ${moveCue(moves[index])}`}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button
                style={{ flex: 1 }}
                label="Back"
                disabled={index === 0}
                onPress={() => playback.back()}
              />
              {recalling ? (
                <Button
                  style={{ flex: 2 }}
                  kind="primary"
                  label="Reveal"
                  onPress={() => playback.reveal()}
                />
              ) : (
                <>
                  <Button
                    style={{ flex: 1 }}
                    label={playing ? 'Pause' : 'Play'}
                    onPress={() => (playing ? playback.pause() : playback.play())}
                  />
                  <Button
                    style={{ flex: 1 }}
                    kind="primary"
                    label="Next"
                    onPress={() => playback.next()}
                  />
                </>
              )}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button style={{ flex: 1 }} label="Restart" onPress={() => playback.restart()} />
              <Button
                style={{ flex: 1 }}
                label={`Speed ${speed}×`}
                onPress={() =>
                  playback.setSpeed(
                    SPEEDS[(SPEEDS.indexOf(speed as (typeof SPEEDS)[number]) + 1) % SPEEDS.length],
                  )
                }
              />
              <Button
                style={{ flex: 1 }}
                label={training ? 'Train' : 'Watch'}
                onPress={() => playback.setTraining(!training)}
              />
            </View>
          </>
        )}
      </View>
    </View>
  );
}

/** Before its Case is revealed, a Step shows only its setup. */
function isHidden(index: number, step: { case?: { algorithmStart: number } }, recalling: boolean) {
  return step.case !== undefined && (recalling || index < step.case.algorithmStart);
}
