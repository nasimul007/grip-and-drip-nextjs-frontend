"use client";
import { colorBackground } from "@/lib/colors";
import { brandSlug } from "@/lib/brand-slug";
import { track } from "@/lib/track";
import { attrsOf, defaultVariant, isOptionAvailable, pickVariantFor, slugifyAttr, variantMatches } from "@/lib/variants";
import { cartImgs } from "@/lib/media";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { usePreviewSlider } from "@/app/context/PreviewSliderContext";
import { updateproductDetails } from "@/redux/features/product-details";
import { useCart } from "@/lib/useCart";
import { discountSaveText, formatPrice, formatWarranty } from "@/lib/format";
import { getKeyDetails, prettyKey } from "@/lib/product-display";
import {
  CONTACT,
  DEFAULT_WARRANTY,
  DELIVERY_TIME,
  PAYMENT_METHODS,
  absoluteUrl,
  telHref,
  whatsappHref,
} from "@/lib/site";
import { BadgeIcon, PhoneIcon, ShieldIcon, TruckIcon, WhatsAppIcon } from "@/components/Common/icons";
import WishlistButton from "@/components/Common/WishlistButton";
import ProductGallery from "./ProductGallery";
import ProductSections from "./ProductSections";
import NotifyMe from "./NotifyMe";
import Stars from "@/components/Common/Stars";
import RecentlyViewed from "@/components/Common/RecentlyViewed";
import { recordView } from "@/lib/recently-viewed";
import type { Product, VariantItem } from "@/types/product";
import type { ShippingRate } from "@/lib/types";
import { useT } from "@/lib/i18n/client";

type Props = {
  product: Product & { categoryName?: string; categorySlug?: string };
  shippingRates?: ShippingRate[];
};

const slugify = slugifyAttr;

