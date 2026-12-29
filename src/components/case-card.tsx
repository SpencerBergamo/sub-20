import { useRouter, useTheme } from 'expo-router';
import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';

import type { LibraryCase } from '@/library/library';
import { useMarks } from '@/progress';

import { CornerView } from './corner-view';
import { TopView } from './top-view';

type CaseCardProps = { item: LibraryCase; style?: StyleProp<ViewStyle> };

/** A Case with its picture and mark. Opens the Case when pressed. */
export function CaseCard({ item, style }: CaseCardProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const mark = useMarks(({ marks }) => marks[item.name]);
  const Picture = item.set === 'F2L' ? CornerView : TopView;
  const note =
    mark === 'learned'
      ? '✓ Learned'
      : mark === 'learning'
        ? 'Learning'
        : item.onlyTwoLook
          ? 'Two-look'
          : ' ';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name} ${note}`}
      onPress={() => router.push({ pathname: '/case', params: { name: item.name } })}
      style={({ pressed }) => [
        {
          alignItems: 'center',
          gap: 6,
          paddingVertical: 12,
          borderRadius: 14,
          borderCurve: 'continuous',
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: mark ? colors.primary : colors.border,
          opacity: pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Picture cube={item.cube} highlighted={item.highlighted} size={80} />
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '600' }}>{item.name}</Text>
      <Text style={{ color: mark ? colors.primary : colors.text, fontSize: 12 }}>{note}</Text>
    </Pressable>
  );
}
