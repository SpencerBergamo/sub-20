import { useTheme } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { CaseCard } from '@/components/case-card';
import { Segments } from '@/components/segments';
import { CASE_SETS, caseNames, openCase, type CaseSet } from '@/library/library';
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
      // The width limit keeps a last row that is not full in line with the others.
      renderItem={({ item }) => <CaseCard item={item} style={{ flex: 1, maxWidth: '32%' }} />}
    />
  );
}
