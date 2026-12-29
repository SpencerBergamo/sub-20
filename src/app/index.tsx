import { Link, useTheme } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>sub-20</Text>
      <Text style={[styles.body, { color: colors.text }]}>
        Learn CFOP, Roux and ZZ on your own cube.
      </Text>
      <Link href="/prototype-cube" style={{ color: colors.primary, fontSize: 17, padding: 12 }}>
        3D cube prototype
      </Link>
      <Link href="/prototype-scan" style={{ color: colors.primary, fontSize: 17, padding: 12 }}>
        Scanning prototype
      </Link>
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
