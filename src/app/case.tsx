import { Redirect, Stack, useLocalSearchParams, useTheme } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { CubeRig } from '@/components/cube-rig';
import { CubeView } from '@/components/cube-view';
import { MarkButtons } from '@/components/mark-buttons';
import { MoveList } from '@/components/move-list';
import { SpeedButton } from '@/components/speed-button';
import { describeHold } from '@/cube/hold';
import { openCase, type LibraryCase } from '@/library/library';
import { useSettings } from '@/settings';
import { moveCue } from '@/walkthrough/move-cue';
import { Playback } from '@/walkthrough/playback';

export default function CaseScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const startingColour = useSettings((settings) => settings.startingColour);
  const opened = useMemo(() => openCase(name, startingColour), [name, startingColour]);
  return opened ? <Demo key={name} item={opened} /> : <Redirect href="/library" />;
}

function Demo({ item }: { item: LibraryCase }) {
  const { colors } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { cube, algorithm, setup } = item;
  const [playback] = useState(() => new Playback(cube, algorithm));
  const [rig] = useState(() => new CubeRig());
  const { index, playing, speed } = useSyncExternalStore(playback.subscribe, playback.getState);

  const finished = index === algorithm.length;
  const { top, front } = describeHold(cube);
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
      <Stack.Screen options={{ title: item.name }} />
      <View style={{ flex: 1 }}>
        <CubeView
          rig={rig}
          playback={playback}
          highlighted={index === 0 && !playing ? item.highlighted : null}
        />
        <View style={{ position: 'absolute', left: 0, bottom: 0 }}>
          <MarkButtons caseName={item.name} />
        </View>
        <View style={{ position: 'absolute', right: 0, bottom: 0 }}>
          <Button label="Refocus" onPress={() => rig.refocus()} />
        </View>
      </View>

      {/* A fixed height, because the cube is briefly stretched whenever its view resizes. */}
      <View style={{ minHeight: 350, justifyContent: 'flex-end', gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text style={[text, { fontSize: 15, opacity: 0.8 }]}>
            Setup, from a solved cube with {top} on top and {front} facing you:
          </Text>
          <Text selectable style={[text, { fontSize: 17, fontWeight: '600' }]}>
            {setup.join(' ')}
          </Text>
        </View>
        <Text style={[text, { fontSize: 15, opacity: 0.8 }]}>Algorithm:</Text>
        <MoveList
          moves={algorithm}
          step={{ start: 0, end: algorithm.length }}
          index={index}
          hideAlgorithm={false}
        />
        <Text style={[text, { fontSize: 18, fontWeight: '600' }]}>
          {finished ? 'Done' : `${algorithm[index]}: ${moveCue(algorithm[index])}`}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            style={{ flex: 1 }}
            label="Back"
            disabled={index === 0}
            onPress={() => playback.back()}
          />
          <Button
            style={{ flex: 1 }}
            kind="primary"
            label={playing ? 'Pause' : finished ? 'Replay' : 'Play'}
            onPress={() => {
              if (playing) return playback.pause();
              if (finished) playback.restart();
              playback.play();
            }}
          />
          <Button
            style={{ flex: 1 }}
            label="Next"
            disabled={finished}
            onPress={() => playback.next()}
          />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button style={{ flex: 1 }} label="Restart" onPress={() => playback.restart()} />
          <SpeedButton speed={speed} onChange={(next) => playback.setSpeed(next)} />
        </View>
      </View>
    </View>
  );
}
