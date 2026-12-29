import { useRouter, useTheme } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { CaseCard } from '@/components/case-card';
import { CASE_SETS, caseNames, openCase } from '@/library/library';
import { useMarks, useSavedWalkthrough } from '@/progress';
import { useSettings } from '@/settings';

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const canResume = useSavedWalkthrough(({ saved }) => saved !== null);
  const startingColour = useSettings((settings) => settings.startingColour);
  const marks = useMarks((state) => state.marks);
  const learning = CASE_SETS.flatMap(caseNames)
    .filter((name) => marks[name] === 'learning')
    .map((name) => openCase(name, startingColour)!);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingVertical: 24, gap: 32 }}
    >
      <View style={{ paddingHorizontal: 16, gap: 24 }}>
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700', textAlign: 'center' }}>
          Learn CFOP on your own cube
        </Text>
        <View style={{ gap: 12 }}>
          {canResume && (
            <Button
              kind="primary"
              label="Resume Walkthrough"
              onPress={() => router.push('/walkthrough?resume=1')}
            />
          )}
          <Button
            kind={canResume ? 'plain' : 'primary'}
            label="Scan a cube"
            onPress={() => router.navigate('/cube')}
          />
        </View>
      </View>
      <View style={{ gap: 12 }}>
        <Text
          style={{ color: colors.text, fontSize: 20, fontWeight: '700', paddingHorizontal: 16 }}
        >
          Learning
        </Text>
        {learning.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
          >
            {learning.map((item) => (
              <CaseCard key={item.name} item={item} style={{ width: 116 }} />
            ))}
          </ScrollView>
        ) : (
          <Text style={{ color: colors.text, opacity: 0.7, fontSize: 16, paddingHorizontal: 16 }}>
            Mark a Case as Learning, in the Library or a Walkthrough, and it appears here.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
