import { useTheme } from 'expo-router';
import { Pressable, View } from 'react-native';

import { COLOURS, type ColourName } from '@/cube/colours';

type PaletteProps = { selected: ColourName; onPick: (colour: ColourName) => void };

/** The six colours, to pick one from. */
export function Palette({ selected, onPick }: PaletteProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
      {(Object.keys(COLOURS) as ColourName[]).map((name) => (
        <Pressable
          key={name}
          accessibilityRole="button"
          accessibilityLabel={name}
          accessibilityState={{ selected: name === selected }}
          onPress={() => onPick(name)}
          style={{
            padding: 3,
            borderRadius: 14,
            borderCurve: 'continuous',
            borderWidth: 3,
            borderColor: name === selected ? colors.primary : 'transparent',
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
