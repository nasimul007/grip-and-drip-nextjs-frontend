import { NextResponse, type NextRequest } from "next/server";
import { brandSlug } from "@/lib/brand-slug";

/**
 * Returns a real 404 for product, category and brand URLs that don't exist.
 *
 * These pages stream behind a loading skeleton, and once streaming starts the status
 * is fixed at 200, so calling notFound() inside the page is too late. Here the slug is
 * checked first; a missing one is rewritten to an unmatched path, which the catch-all
 * route (outside any skeleton) answers with the normal 404 page and status.
 *
 * Valid slugs are kept in memory and refreshed in the background, so real pages
 * don't wait on the API. A slug not in the list (a brand-new product, an old renamed
 * slug that the page will redirect, or a bad URL) is checked directly, once.
 * If the API can't be reached, requests are let through unchanged.
 */

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const REFRESH_MS = 5 * 60 * 1000;
const MISS_TTL_MS = 60 * 1000;

type Kind = "shop" | "category" | "brand";
type Known = { slugs: Set<string>; loadedAt: number; loading?: Promise<void> };

const known: Record<Kind, Known> = {
  shop: { slugs: new Set(), loadedAt: 0 },
  category: { slugs: new Set(), loadedAt: 0 },
  brand: { slugs: new Set(), loadedAt: 0 },
};
/** Per-slug answers for slugs that are not in the lists. */
const checked = new Map<string, { exists: boolean; until: number }>();

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { headers: { Accept: "application/json" } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

type Page<T> = { results: T[]; next: string | null } | T[];
const rows = <T,>(data: Page<T> | null): T[] => (!data ? [] : Array.isArray(data) ? data : data.results);

async function loadSlugs(kind: Kind): Promise<string[] | null> {
  if (kind === "shop") {
    const out: string[] = [];
    for (let page = 1; page <= 50; page++) {
      const data = await getJson<Page<{ slug: string }>>(`/api/products/?page=${page}&page_size=100`);
      if (!data) return page === 1 ? null : out;
      out.push(...rows(data).map((p) => p.slug));
      if (Array.isArray(data) || !data.next) break;
    }
    return out;
  }
  if (kind === "category") {
    type Node = { slug: string; children?: Node[] };
    const data = await getJson<Page<Node>>("/api/categories/?page_size=100");
    if (!data) return null;
    const flat = (n: Node[]): string[] => n.flatMap((c) => [c.slug, ...flat(c.children || [])]);
    return flat(rows(data));
  }
  // Same source as getAllBrands() in src/lib/brands.ts.
  const facets = await getJson<{ brands?: { name: string }[] }>("/api/products/filters/?");
  return facets?.brands ? facets.brands.map((b) => brandSlug(b.name)) : null;
}

function refresh(kind: Kind): Promise<void> {
  const entry = known[kind];
  entry.loading ??= loadSlugs(kind)
    .then((slugs) => {
      if (slugs) {
        entry.slugs = new Set(slugs);
        entry.loadedAt = Date.now();
      }
    })
    .finally(() => {
      entry.loading = undefined;
    });
  return entry.loading;
}

/** Direct check for one slug that is not in the list. */
async function existsOnApi(kind: Kind, slug: string): Promise<boolean | null> {
  const s = encodeURIComponent(slug);
  try {
    if (kind === "brand") return false; // the brand list is complete
    const path = kind === "shop" ? `/api/products/${s}/` : `/api/categories/${s}/`;
    const res = await fetch(`${API}${path}`, { method: "HEAD" });
    if (res.ok) return true;
    if (res.status >= 500) return null;
    if (kind === "shop") {
      // A renamed product's old slug: let the page forward to the new one.
      const moved = await fetch(`${API}/api/products/redirect/${s}/`, { method: "HEAD" });
      return moved.ok;
    }
    return false;
  } catch {
    return null;
  }
}

async function exists(kind: Kind, slug: string): Promise<boolean> {
  const entry = known[kind];
  if (!entry.loadedAt) await refresh(kind);
  else if (Date.now() - entry.loadedAt > REFRESH_MS) void refresh(kind);
  if (!entry.loadedAt) return true; // list unavailable: don't turn real pages into 404s
  if (entry.slugs.has(slug)) return true;

  const key = `${kind}:${slug}`;
  const hit = checked.get(key);
  if (hit && hit.until > Date.now()) return hit.exists;
  const answer = await existsOnApi(kind, slug);
  if (answer === null) return true; // API trouble: don't turn real pages into 404s
  if (checked.size > 5000) checked.clear();
  checked.set(key, { exists: answer, until: Date.now() + (answer ? REFRESH_MS : MISS_TTL_MS) });
  return answer;
}

export async function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  const kind = section as Kind;
  if (!slug || !(kind in known)) return NextResponse.next();
  let decoded: string;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    decoded = slug;
  }
  if (await exists(kind, decoded)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/__not-found";
  url.search = "";
  // Behind nginx the URL says https, but this server only speaks plain http.
  url.protocol = "http:";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/shop/:slug", "/category/:slug", "/brand/:slug"],
};
