import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { ShopCard } from '@/components/shop-card';
import { useShops } from '@/hooks/use-shops';
import { layout, palette, radius, space } from '@/theme/tokens';

export default function SearchScreen() {
  const [term, setTerm] = useState('');
  const { shops, loading, error } = useShops(term);

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Search</Text>
          <Text style={styles.subtitle}>Find a shop by name, phone, city or notes</Text>
        </View>

        <TextInput
          value={term}
          onChangeText={setTerm}
          placeholder="Start typing…"
          placeholderTextColor={palette.textFaint}
          style={styles.search}
          autoCorrect={false}
          autoFocus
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
            data={shops}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <ShopCard shop={item} />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Nothing found</Text>
                <Text style={styles.emptyText}>
                  {term.trim().length === 0
                    ? 'No shops saved yet. Add one from the Shops screen.'
                    : `No shop matches “${term.trim()}”.`}
                </Text>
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
    paddingVertical: 48,
    paddingHorizontal: space.xl,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    borderStyle: 'dashed',
  },
  emptyTitle: {
    fontSize: 17,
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
