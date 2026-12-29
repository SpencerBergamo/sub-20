import { useTheme } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useMarks, type Mark } from '@/progress';

const MARKS: { mark: Mark; label: string }[] = [
  { mark: 'learning', label: 'Learning' },
  { mark: 'learned', label: 'Learned' },
];

/** Marks a Case as learning or learned. Pressing the current mark removes it. */
export function MarkButtons({ caseName }: { caseName: string }) {
  const { colors } = useTheme();
  const current = useMarks(({ marks }) => marks[caseName]);
  const setMark = useMarks((state) => state.setMark);
  return (
    <View style={{ gap: 6 }}>
      {MARKS.map(({ mark, label }) => {
        const selected = mark === current;
        return (
          <Pressable
            key={mark}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${caseName}`}
            accessibilityState={{ selected }}
            hitSlop={{ left: 8, right: 8 }}
            onPress={() => setMark(caseName, selected ? undefined : mark)}
            style={{
              minHeight: 40,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: selected ? colors.primary : colors.border,
              backgroundColor: selected ? colors.primary : colors.card,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{ color: selected ? '#fff' : colors.text, fontSize: 15, fontWeight: '600' }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
