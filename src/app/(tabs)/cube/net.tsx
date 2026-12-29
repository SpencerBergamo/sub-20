import { useRouter, useTheme } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/button';
import { NetView } from '@/components/net-view';
import { Palette } from '@/components/palette';
import type { ColourName } from '@/cube/colours';
import { describeHold, holdFor } from '@/cube/hold';
import { checkNet } from '@/scan/net';
import { useSettings } from '@/settings';
import { useSession } from '@/store';

export default function NetScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const { net, ambiguous, setNet, confirmCube } = useSession();
  const [brush, setBrush] = useState<ColourName>('white');

  const hold = holdFor(useSettings((settings) => settings.startingColour));
  const { top, front } = describeHold(hold);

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
        Hold your cube with {top} on top and {front} facing you. To change a sticker, pick a colour,
        then tap the sticker.
      </Text>
      <NetView
        net={net}
        hold={hold}
        width={Math.min(width - 32, 560)}
        suspects={check.cube ? [] : check.suspects}
        onPressSticker={(sticker) =>
          setNet(
            net.map((colour, i) => (i === sticker ? brush : colour)),
            ambiguous,
          )
        }
      />
      <Palette selected={brush} onPick={setBrush} />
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
            router.push('/cube/choose');
          }}
        />
        <Button label="Scan again" onPress={() => router.dismissTo('/cube')} />
      </View>
    </ScrollView>
  );
}
