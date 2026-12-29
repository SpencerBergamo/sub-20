import { useRouter, useTheme } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { useSession } from '@/store';

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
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
        <Button kind="primary" label="Scan a cube" onPress={() => router.push('/scan')} />
        <Button
          label="Enter colours by hand"
          onPress={() => {
            clearNet();
            router.push('/net');
          }}
        />
        <Button label="Settings" onPress={() => router.push('/settings')} />
      </View>
    </ScrollView>
  );
}
