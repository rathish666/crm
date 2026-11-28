export type ShopStatus = 'active' | 'inactive' | 'pending';

/** A shop row as stored in SQLite. */
export type Shop = {
  id: string;
  shop_name: string;
  phone: string | null;
  city: string | null;
  status: ShopStatus;
  created_at: string;
  updated_at: string;
};

/** A shop with its next pending follow-up joined in, for list rendering. */
export type ShopListItem = Shop & {
  next_follow_up: string | null;
  latest_description: string | null;
};

/** The five fields the add-shop form collects. */
export type ShopInput = {
  shopName: string;
  phone: string;
  city: string;
  followUpAt: string | null;
  conversation: string;
};
