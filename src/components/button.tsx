import { useTheme } from 'expo-router';
import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** `primary` is the main action on a screen. */
  kind?: 'primary' | 'plain';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, kind = 'plain', disabled = false, style }: ButtonProps) {
  const { colors } = useTheme();
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 48,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius: 14,
          borderCurve: 'continuous',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: primary ? colors.primary : colors.card,
          borderWidth: primary ? 0 : 1,
          borderColor: colors.border,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ color: primary ? '#fff' : colors.text, fontSize: 17, fontWeight: '600' }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
