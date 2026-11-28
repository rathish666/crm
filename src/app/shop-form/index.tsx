import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { addDays, format, isValid, parseISO } from 'date-fns';

import { createShop, deleteShop, getShopForEdit, updateShop } from '@/db/queries/shops';
import { shopIdSchema, shopInputSchema } from '@/lib/validation';
import { layout, palette, radius, space } from '@/theme/tokens';

type FieldErrors = Partial<Record<'shopName' | 'phone' | 'city' | 'followUpAt' | 'conversation', string>>;

export default function ShopFormScreen() {
  const router = useRouter();
  const { shopId: shopIdParam } = useLocalSearchParams<{ shopId?: string }>();
  const editing = shopIdParam !== undefined;
  const shopId = typeof shopIdParam === 'string' ? shopIdParam : null;

  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [followUpAt, setFollowUpAt] = useState<string | null>(null);
  const [conversation, setConversation] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [loadingShop, setLoadingShop] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) return;

    let active = true;
    void Promise.resolve()
      .then(async () => {
        if (!active) return;
        setLoadingShop(true);
        const parsedId = shopIdSchema.safeParse(shopId);
        if (!parsedId.success) {
          setLoadError(parsedId.error.issues[0]?.message ?? 'Invalid shop ID');
          return;
        }

        const shop = await getShopForEdit(parsedId.data);
        if (!active) return;
        if (!shop) {
          setLoadError('Shop not found');
          return;
        }
        setShopName(shop.shop_name);
        setPhone(shop.phone ?? '');
        setCity(shop.city ?? '');
        setFollowUpAt(shop.next_follow_up ? format(parseISO(shop.next_follow_up), 'yyyy-MM-dd') : null);
        setConversation(shop.latest_description ?? '');
      })
      .catch((err: unknown) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Could not load this shop');
        }
      })
      .finally(() => {
        if (active) setLoadingShop(false);
      });

    return () => {
      active = false;
    };
  }, [editing, shopId]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/shops');
    }
  };

  const quickDates = [
    { label: 'Tomorrow', value: format(addDays(new Date(), 1), 'yyyy-MM-dd') },
    { label: 'In 3 days', value: format(addDays(new Date(), 3), 'yyyy-MM-dd') },
    { label: 'Next week', value: format(addDays(new Date(), 7), 'yyyy-MM-dd') },
  ];

  const handleSave = async () => {
    const parsedInput = shopInputSchema.safeParse({
      shopName,
      phone,
      city,
      followUpAt,
      conversation,
    });
    if (!parsedInput.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsedInput.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      if (editing) {
        const parsedId = shopIdSchema.safeParse(shopId);
        if (!parsedId.success) {
          throw new Error(parsedId.error.issues[0]?.message ?? 'Invalid shop ID');
        }
        await updateShop(parsedId.data, parsedInput.data);
      } else {
        await createShop(parsedInput.data);
      }
      router.replace('/shops');
    } catch (err) {
      setErrors({
        shopName: err instanceof Error ? err.message : 'Could not save this shop',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    const parsedId = shopIdSchema.safeParse(shopId);
    if (!parsedId.success) return;
    Alert.alert(
      'Delete this shop?',
      'The shop, its conversations and follow-ups will be removed permanently.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteShop(parsedId.data)
              .then(() => router.replace('/shops'))
              .catch((err: unknown) =>
                setLoadError(err instanceof Error ? err.message : 'Could not delete this shop')
              );
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Pressable
              onPress={goBack}
              accessibilityRole="button"
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
              accessibilityLabel="Go back">
              <Text style={styles.backText}>‹</Text>
            </Pressable>
            <View style={styles.headerText}>
              <Text style={styles.title}>{editing ? 'Edit shop' : 'New shop'}</Text>
              <Text style={styles.subtitle}>
                {editing ? 'Update shop details, follow-up, and conversation' : 'Add a client and what you discussed'}
              </Text>
            </View>
          </View>

          {loadError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{loadError}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Shop details</Text>

            <Text style={styles.label}>Shop name</Text>
            <TextInput
              value={shopName}
              onChangeText={setShopName}
              placeholder="e.g. Blue Bottle Coffee"
              placeholderTextColor={palette.textFaint}
              style={[styles.input, errors.shopName ? styles.inputError : null]}
              autoCapitalize="words"
            />
            {errors.shopName ? <Text style={styles.errorText}>{errors.shopName}</Text> : null}

            <Text style={styles.label}>Phone number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="e.g. +1 555 123 4567"
              placeholderTextColor={palette.textFaint}
              style={[styles.input, errors.phone ? styles.inputError : null]}
              keyboardType="phone-pad"
            />
            {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}

            <Text style={styles.label}>City</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="e.g. New York"
              placeholderTextColor={palette.textFaint}
              style={[styles.input, errors.city ? styles.inputError : null]}
              autoCapitalize="words"
            />
            {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Callback / follow-up</Text>
            <Text style={styles.hint}>When should you call this shop again? Optional.</Text>

            <View style={styles.chipRow}>
              {quickDates.map((option) => {
                const selected = followUpAt === option.value;
                return (
                  <Pressable
                    key={option.label}
                    onPress={() => setFollowUpAt(selected ? null : option.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.chip,
                      selected && styles.chipSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={followUpAt ?? ''}
              onChangeText={(value) => setFollowUpAt(value.trim().length === 0 ? null : value)}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={palette.textFaint}
              style={[styles.input, errors.followUpAt ? styles.inputError : null]}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {errors.followUpAt ? <Text style={styles.errorText}>{errors.followUpAt}</Text> : null}
            {followUpAt && isValid(parseISO(followUpAt)) ? (
              <Text style={styles.hint}>
                Scheduled for {format(parseISO(followUpAt), 'EEEE d MMMM')}
              </Text>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Conversation</Text>
            <Text style={styles.hint}>What did you talk about? Optional.</Text>
            <TextInput
              value={conversation}
              onChangeText={setConversation}
              placeholder="e.g. Wants a 5-page site, budget around $1,200. Call back after the weekend."
              placeholderTextColor={palette.textFaint}
              style={[styles.input, styles.textarea, errors.conversation ? styles.inputError : null]}
              multiline
              textAlignVertical="top"
            />
            {errors.conversation ? (
              <Text style={styles.errorText}>{errors.conversation}</Text>
            ) : null}
          </View>

          <Pressable
            onPress={handleSave}
            disabled={saving || loadingShop || Boolean(loadError)}
            accessibilityRole="button"
            accessibilityState={{
              disabled: saving || loadingShop || Boolean(loadError),
              busy: saving || loadingShop,
            }}
            style={({ pressed }) => [
              styles.saveButton,
              (pressed || saving || loadingShop) && styles.pressed,
            ]}>
            {saving || loadingShop ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>{editing ? 'Save changes' : 'Save shop'}</Text>
            )}
          </Pressable>

          {editing && !loadError ? (
            <Pressable
              onPress={handleDelete}
              accessibilityRole="button"
              style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
              <Text style={styles.deleteButtonText}>Delete shop</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  deleteButton: {
    marginTop: space.md,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: palette.dangerSoft,
  },
  deleteButtonText: {
    color: palette.danger,
    fontSize: 15,
    fontWeight: '600',
  },
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 48,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: space.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.lg,
    paddingBottom: space.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 24,
    lineHeight: 26,
    color: palette.text,
    marginTop: -2,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: palette.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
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
    marginBottom: space.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: palette.textMuted,
    marginBottom: 6,
  },
  input: {
    backgroundColor: palette.surfaceMuted,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 15,
    color: palette.text,
    marginBottom: space.md,
  },
  inputError: {
    borderColor: palette.danger,
    backgroundColor: palette.dangerSoft,
  },
  errorBox: {
    backgroundColor: palette.dangerSoft,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.md,
  },
  textarea: {
    minHeight: 110,
  },
  errorText: {
    color: palette.danger,
    fontSize: 12,
    marginTop: -space.sm,
    marginBottom: space.md,
  },
  hint: {
    fontSize: 12,
    color: palette.textFaint,
    marginBottom: space.md,
    lineHeight: 17,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    marginBottom: space.md,
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surfaceMuted,
    paddingHorizontal: space.md,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  chipText: {
    fontSize: 13,
    color: palette.textMuted,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: palette.primaryDark,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: palette.primary,
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: space.sm,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
