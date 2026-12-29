import { useRouter, useTheme } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { CornerView } from '@/components/corner-view';
import { Segments } from '@/components/segments';
import { TopView } from '@/components/top-view';
import { CASE_SETS, caseNames, openCase, type CaseSet, type LibraryCase } from '@/library/library';
import { useMarks } from '@/progress';
import { useSettings } from '@/settings';

export default function LibraryScreen() {
  const { colors } = useTheme();
  const [set, setSet] = useState<CaseSet>('F2L');
  const startingColour = useSettings((settings) => settings.startingColour);
  const marks = useMarks((state) => state.marks);
  const cases = useMemo(
    () => caseNames(set).map((name) => openCase(name, startingColour)!),
    [set, startingColour],
  );
  const count = (mark: string) => cases.filter(({ name }) => marks[name] === mark).length;

  return (
    <FlatList
      key={set}
      data={cases}
      numColumns={3}
      keyExtractor={({ name }) => name}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 12, gap: 10 }}
      columnWrapperStyle={{ gap: 10 }}
      ListHeaderComponent={
        <View style={{ gap: 10, paddingBottom: 4 }}>
          <Segments
            options={CASE_SETS.map((label) => ({ label }))}
            selected={set}
            onSelect={(label) => setSet(label as CaseSet)}
          />
          <Text style={{ color: colors.text, opacity: 0.7, fontSize: 15, textAlign: 'center' }}>
            {cases.length} Cases · {count('learning')} learning · {count('learned')} learned
          </Text>
        </View>
      }
      renderItem={({ item }) => <CaseCard item={item} />}
    />
  );
}

function CaseCard({ item }: { item: LibraryCase }) {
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
      style={({ pressed }) => ({
        flex: 1,
        // Keeps the cards of a last row that is not full the same width as the others.
        maxWidth: '32%',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 12,
        borderRadius: 14,
        borderCurve: 'continuous',
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: mark ? colors.primary : colors.border,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Picture cube={item.cube} highlighted={item.highlighted} size={80} />
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '600' }}>{item.name}</Text>
      <Text style={{ color: mark ? colors.primary : colors.text, fontSize: 12 }}>{note}</Text>
    </Pressable>
  );
}
