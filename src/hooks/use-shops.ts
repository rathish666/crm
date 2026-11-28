import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { listShops, searchShops } from '@/db/queries/shops';
import type { ShopListItem } from '@/types/shop';

type UseShopsResult = {
  shops: ShopListItem[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

/**
 * Loads shops from SQLite and refreshes whenever the screen regains focus,
 * so a shop saved on the form screen shows up immediately.
 */
export function useShops(term = ''): UseShopsResult {
  const [shops, setShops] = useState<ShopListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const rows = term.trim().length > 0 ? await searchShops(term) : await listShops();
      setShops(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load shops');
    } finally {
      setLoading(false);
    }
  }, [term]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return { shops, loading, error, refresh };
}
