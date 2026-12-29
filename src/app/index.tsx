import { useRouter, useTheme } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { useSavedWalkthrough } from '@/progress';
import { useSession } from '@/store';

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const canResume = useSavedWalkthrough(({ saved }) => saved !== null);
  const clearNet = useSession((session) => session.clearNet);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, gap: 32 }}
    >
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
          onPress={() => router.push('/scan')}
        />
        <Button
          label="Enter colours by hand"
          onPress={() => {
            clearNet();
            router.push('/net');
          }}
        />
        <Button label="Case Library" onPress={() => router.push('/library')} />
        <Button label="Settings" onPress={() => router.push('/settings')} />
      </View>
    </ScrollView>
  );
}