const ShopDetails = ({ product, shippingRates = [] }: Props) => {
  const { t } = useT();
  const dispatch = useDispatch();
  const router = useRouter();
  const { openPreviewModal } = usePreviewSlider();
  const { addItem } = useCart();
  const [previewImg, setPreviewImg] = useState(0);
  // The page opens on the primary image; only a shopper's own option pick jumps to a variant image.
  const userPickedOption = useRef(false);
  const [quantity, setQuantity] = useState(1);

  const variants: VariantItem[] = useMemo(
    () => (product.variants || []).filter((v) => v.is_active !== false),
    [product.variants]
  );

  // { attribute: [{ id, title }] } discovered from the variants.
  const variantAttrOptions = useMemo(() => {
    const map: Record<string, { id: string; title: string }[]> = {};
    variants.forEach((v) =>
      Object.entries(v.attributes || {}).forEach(([key, val]) => {
        if (!val) return;
        map[key] ||= [];
        if (!map[key].some((o) => o.id === slugify(String(val)))) {
          map[key].push({ id: slugify(String(val)), title: String(val) });
        }
      })
    );
    return map;
  }, [variants]);

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>(() => {
    // Default to the first in-stock variant, otherwise the first variant.
    return attrsOf(defaultVariant(variants));
  });

  const matchedVariant = variants.find((v) => variantMatches(v, selectedAttrs));

  // Picking an option keeps the other choices when that combination exists,
  // otherwise jumps to the closest existing variant.
  const selectOption = (key: string, value: string) => {
    userPickedOption.current = true;
    const next = pickVariantFor(variants, selectedAttrs, key, value);
    setSelectedAttrs(next ? attrsOf(next) : { ...selectedAttrs, [key]: value });
  };

  const salePrice = Number(matchedVariant?.price_override ?? product.discountedPrice);
  const listPrice = Number(product.price);
  const showListPrice = listPrice > salePrice;
  const saveText = discountSaveText(listPrice, salePrice);
  const stock = Number(matchedVariant?.stock ?? product.stock ?? 0);
  const inStock = stock > 0;

  const images = useMemo(() => {
    const list = [...(product.imgs?.previews || [])];
    const vImg = matchedVariant?.image;
    if (vImg && !list.includes(vImg)) list.push(vImg);
    return list;
  }, [product.imgs, matchedVariant]);

  // Shopping-feed links carry ?variant=<sku>; select that variant after mount
  // (kept client-side so the product page stays statically cached).
  useEffect(() => {
    const sku = new URLSearchParams(window.location.search).get("variant");
    const target = sku ? variants.find((v) => v.sku === sku) : undefined;
    if (target) setSelectedAttrs(attrsOf(target));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Products with variants are listed in the feed per variant, so report the default one.
    track("view_item", {
      value: salePrice,
      items: [
        {
          productId: product.id,
          sku: matchedVariant?.sku,
          name: product.title,
          price: salePrice,
          variant: matchedVariant?.name,
          brand: product.brand,
          category: product.categoryName,
        },
      ],
    });
  }, [product.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const vImg = matchedVariant?.image;
    setPreviewImg(userPickedOption.current && vImg ? Math.max(0, images.indexOf(vImg)) : 0);
    setQuantity(1);
  }, [matchedVariant?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Remember this product for the "Recently viewed" strips.
  useEffect(() => {
    recordView({
      slug: product.slug,
      title: product.title,
      price: Number(product.price),
      discountedPrice: Number(product.discountedPrice),
      image: product.imgs?.previews?.[0] || "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug]);

  const keyDetails = useMemo(
    () => getKeyDetails(product.attributes, product.description),
    [product.attributes, product.description]
  );

  const cartPayload = () => ({
    id: product.id,
    title: product.title,
    price: listPrice,
    discountedPrice: salePrice,
    quantity,
    stock,
    slug: product.slug,
    variantName: matchedVariant?.name,
    variantId: matchedVariant?.id,
    variantSku: matchedVariant?.sku,
    imgs: cartImgs(product.imgs, matchedVariant?.image),
  });

  const handleAddToCart = () => addItem(cartPayload());
  const handleBuyNow = async () => {
    await addItem(cartPayload());
    router.push("/checkout");
  };

  const openZoom = () => {
    dispatch(updateproductDetails({ ...product, imgs: { thumbnails: images, previews: images } }));
    openPreviewModal(previewImg);
  };

  const freeShipping = shippingRates.find((r) => r.free_shipping_minimum);
  const warrantyEntry = Object.entries(product.attributes || {}).find(([k]) =>
    k.toLowerCase().includes("warranty")
  );
  const warrantyPeriod = formatWarranty(product.warrantyMonths, t);
  const warranty = warrantyPeriod
    ? `${warrantyPeriod} ${t("warranty")}`
    : warrantyEntry
      ? `${warrantyEntry[1]} warranty`.replace(/warranty warranty$/i, "warranty")
      : t(DEFAULT_WARRANTY);
  const orderMessage = `Hi, I want to order: ${product.title}${
    matchedVariant ? ` (${matchedVariant.name})` : ""
  } x${quantity} – ${formatPrice(salePrice)}\n${absoluteUrl(`/shop/${product.slug}`)}`;
  const whatsappOrder = whatsappHref(orderMessage);

  const sku = matchedVariant?.sku || product.sku;

  return (
    <>
      <section className="overflow-hidden relative pb-8 pt-5">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex flex-col lg:flex-row gap-6 xl:gap-10">
            <ProductGallery
              images={images}
              alt={matchedVariant ? `${product.title} – ${matchedVariant.name}` : product.title}
              selected={previewImg}
              onSelect={setPreviewImg}
              onZoom={openZoom}
              videoUrl={product.videoUrl || undefined}
            />

            {/* Summary: compact type scale so more information fits above the fold */}
            <div className="min-w-0 flex-1 max-w-[620px] text-[13px] leading-5">
              <h1 className="font-semibold text-lg sm:text-xl leading-snug text-white mb-2">
                {product.title}
              </h1>

              {product.reviews > 0 && product.ratingAverage != null && (
                <a href="#reviews" className="mb-2 inline-flex items-center gap-2 text-brand-muted hover:text-white">
                  <Stars value={product.ratingAverage} size={15} />
                  <span>{product.ratingAverage.toFixed(1)} ({product.reviews} {product.reviews > 1 ? t("reviews") : t("review")})</span>
                </a>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-3 text-[13px]">
                <span className={`font-medium ${!inStock ? "text-red" : stock <= 5 ? "text-yellow" : "text-green"}`}>
                  {inStock ? (stock <= 5 ? t("Only {n} left, order soon", { n: stock }) : t("In stock")) : t("Out of stock")}
                </span>
                {sku && (
                  <span>
                    {t("SKU")}: <span className="text-white">{sku}</span>
                  </span>
                )}
                {product.brand && (
                  <span>
                    {t("Brand")}:{" "}
                    <Link href={`/brand/${brandSlug(product.brand)}`} className="text-white hover:text-brand-accent">
                      {product.brand}
                    </Link>
                  </span>
                )}
                {product.categoryName && product.categorySlug && (
                  <span>
                    {t("Category")}:{" "}
                    <Link href={`/category/${product.categorySlug}`} className="text-white underline hover:text-brand-accent">
                      {product.categoryName}
                    </Link>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3 pb-3 border-b border-brand-border">
                <span className="font-semibold text-xl text-white">{formatPrice(salePrice)}</span>
                {showListPrice && (
                  <>
                    <span className="text-sm line-through text-brand-muted">
                      <span className="sr-only">{t("Regular price")} </span>
                      {formatPrice(listPrice)}
                    </span>
                    <span className="text-xs font-semibold text-brand-dark bg-brand-accent rounded px-1.5 py-0.5">
                      {saveText && t("Save {amount}", { amount: saveText.replace(/^Save /, "") })}
                    </span>
                  </>
                )}
              </div>

              {warrantyPeriod && (
                <p className="mb-3 inline-flex items-center gap-2 rounded-md border border-brand-accent/40 bg-brand-accent/10 px-3 py-1.5 text-sm font-medium text-white">
                  <ShieldIcon className="text-brand-accent" size={16} />
                  {warrantyPeriod} {t("warranty")}
                </p>
              )}

              {/* Key details */}
              {(keyDetails.items.length > 0 || keyDetails.fallback) && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-white mb-1.5">{t("Key details")}</p>
                  {keyDetails.items.length > 0 ? (
                    <ul className="flex flex-col gap-1">
                      {keyDetails.items.map((d) => (
                        <li key={d.label} className="flex gap-2">
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" aria-hidden="true" />
                          <span>
                            <span className="capitalize text-brand-muted">{d.label}:</span>{" "}
                            <span className="text-white">{d.value}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>{keyDetails.fallback}</p>
                  )}
                  <a
                    href="#specification"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById("specification")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="mt-1.5 inline-block text-brand-accent hover:underline"
                  >
                    {t("View full specification")}
                  </a>
                </div>
              )}

              <form onSubmit={(e) => e.preventDefault()}>
                {Object.keys(variantAttrOptions).length > 0 && (
                  <div className="flex flex-col gap-3 border-y border-brand-border mb-4 py-4">
                    {Object.entries(variantAttrOptions).map(([attrKey, options]) => (
                      <fieldset key={attrKey} className="flex items-center gap-3">
                        <legend className="sr-only">{prettyKey(attrKey)}</legend>
                        <span className="min-w-[64px] font-medium text-white capitalize" aria-hidden="true">
                          {prettyKey(attrKey)}:
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          {options.map((opt) => {
                            const checked = selectedAttrs[attrKey] === opt.id;
                            const available = isOptionAvailable(variants, selectedAttrs, attrKey, opt.id);
                            const swatch = attrKey.toLowerCase() === "color" ? colorBackground(opt.title) : null;
                            const isColor = swatch !== null;
                            return (
                              <label
                                key={opt.id}
                                className={`cursor-pointer select-none ${available ? "" : "opacity-50"}`}
                                title={available ? opt.title : `${opt.title} (not available with your current selection)`}
                              >
                                <input
                                  type="radio"
                                  name={attrKey}
                                  value={opt.id}
                                  checked={checked}
                                  className="sr-only peer"
                                  onChange={() => selectOption(attrKey, opt.id)}
                                />
                                {isColor ? (
                                  <span
                                    className={`flex items-center justify-center w-6 h-6 rounded-full border-2 peer-focus-visible:ring-2 ring-brand-accent ${checked ? "border-brand-accent" : "border-transparent"}`}
                                  >
                                    <span className="block w-4 h-4 rounded-full border border-brand-border" style={{ background: swatch ?? undefined }} />
                                    <span className="sr-only">{opt.title}</span>
                                  </span>
                                ) : (
                                  <span
                                    className={`block px-3 py-1.5 rounded-md border text-[13px] font-medium transition peer-focus-visible:ring-2 ring-brand-accent ${
                                      checked
                                        ? "border-brand-accent bg-brand-accent text-brand-dark"
                                        : "border-brand-border bg-brand-card text-white hover:border-brand-accent"
                                    }`}
                                  >
                                    {opt.title}
                                  </span>
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center rounded-md border border-brand-border">
                    <button
                      type="button"
                      aria-label={t("Decrease quantity")}
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="flex items-center justify-center w-9 h-10 text-white hover:text-brand-accent disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="flex items-center justify-center w-10 h-10 border-x border-brand-border text-white text-sm" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={t("Increase quantity")}
                      disabled={quantity >= stock}
                      onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                      className="flex items-center justify-center w-9 h-10 text-white hover:text-brand-accent disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!inStock}
                    className="inline-flex text-sm font-medium text-brand-dark bg-brand-accent h-10 px-5 items-center rounded-md ease-out duration-200 hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {t("Buy now")}
                  </button>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!inStock}
                    className="inline-flex text-sm font-medium text-white bg-brand-card border border-brand-border h-10 px-5 items-center rounded-md ease-out duration-200 hover:bg-brand-hover hover:border-brand-accent disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {inStock ? t("Add to cart") : t("Out of stock")}
                  </button>

                  <WishlistButton
                    item={{
                      id: product.id,
                      title: product.title,
                      price: listPrice,
                      discountedPrice: salePrice,
                      slug: product.slug,
                      imgs: product.imgs,
                    }}
                    className="!w-10 !h-10 !rounded-md"
                  />
                </div>
              </form>

              {!inStock && (
                <NotifyMe slug={product.slug} variantId={matchedVariant?.id} label={matchedVariant?.name || undefined} />
              )}
              {inStock && shippingRates.length > 0 && (
                <p className="mt-3 flex items-center gap-2 text-sm text-brand-muted">
                  <TruckIcon className="shrink-0 text-brand-accent" size={16} />
                  <span>
                    {t("Delivery in")} <span className="text-white">{t(DELIVERY_TIME.insideDhaka)}</span> ({t("Dhaka")}) ·{" "}
                    <span className="text-white">{t(DELIVERY_TIME.outsideDhaka)}</span> ({t("outside")})
                  </span>
                </p>
              )}

              {(CONTACT.phone || whatsappOrder) && (
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {whatsappOrder && (
                    <a
                      href={whatsappOrder}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-md bg-[#0B7A3E] h-10 px-4 text-sm font-medium text-on-solid hover:opacity-90"
                    >
                      <WhatsAppIcon size={18} /> {t("Order on WhatsApp")}
                    </a>
                  )}
                  {CONTACT.phone && (
                    <a
                      href={telHref(CONTACT.phone)}
                      className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-md border border-brand-border h-10 px-4 text-sm font-medium text-white hover:border-brand-accent"
                    >
                      <PhoneIcon size={16} /> {t("Call to order")}
                    </a>
                  )}
                </div>
              )}

              <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <li className="flex flex-col items-center gap-1 rounded-lg border border-brand-border bg-brand-card p-2.5">
                  <ShieldIcon className="text-brand-accent" size={18} />
                  <span className="text-white">{t("100% original")}</span>
                </li>
                <li className="flex flex-col items-center gap-1 rounded-lg border border-brand-border bg-brand-card p-2.5">
                  <BadgeIcon className="text-brand-accent" size={18} />
                  <span className="text-white">{warranty}</span>
                </li>
                <li className="flex flex-col items-center gap-1 rounded-lg border border-brand-border bg-brand-card p-2.5">
                  <TruckIcon className="text-brand-accent" size={18} />
                  <span className="text-white">{t("Cash on delivery")}</span>
                </li>
              </ul>

              <ul className="mt-3 rounded-lg border border-brand-border bg-brand-card divide-y divide-brand-border">
                {shippingRates.length > 0 && (
                  <li className="px-3.5 py-2.5">
                    <p className="text-white font-medium mb-0.5">{t("Delivery")}</p>
                    <ul>
                      {shippingRates.map((r) => (
                        <li key={r.id}>
                          {r.area_type === "inside_dhaka" ? t("Inside Dhaka") : t("Outside Dhaka")}:{" "}
                          <span className="text-white">{formatPrice(r.charge)}</span>
                          <span className="text-brand-muted">
                            {" "}· {t(r.area_type === "inside_dhaka" ? DELIVERY_TIME.insideDhaka : DELIVERY_TIME.outsideDhaka)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {freeShipping && (
                      <p className="mt-0.5 text-brand-accent">
                        {t("Free delivery on orders over {amount}", { amount: formatPrice(freeShipping.free_shipping_minimum) })}
                      </p>
                    )}
                  </li>
                )}
                <li className="px-3.5 py-2.5">
                  <span className="text-white font-medium">{t("Payment")}: </span>
                  {PAYMENT_METHODS.map((m) => t(m)).join(" · ")}
                </li>
                <li className="px-3.5 py-2.5 flex flex-wrap gap-x-4 gap-y-1">
                  <Link href="/return-policy" className="text-brand-accent hover:underline">{t("Return policy")}</Link>
                  <Link href="/warranty-policy" className="text-brand-accent hover:underline">{t("Warranty policy")}</Link>
                  <Link href="/shipping-policy" className="text-brand-accent hover:underline">{t("Delivery info")}</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <ProductSections
        title={product.title}
        description={product.description}
        attributes={product.attributes}
        brand={product.brand}
        sku={product.sku}
        categoryName={product.categoryName}
        slug={product.slug}
        reviewCount={product.reviews}
      />

      <RecentlyViewed excludeSlug={product.slug} className="bg-brand-dark pb-24 pt-6 lg:pb-10" />

      {/* Sticky add-to-cart for small screens */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-999 bg-brand-surface border-t border-brand-border px-4 py-3 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold">{formatPrice(salePrice)}</p>
          <p className={`text-xs ${inStock ? "text-green" : "text-red"}`}>{inStock ? t("In stock") : t("Out of stock")}</p>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock}
          className="text-sm font-medium text-white bg-brand-card border border-brand-border py-2.5 px-4 rounded-md disabled:opacity-40"
        >
          {t("Add to cart")}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!inStock}
          className="text-sm font-medium text-brand-dark bg-brand-accent py-2.5 px-4 rounded-md disabled:opacity-40"
        >
          {t("Buy now")}
        </button>
      </div>
      <div className="lg:hidden h-18" aria-hidden="true" />
    </>
  );
};

export default ShopDetails;
