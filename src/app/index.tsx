import { useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>sub-20</Text>
      <Text style={[styles.body, { color: colors.text }]}>
        Learn CFOP, Roux and ZZ on your own cube.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 24,
  },
  title: {
    fontSize: 40,
    fontWeight: '700',
  },
  body: {
    fontSize: 17,
    textAlign: 'center',
  },
});
