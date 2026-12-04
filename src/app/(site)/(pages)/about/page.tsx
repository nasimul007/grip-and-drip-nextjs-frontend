import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/Common/Breadcrumb";
import JsonLd from "@/components/Common/JsonLd";
import SocialLinks from "@/components/Common/SocialLinks";
import { CONTACT, DELIVERY_TIME, SITE_NAME, absoluteUrl, telHref } from "@/lib/site";

const DESCRIPTION = `${SITE_NAME} is an online store in Dhaka, Bangladesh, selling phone cases, chargers, cables, earbuds, headphones, speakers and smartwatches since 2017.`;

export const metadata: Metadata = {
  title: "About us",
  description: DESCRIPTION,
  alternates: { canonical: "/about" },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: `About ${SITE_NAME}`,
  url: absoluteUrl("/about"),
  description: DESCRIPTION,
  about: { "@id": absoluteUrl("/#organization") },
};

const link = "text-brand-accent hover:underline";

export default function AboutPage() {
  const sections: { heading: string; body: React.ReactNode }[] = [
    {
      heading: "Where our products come from",
      body: "We source our products from official distributors and importers.",
    },
    {
      heading: "Delivery across Bangladesh",
      body: (
        <>
          We deliver to all 64 districts: {DELIVERY_TIME.insideDhaka} inside Dhaka and {DELIVERY_TIME.outsideDhaka} outside
          Dhaka. Delivery charges are shown at checkout. See our{" "}
          <Link href="/shipping-policy" className={link}>shipping policy</Link>.
        </>
      ),
    },
    {
      heading: "Pickup in Dhaka",
      body: (
        <>
          You can also collect your order in person in Dhaka.{" "}
          <Link href="/contact" className={link}>Contact us</Link> first to arrange a time.
        </>
      ),
    },
    { heading: "Payment", body: "Cash on delivery, bKash or bank transfer." },
    {
      heading: "Returns and warranty",
      body: (
        <>
          7-day replacement for damaged, defective or wrong items, and warranty as shown on each product. See our{" "}
          <Link href="/return-policy" className={link}>return</Link> and{" "}
          <Link href="/warranty-policy" className={link}>warranty</Link> policies.
        </>
      ),
    },
    {
      heading: "Contact",
      body: (
        <>
          WhatsApp/phone:{" "}
          {CONTACT.whatsappNumbers.map((n, i) => (
            <span key={n}>
              {i > 0 && ", "}
              <a href={telHref(n)} className={link}>{n}</a>
            </span>
          ))}
          {CONTACT.email && (
            <>
              <br />
              Email: <a href={`mailto:${CONTACT.email}`} className={link}>{CONTACT.email}</a>
            </>
          )}
        </>
      ),
    },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      <JsonLd data={schema} />
      <Breadcrumb title={`About ${SITE_NAME}`} items={[{ name: "About us" }]} />
      <article className="max-w-[760px] w-full mx-auto px-4 sm:px-8 xl:px-0 py-8 lg:py-12">
        <p className="mb-8 text-base leading-relaxed text-white">
          {SITE_NAME} is an online store in Dhaka, Bangladesh, selling phone cases, chargers, cables, earbuds,
          headphones, speakers and smartwatches. We have been selling since 2017.
        </p>
        {sections.map((s) => (
          <section key={s.heading} className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-white">{s.heading}</h2>
            <p className="leading-relaxed">{s.body}</p>
          </section>
        ))}
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-white">Follow us</h2>
          <SocialLinks label="Follow us" />
        </section>
      </article>
    </main>
  );
}
