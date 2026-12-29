import { Redirect, useRouter, useTheme } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useSettings } from '@/settings';
import { useSession } from '@/store';

const CHOICES = [
  { name: 'CFOP', detail: 'Cross, F2L, OLL, PLL', ready: true },
  { name: 'Roux', detail: 'Coming later', ready: false },
  { name: 'ZZ', detail: 'Coming later', ready: false },
  { name: 'Quick Solve', detail: 'Coming later', ready: false },
];

export default function ChooseScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const cube = useSession((session) => session.cube);
  const twoLook = useSettings((settings) => settings.twoLook);
  if (!cube) return <Redirect href="/cube" />;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, gap: 12 }}
    >
      {CHOICES.map(({ name, detail, ready }) => (
        <Pressable
          key={name}
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready }}
          disabled={!ready}
          onPress={() => router.push('/walkthrough')}
          style={({ pressed }) => ({
            padding: 20,
            borderRadius: 18,
            borderCurve: 'continuous',
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            opacity: !ready ? 0.45 : pressed ? 0.7 : 1,
          })}
        >
          <View style={{ gap: 4 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>{name}</Text>
            <Text style={{ color: colors.text, fontSize: 16, opacity: 0.7 }}>
              {name === 'CFOP' && twoLook ? 'Cross, F2L, Two-look OLL and PLL' : detail}
            </Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
