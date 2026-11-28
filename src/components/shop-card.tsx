import { format, isBefore, parseISO, startOfDay } from 'date-fns';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { telUrl, whatsappUrl } from '@/lib/contact';
import { initials, palette, radius, space } from '@/theme/tokens';
import type { ShopListItem } from '@/types/shop';

type Props = {
  shop: ShopListItem;
};

export function ShopCard({ shop }: Props) {
  const router = useRouter();
  const followUp = shop.next_follow_up ? parseISO(shop.next_follow_up) : null;
  const overdue = followUp ? isBefore(followUp, startOfDay(new Date())) : false;

  const callLink = shop.phone ? telUrl(shop.phone) : null;
  const whatsappLink = shop.phone ? whatsappUrl(shop.phone) : null;

  const open = (url: string) => {
    Linking.openURL(url).catch(() => Alert.alert('Could not open', 'No app available for this action.'));
  };

  const meta = [shop.city, shop.phone].filter(Boolean).join('  ·  ');

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials(shop.shop_name)}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>
            {shop.shop_name}
          </Text>
          <View style={[styles.status, shop.status === 'active' ? styles.statusActive : styles.statusIdle]}>
            <Text
              style={[
                styles.statusText,
                shop.status === 'active' ? styles.statusTextActive : styles.statusTextIdle,
              ]}>
              {shop.status}
            </Text>
          </View>
        </View>

        {meta.length > 0 ? (
          <Text style={styles.meta} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}

        {shop.latest_description?.trim() ? (
          <View style={styles.description}>
            <Text style={styles.descriptionLabel}>Last conversation</Text>
            <Text style={styles.descriptionText} numberOfLines={3}>
              {shop.latest_description}
            </Text>
          </View>
        ) : null}

        {followUp ? (
          <View style={[styles.followUp, overdue ? styles.followUpOverdue : styles.followUpUpcoming]}>
            <Text
              style={[
                styles.followUpText,
                overdue ? styles.followUpTextOverdue : styles.followUpTextUpcoming,
              ]}>
              {overdue ? 'Overdue' : 'Follow up'} · {format(followUp, 'EEE d MMM')}
            </Text>
          </View>
        ) : null}

        {callLink || whatsappLink ? (
          <View style={styles.actions}>
            {callLink ? (
              <Pressable
                onPress={() => open(callLink)}
                accessibilityRole="button"
                accessibilityLabel={`Call ${shop.shop_name}`}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                <Text style={styles.actionText}>Call</Text>
              </Pressable>
            ) : null}
            {whatsappLink ? (
              <Pressable
                onPress={() => open(whatsappLink)}
                accessibilityRole="button"
                accessibilityLabel={`WhatsApp ${shop.shop_name}`}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                <Text style={styles.actionText}>WhatsApp</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
      <Pressable
        onPress={() => router.push({ pathname: '/shop-form', params: { shopId: shop.id } })}
        accessibilityRole="button"
        accessibilityLabel={`Update ${shop.shop_name}`}
        style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
        <Text style={styles.editButtonText}>Update</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: space.lg,
    marginBottom: space.md,
    shadowColor: '#101828',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.75,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: palette.primaryDark,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  editButton: {
    alignSelf: 'center',
    backgroundColor: palette.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: 8,
  },
  editButtonText: {
    color: palette.primaryDark,
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.sm,
  },
  actionButton: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    paddingHorizontal: space.md,
    paddingVertical: 6,
  },
  actionText: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '600',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  name: {
    flex: 1,
    color: palette.text,
    fontSize: 16,
    fontWeight: '600',
  },
  status: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusActive: {
    backgroundColor: palette.successSoft,
  },
  statusIdle: {
    backgroundColor: palette.surfaceMuted,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  statusTextActive: {
    color: palette.success,
  },
  statusTextIdle: {
    color: palette.textFaint,
  },
  meta: {
    color: palette.textMuted,
    fontSize: 13,
  },
  description: {
    marginTop: space.sm,
  },
  descriptionLabel: {
    color: palette.textFaint,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  descriptionText: {
    color: palette.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  followUp: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 6,
  },
  followUpUpcoming: {
    backgroundColor: palette.warningSoft,
  },
  followUpOverdue: {
    backgroundColor: palette.dangerSoft,
  },
  followUpText: {
    fontSize: 12,
    fontWeight: '600',
  },
  followUpTextUpcoming: {
    color: palette.warning,
  },
  followUpTextOverdue: {
    color: palette.danger,
  },
});
