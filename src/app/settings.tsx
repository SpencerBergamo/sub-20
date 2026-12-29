import { useTheme } from 'expo-router';
import { ScrollView, Switch, Text, View } from 'react-native';

import { useSettings } from '@/settings';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { twoLook, setTwoLook } = useSettings();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, gap: 10 }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: 16,
          borderRadius: 14,
          borderCurve: 'continuous',
          backgroundColor: colors.card,
        }}
      >
        <Text style={{ flex: 1, color: colors.text, fontSize: 17 }}>Two-look OLL and PLL</Text>
        <Switch
          accessibilityLabel="Two-look OLL and PLL"
          value={twoLook}
          onValueChange={setTwoLook}
        />
      </View>
      <Text style={{ color: colors.text, opacity: 0.7, fontSize: 15, paddingHorizontal: 16 }}>
        Solves OLL and PLL in two easier Steps each. You learn 16 Cases instead of 78, but use more
        Moves.
      </Text>
    </ScrollView>
  );
}
