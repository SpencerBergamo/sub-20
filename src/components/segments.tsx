import { useTheme } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

type SegmentsProps = {
  options: readonly { label: string; disabled?: boolean }[];
  selected: string;
  onSelect: (label: string) => void;
};

/** A row of choices of which one is on. */
export function Segments({ options, selected, onSelect }: SegmentsProps) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        padding: 3,
        borderRadius: 12,
        borderCurve: 'continuous',
        backgroundColor: colors.border,
      }}
    >
      {options.map(({ label, disabled = false }) => {
        const isSelected = label === selected;
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected, disabled }}
            disabled={disabled}
            onPress={() => onSelect(label)}
            style={{
              flex: 1,
              minHeight: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 10,
              borderCurve: 'continuous',
              backgroundColor: isSelected ? colors.card : 'transparent',
              opacity: disabled ? 0.35 : 1,
            }}
          >
            <Text
              style={{ color: colors.text, fontSize: 16, fontWeight: isSelected ? '700' : '500' }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
