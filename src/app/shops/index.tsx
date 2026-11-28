import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { ShopCard } from '@/components/shop-card';
import { useShops } from '@/hooks/use-shops';
import { layout, palette, radius, space } from '@/theme/tokens';

export default function ShopsScreen() {
  const router = useRouter();
  const { shops, loading, error } = useShops();
  const [term, setTerm] = useState('');

  const visibleShops = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (query.length === 0) return shops;
    return shops.filter((shop) =>
      [shop.shop_name, shop.city, shop.phone]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query))
    );
  }, [shops, term]);

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Shops</Text>
            <Text style={styles.subtitle}>
              {loading ? 'Loading…' : `${shops.length} ${shops.length === 1 ? 'shop' : 'shops'}`}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/shop-form')}
            accessibilityRole="button"
            accessibilityLabel="Add a new shop"
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
            <Text style={styles.addButtonText}>+ New shop</Text>
          </Pressable>
        </View>

        <TextInput
          value={term}
          onChangeText={setTerm}
          placeholder="Search name, city or phone"
          placeholderTextColor={palette.textFaint}
          style={styles.search}
          autoCorrect={false}
        />

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator color={palette.primary} />
          </View>
        ) : (
          <FlatList
            data={visibleShops}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <ShopCard shop={item} />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>
                  {shops.length === 0 ? 'No shops yet' : 'No matches'}
                </Text>
                <Text style={styles.emptyText}>
                  {shops.length === 0
                    ? 'Add your first shop to start tracking conversations and follow-ups.'
                    : 'Try a different name, city or phone number.'}
                </Text>
                {shops.length === 0 ? (
                  <Pressable
                    onPress={() => router.push('/shop-form')}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}>
                    <Text style={styles.emptyButtonText}>Add a shop</Text>
                  </Pressable>
                ) : null}
              </View>
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: space.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.xl,
    paddingBottom: space.lg,
  },
  headerText: {
    flex: 1,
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
  addButton: {
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    paddingVertical: 10,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
  search: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
    fontSize: 15,
    color: palette.text,
    marginBottom: space.lg,
  },
  listContent: {
    paddingBottom: space.xxl,
  },
  centered: {
    paddingVertical: space.xxl,
    alignItems: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 56,
    paddingHorizontal: space.xl,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    borderStyle: 'dashed',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: palette.text,
  },
  emptyText: {
    fontSize: 14,
    color: palette.textMuted,
    textAlign: 'center',
    marginTop: space.sm,
    lineHeight: 20,
  },
  emptyButton: {
    marginTop: space.lg,
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: space.xl,
    paddingVertical: 10,
  },
  emptyButtonText: {
    color: palette.primaryDark,
    fontSize: 14,
    fontWeight: '600',
  },
  errorBox: {
    backgroundColor: palette.dangerSoft,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.md,
  },
  errorText: {
    color: palette.danger,
    fontSize: 13,
  },
});
