export const SITE_NAME = "Gadget & Widget";
export const SITE_TAGLINE = "Gadgets & Accessories in Bangladesh";
export const SITE_DESCRIPTION =
  "Shop original chargers, earbuds, headphones, smartwatches, cables, speakers and mobile accessories online in Bangladesh. Cash on delivery and bKash, fast delivery inside and outside Dhaka.";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = "/images/logo/og-default.png";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** Absolute URL for a media path returned by the API. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function stripHtml(html: string): string {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncate(text: string, max = 158): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** Robots value for pages that must stay out of search results. */
export const NO_INDEX = { index: false, follow: true } as const;

// Contact details shown in the footer and contact page. Replace with real values.
export const CONTACT = {
  address: "Dhaka, Bangladesh",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** International format without "+" or spaces, e.g. 8801XXXXXXXXX. */
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP || "8801735363305").replace(/[^\d]/g, ""),
  /** WhatsApp numbers listed in the footer (the first one is used for the WhatsApp links). */
  whatsappNumbers: ["01735363305", "01581-503693"],
};

/** Opens a Messenger chat with the Facebook page. An empty value hides the floating button. */
export const MESSENGER_URL = process.env.NEXT_PUBLIC_MESSENGER_URL || "https://m.me/gadgetnwidget";

/** Social profile links shown as icons in the footer. An empty value hides that icon. */
export const SOCIAL = {
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/gadgetnwidget",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/gadget.and.widget",
  youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "https://www.youtube.com/@GadgetandWidget",
};

export const DELIVERY_TIME = {
  insideDhaka: "1–2 days",
  outsideDhaka: "2–4 days",
};

/** Shown when a product has no `warranty` attribute. */
export const DEFAULT_WARRANTY = "7-day replacement warranty";

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

export function whatsappHref(message?: string): string | null {
  if (!CONTACT.whatsapp) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${CONTACT.whatsapp}${text}`;
}

/** bKash number customers send the advance / payment to. */
export const BKASH_NUMBER = process.env.NEXT_PUBLIC_BKASH_NUMBER || "01735363305";

export const PAYMENT_METHODS = ["Cash on Delivery", "bKash", "Bank Transfer"];
