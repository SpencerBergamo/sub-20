import { Stack } from 'expo-router';

export default function CubeLayout() {
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="index" options={{ title: 'Scan' }} />
      <Stack.Screen name="net" options={{ title: 'Check the colours' }} />
      <Stack.Screen name="choose" options={{ title: 'Choose' }} />
    </Stack>
  );
}
