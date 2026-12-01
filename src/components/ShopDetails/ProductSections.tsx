"use client";
import React, { Suspense, useLayoutEffect, useRef, useState } from "react";
import SectionNav from "./SectionNav";
import Reviews from "@/components/Reviews";
import { attributeRows, type KeyDetail } from "@/lib/product-display";
import { useT } from "@/lib/i18n/client";

type Props = {
  title: string;
  description?: string;
  attributes?: Record<string, unknown>;
  brand?: string;
  sku?: string;
  categoryName?: string;
  slug?: string;
  reviewCount?: number;
};

const COLLAPSED_PX = 320;
const SECTION = "scroll-mt-[calc(var(--header-h,60px)+56px)]";

const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Gives description images without a real alt the product name, numbered. */
function withAlt(html: string, title: string): string {
  let n = 0;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    n += 1;
    const alt = `${escAttr(title)} – detail ${n}`;
    if (/\balt\s*=\s*(["'])\s*\1/i.test(tag)) return tag.replace(/\balt\s*=\s*(["'])\s*\1/i, `alt="${alt}"`);
    if (/\balt\s*=/i.test(tag)) return tag;
    return tag.replace(/^<img\b/i, `<img alt="${alt}"`);
  });
}

function DescriptionBlock({ html, title }: { html: string; title: string }) {
  const { t } = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);
  const [open, setOpen] = useState(false);

  const measure = () => {
    const el = ref.current;
    if (el) setTall(el.scrollHeight > COLLAPSED_PX + 80);
  };
  useLayoutEffect(measure, [html]);
  // Lazy-loaded description images change the height once they arrive.
  const lazyHtml = withAlt(html, title).replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');

  const collapsed = tall && !open;
  return (
    <div>
      <div
        ref={ref}
        id="description-content"
        className="product-description text-sm relative overflow-hidden [&_img]:my-3 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-md"
        style={collapsed ? { maxHeight: COLLAPSED_PX } : undefined}
        onLoadCapture={measure}
        dangerouslySetInnerHTML={{ __html: lazyHtml }}
      />
      {collapsed && (
        <div className="-mt-16 h-16 relative pointer-events-none bg-gradient-to-t from-brand-dark to-transparent" aria-hidden="true" />
      )}
      {tall && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="description-content"
          className="mt-3 text-sm font-medium text-brand-accent hover:underline"
        >
          {open ? t("Show less") : t("Read more")}
        </button>
      )}
    </div>
  );
}

export default function ProductSections({ title, description, attributes, brand, sku, categoryName, slug, reviewCount = 0 }: Props) {
  const { t } = useT();
  const rows: KeyDetail[] = attributeRows(attributes);
  const has = (label: string) => rows.some((r) => r.label.toLowerCase() === label);
  if (brand && !has("brand")) rows.unshift({ label: "Brand", value: brand });
  if (categoryName && !has("category")) rows.push({ label: "Category", value: categoryName });
  if (sku && !has("sku")) rows.push({ label: "SKU", value: sku });

  const nav = [
    { id: "specification", label: t("Specification") },
    { id: "description", label: t("Description") },
    ...(slug ? [{ id: "reviews", label: reviewCount > 0 ? `${t("Reviews")} (${reviewCount})` : t("Reviews") }] : []),
  ];

  return (
    <div className="bg-brand-dark">
      <SectionNav items={nav} />

      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 py-6 sm:py-8 flex flex-col gap-10">
        <section id="specification" className={SECTION} aria-labelledby="specification-heading">
          <h2 id="specification-heading" className="text-base font-semibold text-white mb-3">
            {t("Specification")}
          </h2>
          {rows.length > 0 ? (
            <table className="w-full text-sm border border-brand-border rounded-lg overflow-hidden">
              <caption className="sr-only">{title} {t("specifications")}</caption>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={`${r.label}-${i}`} className="odd:bg-brand-card even:bg-brand-surface align-top">
                    <th scope="row" className="w-2/5 sm:w-[28%] text-left font-normal text-brand-muted capitalize py-2.5 px-4 border-b border-brand-border">
                      {r.label}
                    </th>
                    <td className="text-white py-2.5 px-4 border-b border-brand-border">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-brand-muted">{t("No specifications listed for this product.")}</p>
          )}
        </section>

        <section id="description" className={SECTION} aria-labelledby="description-heading">
          <h2 id="description-heading" className="text-base font-semibold text-white mb-3">
            {t("Description")}
          </h2>
          {description ? <DescriptionBlock html={description} title={title} /> : <p className="text-sm text-brand-muted">{t("No description available.")}</p>}
        </section>

        {slug && (
          <section id="reviews" className={SECTION} aria-labelledby="reviews-heading">
            <h2 id="reviews-heading" className="text-base font-semibold text-white mb-3">
              {t("Reviews")}
            </h2>
            <Suspense fallback={null}>
              <Reviews slug={slug} />
            </Suspense>
          </section>
        )}
      </div>
    </div>
  );
}
