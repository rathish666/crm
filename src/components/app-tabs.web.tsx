import { Link, Slot, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, radius, space } from '@/theme/tokens';

const links = [
  { href: '/shops' as const, label: 'Shops' },
  { href: '/search' as const, label: 'Search' },
  { href: '/settings' as const, label: 'Settings' },
];

export default function AppTabs() {
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Slot />
      </View>

      <View style={styles.navWrap}>
        <View style={styles.navigation}>
          <Text style={styles.brand}>Shop CRM</Text>
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link key={href} href={href} asChild>
                <Pressable
                  style={({ pressed }) => [
                    styles.link,
                    active && styles.linkActive,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.linkText, active && styles.linkTextActive]}>{label}</Text>
                </Pressable>
              </Link>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    flex: 1,
  },
  navWrap: {
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    paddingTop: space.sm,
  },
  navigation: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    flexDirection: 'row',
    gap: space.xs,
    maxWidth: 720,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    width: '100%',
    shadowColor: '#101828',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  brand: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '700',
    marginRight: 'auto',
    marginLeft: space.sm,
  },
  link: {
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: 8,
  },
  linkActive: {
    backgroundColor: palette.primarySoft,
  },
  linkText: {
    color: palette.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  linkTextActive: {
    color: palette.primaryDark,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});
