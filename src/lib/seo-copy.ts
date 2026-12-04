import { SITE_NAME } from "@/lib/site";

/**
 * Default intro copy for category and brand pages with no hand-written text.
 * Mixes natural English and Bangla search phrases ("price in Bangladesh", "দাম"),
 * since shoppers search both ways. Text written in the admin always wins.
 */

const BANGLA_TERMS: Array<[RegExp, string]> = [
  [/charg/i, "চার্জার"],
  [/ear(phone|bud|pod)|headphone|headset/i, "ইয়ারফোন"],
  [/watch/i, "স্মার্টওয়াচ"],
  [/cable/i, "ক্যাবল"],
  [/speaker/i, "স্পিকার"],
  [/power ?bank/i, "পাওয়ার ব্যাংক"],
];

function banglaTerm(name: string): string | null {
  return BANGLA_TERMS.find(([re]) => re.test(name))?.[1] ?? null;
}

/** How a category is named in titles, headings and intro copy. */
export type CategoryLabel = { title: string; heading: string; inText: string };

const plural = (word: string) =>
  /s$/i.test(word) ? word
  : /[^aeiou]y$/i.test(word) ? word.replace(/y$/i, "ies")
  : /(ch|sh|x)$/i.test(word) ? `${word}es`
  : `${word}s`;

/**
 * Brand sub-categories repeat under several parents (Apple under Charger, Cable, ...).
 * A name used more than once gets its parent added so every page reads differently.
 */
export function categoryLabel(name: string, parent: string | undefined, allNames: string[]): CategoryLabel {
  const same = allNames.filter((n) => n.toLowerCase() === name.toLowerCase()).length;
  if (!parent || same < 2) return { title: name, heading: name, inText: name.toLowerCase() };
  return {
    title: `${name} ${parent}`,
    heading: `${name} ${plural(parent)}`,
    inText: `${name} ${plural(parent).toLowerCase()}`,
  };
}

export function categoryIntro(label: CategoryLabel, productCount: number): string {
  const name = label.title;
  const bn = banglaTerm(name);
  return (
    `Buy original ${label.inText} online in Bangladesh at ${SITE_NAME}. ` +
    `Compare ${productCount} ${productCount === 1 ? "product" : "products"} with genuine quality, warranty where applicable, ` +
    `cash on delivery and fast delivery across Bangladesh.` +
    (bn ? ` ${bn} এর সেরা দাম ও অরিজিনাল পণ্য — ${name} price in Bangladesh.` : "")
  );
}

export function brandIntro(name: string, productCount: number): string {
  return (
    `Buy original ${name} products in Bangladesh at ${SITE_NAME}. Browse ${productCount} ${name} ` +
    `${productCount === 1 ? "product" : "products"} with genuine quality, warranty where applicable, ` +
    `cash on delivery and fast delivery across Bangladesh. ${name} এর অরিজিনাল পণ্যের দাম ও অফার।`
  );
}
