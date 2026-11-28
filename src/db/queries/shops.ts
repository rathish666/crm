import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/database';
import { shopInputSchema } from '@/lib/validation';
import type { ShopInput, ShopListItem } from '@/types/shop';

/**
 * Turns a form date ("YYYY-MM-DD") into an ISO 8601 UTC timestamp.
 * The follow-up is scheduled for 09:00 local time that day.
 */
export function followUpDateToIso(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 9, 0, 0, 0).toISOString();
}

/** Newest shops first, with the nearest pending follow-up attached. */
export async function listShops(): Promise<ShopListItem[]> {
  const db = await getDb();
  return db.getAllAsync<ShopListItem>(
    `SELECT
       s.id,
       s.shop_name,
       s.phone,
       s.city,
       s.status,
       s.created_at,
       s.updated_at,
       (
         SELECT r.due_at
         FROM reminders r
         WHERE r.shop_id = s.id AND r.done = 0
         ORDER BY r.due_at ASC
         LIMIT 1
       ) AS next_follow_up,
       (
         SELECT i.content
         FROM interactions i
         WHERE i.shop_id = s.id AND i.type = 'note'
         ORDER BY i.occurred_at DESC, i.created_at DESC
         LIMIT 1
       ) AS latest_description
     FROM shops s
     ORDER BY s.created_at DESC;`
  );
}

/**
 * Creates a shop, its first conversation note and its follow-up reminder
 * in a single transaction so a partial shop can never be saved.
 */
export async function createShop(input: ShopInput): Promise<string> {
  const values = shopInputSchema.parse(input);
  const db = await getDb();

  const now = new Date().toISOString();
  const shopId = Crypto.randomUUID();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO shops (id, shop_name, phone, city, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [shopId, values.shopName, values.phone, values.city, 'active', now, now]
    );

    if (values.followUpAt) {
      await db.runAsync(
        `INSERT INTO reminders (id, shop_id, title, due_at, done, created_at)
         VALUES (?, ?, ?, ?, 0, ?);`,
        [
          Crypto.randomUUID(),
          shopId,
          `Follow up with ${values.shopName}`,
          followUpDateToIso(values.followUpAt),
          now,
        ]
      );
    }

    if (values.conversation.length > 0) {
      await db.runAsync(
        `INSERT INTO interactions (id, shop_id, type, content, occurred_at, created_at)
         VALUES (?, ?, 'note', ?, ?, ?);`,
        [Crypto.randomUUID(), shopId, values.conversation, now, now]
      );
    }
  });

  return shopId;
}

export async function getShopForEdit(
  shopId: string
): Promise<
  Pick<
    ShopListItem,
    'id' | 'shop_name' | 'phone' | 'city' | 'next_follow_up' | 'latest_description'
  > | null
> {
  const db = await getDb();
  return db.getFirstAsync<
    Pick<
      ShopListItem,
      'id' | 'shop_name' | 'phone' | 'city' | 'next_follow_up' | 'latest_description'
    >
  >(
    `SELECT
       s.id,
       s.shop_name,
       s.phone,
       s.city,
       (
         SELECT r.due_at
         FROM reminders r
         WHERE r.shop_id = s.id AND r.done = 0
         ORDER BY r.due_at ASC
         LIMIT 1
       ) AS next_follow_up,
       (
         SELECT i.content
         FROM interactions i
         WHERE i.shop_id = s.id AND i.type = 'note'
         ORDER BY i.occurred_at DESC, i.created_at DESC
         LIMIT 1
       ) AS latest_description
     FROM shops s
     WHERE s.id = ?;`,
    [shopId]
  );
}

export async function updateShop(shopId: string, input: ShopInput): Promise<void> {
  const values = shopInputSchema.parse(input);
  const db = await getDb();
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `UPDATE shops
       SET shop_name = ?, phone = ?, city = ?, updated_at = ?
       WHERE id = ?;`,
      [values.shopName, values.phone, values.city, now, shopId]
    );

    if (result.changes === 0) {
      throw new Error('Shop not found');
    }

    const reminder = await db.getFirstAsync<{ id: string }>(
      `SELECT id
       FROM reminders
       WHERE shop_id = ? AND done = 0
       ORDER BY due_at ASC
       LIMIT 1;`,
      [shopId]
    );

    if (values.followUpAt) {
      const dueAt = followUpDateToIso(values.followUpAt);
      if (reminder) {
        await db.runAsync(
          `UPDATE reminders
           SET title = ?, due_at = ?
           WHERE id = ?;`,
          [`Follow up with ${values.shopName}`, dueAt, reminder.id]
        );
      } else {
        await db.runAsync(
          `INSERT INTO reminders (id, shop_id, title, due_at, done, created_at)
           VALUES (?, ?, ?, ?, 0, ?);`,
          [Crypto.randomUUID(), shopId, `Follow up with ${values.shopName}`, dueAt, now]
        );
      }
    } else if (reminder) {
      await db.runAsync('UPDATE reminders SET done = 1 WHERE id = ?;', [reminder.id]);
    }

    const interaction = await db.getFirstAsync<{ id: string }>(
      `SELECT id
       FROM interactions
       WHERE shop_id = ? AND type = 'note'
       ORDER BY occurred_at DESC, created_at DESC
       LIMIT 1;`,
      [shopId]
    );

    if (interaction && values.conversation.length === 0) {
      await db.runAsync('DELETE FROM interactions WHERE id = ?;', [interaction.id]);
    } else if (interaction) {
      await db.runAsync('UPDATE interactions SET content = ? WHERE id = ?;', [
        values.conversation,
        interaction.id,
      ]);
    } else if (values.conversation.length > 0) {
      await db.runAsync(
        `INSERT INTO interactions (id, shop_id, type, content, occurred_at, created_at)
         VALUES (?, ?, 'note', ?, ?, ?);`,
        [Crypto.randomUUID(), shopId, values.conversation, now, now]
      );
    }
  });
}

/** Full-text-ish search across shop name, phone, city and notes. */
export async function searchShops(term: string): Promise<ShopListItem[]> {
  const db = await getDb();
  const query = term.trim();
  if (query.length === 0) {
    return listShops();
  }
  const like = `%${query}%`;
  return db.getAllAsync<ShopListItem>(
    `SELECT
       s.id,
       s.shop_name,
       s.phone,
       s.city,
       s.status,
       s.created_at,
       s.updated_at,
       (
         SELECT r.due_at
         FROM reminders r
         WHERE r.shop_id = s.id AND r.done = 0
         ORDER BY r.due_at ASC
         LIMIT 1
       ) AS next_follow_up,
       (
         SELECT i.content
         FROM interactions i
         WHERE i.shop_id = s.id AND i.type = 'note'
         ORDER BY i.occurred_at DESC, i.created_at DESC
         LIMIT 1
       ) AS latest_description
     FROM shops s
     WHERE s.shop_name LIKE ?
        OR s.phone LIKE ?
        OR s.city LIKE ?
        OR EXISTS (
          SELECT 1 FROM interactions i
          WHERE i.shop_id = s.id AND i.content LIKE ?
        )
     ORDER BY s.created_at DESC;`,
    [like, like, like, like]
  );
}

export async function deleteShop(shopId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM shops WHERE id = ?;', [shopId]);
}
