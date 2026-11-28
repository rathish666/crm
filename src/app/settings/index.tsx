import Constants from 'expo-constants';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useShops } from '@/hooks/use-shops';
import { layout, palette, radius, space } from '@/theme/tokens';

export default function SettingsScreen() {
  const { shops } = useShops();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Text style={styles.subtitle}>About this app and your data</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Data</Text>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Shops saved</Text>
              <Text style={styles.rowValue}>{shops.length}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Storage</Text>
              <Text style={styles.rowValue}>SQLite · on device</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Sync</Text>
              <Text style={styles.rowValue}>Off</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Privacy</Text>
            <Text style={styles.body}>
              Everything you enter stays on this device. There is no account, no cloud sync and no
              analytics. If you uninstall the app, the database is deleted with it.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>About</Text>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>App</Text>
              <Text style={styles.rowValue}>Shop CRM</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Version</Text>
              <Text style={styles.rowValue}>{version}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingBottom: space.xxl,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: space.lg,
  },
  header: {
    paddingTop: space.xl,
    paddingBottom: space.lg,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: palette.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: palette.textMuted,
    marginTop: 2,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: space.lg,
    marginBottom: space.md,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: palette.textFaint,
    marginBottom: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  rowLabel: {
    fontSize: 15,
    color: palette.text,
  },
  rowValue: {
    fontSize: 14,
    color: palette.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: palette.border,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    color: palette.textMuted,
  },
});
