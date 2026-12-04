import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";
import Breadcrumb from "@/components/Common/Breadcrumb";
import JsonLd from "@/components/Common/JsonLd";
import SubcategoryTiles from "@/components/Category/SubcategoryTiles";
import { getT } from "@/lib/i18n";
import FaqSection from "@/components/Common/FaqSection";
import Link from "next/link";
import { brandSlug } from "@/lib/brand-slug";
import { categoryIntro, categoryLabel } from "@/lib/seo-copy";
import { getCategory, getCategoryTree, getFilterFacets, getProducts, type CategoryDetail, type CategoryNode } from "@/lib/server-api";
import { PAGE_SIZE, buildApiQuery, buildFacetQuery, hasFacetFilters, parseFilters } from "@/lib/shop-query";
import { SITE_NAME, absoluteUrl, mediaUrl, stripHtml, truncate } from "@/lib/site";

// Parent categories shown as a tile hub (sub-category tiles above the product grid).
const HUB_SLUGS = new Set(["cases-protection"]);

/** The page's main heading: the CMS meta title without the brand, plus the category name if it isn't in there. */
function pageHeading(name: string, metaTitle: string): string {
  const title = metaTitle.split("|").map((s) => s.trim()).filter((s) => s && s !== SITE_NAME).join(" | ");
  if (!title) return name;
  return title.toLowerCase().includes(name.toLowerCase()) ? title : `${name}: ${title}`;
}

/** The page already has its <h1>, so one typed into the description becomes an <h2>. */
const demoteH1 = (html: string) => html.replace(/<(\/?)h1(?=[\s>])/gi, "<$1h2");

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function labelFor(category: CategoryDetail) {
  const names = (nodes: CategoryNode[]): string[] => nodes.flatMap((n) => [n.name, ...names(n.children || [])]);
  return categoryLabel(category.name, category.breadcrumb.at(-2)?.name, names(await getCategoryTree()));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found", robots: { index: false } };
  const filters = parseFilters(sp);
  const label = await labelFor(category);

  const pageSuffix = filters.page > 1 ? ` – page ${filters.page}` : "";
  const socialTitle = category.meta_title || `${label.title} ${label.title === category.name ? "price" : "Price"} in Bangladesh`;
  // A CMS meta title is used verbatim; otherwise the layout template appends the brand.
  const title = category.meta_title
    ? { absolute: `${category.meta_title}${pageSuffix}` }
    : `${socialTitle}${pageSuffix}`;
  const description =
    category.meta_description ||
    truncate(stripHtml(category.description)) ||
    truncate(categoryIntro(label, category.product_count));
  const path = `/category/${category.slug}`;
  const image = mediaUrl(category.og_image);

  return {
    title,
    description,
    alternates: { canonical: filters.page > 1 ? `${path}?page=${filters.page}` : path },
    openGraph: { url: path, title: socialTitle, description, ...(image && { images: [image] }) },
    robots: hasFacetFilters(filters) ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await getCategory(slug);
  if (!category) notFound();
  const [{ t, lang }, label] = await Promise.all([getT(), labelFor(category)]);
  const showHub = HUB_SLUGS.has(category.slug) && category.subcategories.length > 0;
  // The hub and every category under it use the roomier 3-per-row product cards.
  const roomy = category.breadcrumb.some((c) => HUB_SLUGS.has(c.slug));

  const filters = parseFilters(sp);
  const [initial, facets] = await Promise.all([
    getProducts(buildApiQuery(filters, category.id)),
    getFilterFacets(buildFacetQuery(filters, category.id)),
  ]);
  const intro = stripHtml(category.description);
  const brandLinks = (facets?.brands || []).slice(0, 10);

  const crumbs = [
    { name: "Shop", href: "/shop" },
    ...category.breadcrumb.map((c, i, arr) => ({
      name: c.name,
      href: i < arr.length - 1 ? `/category/${c.slug}` : undefined,
    })),
  ];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: label.heading,
    url: absoluteUrl(`/category/${category.slug}`),
    ...(intro && { description: truncate(intro, 300) }),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: initial?.count ?? 0,
      itemListElement: (initial?.results || []).map((p, i) => ({
        "@type": "ListItem",
        position: (filters.page - 1) * PAGE_SIZE + i + 1,
        url: absoluteUrl(`/shop/${p.slug}`),
        name: p.name,
      })),
    },
  };

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <JsonLd data={collectionSchema} />
      <Breadcrumb
        title={lang === "bn" ? category.name : pageHeading(label.heading, category.meta_title || "")}
        items={crumbs}
      />
      {showHub && filters.page === 1 && !hasFacetFilters(filters) && (
        <SubcategoryTiles items={category.subcategories} heading={t("Shop by type")} />
      )}
      <Suspense>
        <ShopWithSidebar
          categories={category.subcategories}
          facets={facets}
          lockedCategoryId={category.id}
          roomy={roomy}
          initialData={initial ? { results: initial.results, count: initial.count } : null}
        />
      </Suspense>
      {filters.page === 1 && (
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 py-8">
          {category.description ? (
            <div
              className="product-description max-w-[870px] xl:ml-auto text-custom-sm"
              dangerouslySetInnerHTML={{ __html: demoteH1(category.description) }}
            />
          ) : (
            <p className="max-w-[870px] xl:ml-auto text-custom-sm">
              {categoryIntro(label, category.product_count)}
            </p>
          )}
        </div>
      )}
      {brandLinks.length > 0 && !hasFacetFilters(filters) && filters.page === 1 && (
        <nav aria-label={`${category.name} by brand`} className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 pb-10">
          <h2 className="mb-3 text-lg font-semibold text-white">Shop {category.name} by brand</h2>
          <ul className="flex flex-wrap gap-2">
            {brandLinks.map((b) => (
              <li key={b.name}>
                <Link
                  href={`/brand/${brandSlug(b.name)}`}
                  className="inline-block rounded-full border border-brand-border px-4 py-1.5 text-custom-sm text-white hover:border-brand-accent hover:text-brand-accent"
                >
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {!hasFacetFilters(filters) && filters.page === 1 && <FaqSection faqs={category.faqs || []} />}
    </main>
  );
}
