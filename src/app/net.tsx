import { useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/button';
import { NetView } from '@/components/net-view';
import { COLOURS, SCHEME, type ColourName } from '@/cube/colours';
import { checkNet } from '@/scan/net';
import { useSession } from '@/store';

export default function NetScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const { net, ambiguous, setNet, confirmCube } = useSession();
  const [brush, setBrush] = useState<ColourName>('white');

  const check = checkNet(net);
  const message = !check.cube
    ? check.message
    : ambiguous
      ? 'More than one cube fits this scan. Check every sticker against yours.'
      : 'This cube can be solved. Check that it matches yours.';

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, gap: 20 }}
    >
      <Text style={{ color: colors.text, fontSize: 17, textAlign: 'center' }}>
        Hold your cube with {SCHEME.U} on top and {SCHEME.F} facing you. To change a sticker, pick a
        colour, then tap the sticker.
      </Text>
      <NetView
        net={net}
        width={Math.min(width - 32, 560)}
        suspects={check.cube ? [] : check.suspects}
        onPressSticker={(sticker) =>
          setNet(
            net.map((colour, i) => (i === sticker ? brush : colour)),
            ambiguous,
          )
        }
      />
      <Palette brush={brush} onPick={setBrush} />
      <Text
        selectable
        accessibilityLiveRegion="polite"
        style={{ color: colors.text, fontSize: 18, fontWeight: '600', textAlign: 'center' }}
      >
        {message}
      </Text>
      <View style={{ gap: 12 }}>
        <Button
          kind="primary"
          label="It matches my cube"
          disabled={!check.cube}
          onPress={() => {
            if (!check.cube) return;
            confirmCube(check.cube);
            router.push('/choose');
          }}
        />
        <Button label="Scan again" onPress={() => router.replace('/scan')} />
      </View>
    </ScrollView>
  );
}

function Palette({ brush, onPick }: { brush: ColourName; onPick: (colour: ColourName) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
      {(Object.keys(COLOURS) as ColourName[]).map((name) => (
        <Pressable
          key={name}
          accessibilityRole="button"
          accessibilityLabel={name}
          accessibilityState={{ selected: name === brush }}
          onPress={() => onPick(name)}
          style={{
            padding: 3,
            borderRadius: 14,
            borderCurve: 'continuous',
            borderWidth: 3,
            borderColor: name === brush ? colors.primary : 'transparent',
          }}
        >
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 9,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: '#0004',
              backgroundColor: COLOURS[name],
            }}
          />
        </Pressable>
      ))}
    </View>
  );
}
