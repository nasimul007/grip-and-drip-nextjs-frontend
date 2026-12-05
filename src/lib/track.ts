/**
 * Thin wrapper over Google Analytics 4 (gtag) and Meta Pixel (fbq).
 * Every call is a no-op until the scripts are loaded (see components/Common/Analytics.tsx),
 * so it is safe to call from anywhere in the browser.
 */

export type TrackItem = {
  productId: number;
  /** Variant SKU, when the item is a specific variant. */
  sku?: string;
  name: string;
  price: number;
  quantity?: number;
  variant?: string;
  brand?: string;
  category?: string;
};

type CommerceEvent =
  | "view_item"
  | "add_to_cart"
  | "remove_from_cart"
  | "add_to_wishlist"
  | "begin_checkout"
  | "purchase";

type Payload = {
  items: TrackItem[];
  value: number;
  currency?: string;
  transaction_id?: string;
  shipping?: number;
};

type Win = Window & {
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

/** GA4-only events (Meta has no standard equivalent) are left out. */
const FB_EVENT: Partial<Record<CommerceEvent, string>> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  add_to_wishlist: "AddToWishlist",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
};

const CURRENCY = "BDT";

/**
 * The item id used in the product feed (app/feed/google.xml): the variant SKU,
 * or `P<productId>` for products without variants. Events must use the same id
 * so Google Ads / Meta can match them to catalog products (dynamic remarketing).
 */
export function catalogId(productId: number, sku?: string | null): string {
  return sku || `P${productId}`;
}

const gtag = (...args: unknown[]) => {
  try {
    (window as Win).gtag?.(...args);
  } catch {}
};

const fbq = (...args: unknown[]) => {
  try {
    (window as Win).fbq?.(...args);
  } catch {}
};

export function track(event: CommerceEvent, payload: Payload) {
  if (typeof window === "undefined") return;
  const currency = payload.currency || CURRENCY;
  const ids = payload.items.map((i) => catalogId(i.productId, i.sku));

  gtag("event", event, {
    currency,
    value: payload.value,
    ...(payload.transaction_id && { transaction_id: payload.transaction_id }),
    ...(payload.shipping != null && { shipping: payload.shipping }),
    items: payload.items.map((i, idx) => ({
      item_id: ids[idx],
      item_name: i.name,
      price: i.price,
      quantity: i.quantity ?? 1,
      ...(i.variant && { item_variant: i.variant }),
      ...(i.brand && { item_brand: i.brand }),
      ...(i.category && { item_category: i.category }),
    })),
  });

  const fbEvent = FB_EVENT[event];
  if (fbEvent) {
    const data = {
      currency,
      value: payload.value,
      content_type: "product",
      content_ids: ids,
      contents: payload.items.map((i, idx) => ({ id: ids[idx], quantity: i.quantity ?? 1, item_price: i.price })),
      num_items: payload.items.reduce((n, i) => n + (i.quantity ?? 1), 0),
      ...(payload.items.length === 1 && { content_name: payload.items[0].name }),
    };
    // eventID lets Meta de-duplicate this with a server-side (Conversions API) Purchase later.
    if (payload.transaction_id) fbq("track", fbEvent, data, { eventID: `order-${payload.transaction_id}` });
    else fbq("track", fbEvent, data);
  }
}

/** Site search: GA4 `search` and Meta `Search`. */
export function trackSearch(query: string) {
  if (typeof window === "undefined") return;
  const q = query.trim();
  if (!q) return;
  gtag("event", "search", { search_term: q });
  fbq("track", "Search", { search_string: q });
}

/**
 * Meta browser ids and page URL, sent with the order so the backend's
 * Conversions API events can be matched to the same visitor and ad click.
 */
export function metaBrowserContext(): { fbp?: string; fbc?: string; event_source_url: string } {
  const cookie = (name: string) => {
    try {
      const hit = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
      return hit ? decodeURIComponent(hit.slice(name.length + 1)) : undefined;
    } catch {
      return undefined;
    }
  };
  return {
    ...(cookie("_fbp") && { fbp: cookie("_fbp") }),
    ...(cookie("_fbc") && { fbc: cookie("_fbc") }),
    event_source_url: window.location.href,
  };
}
