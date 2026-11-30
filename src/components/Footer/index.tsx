import Link from "next/link";
import { getCategoryTree } from "@/lib/server-api";
import { CONTACT, PAYMENT_METHODS, SITE_NAME, SOCIAL, telHref, whatsappHref } from "@/lib/site";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/Common/icons";
import { POLICIES } from "@/lib/policies";
import { getT } from "@/lib/i18n";

const linkClass = "ease-out duration-200 text-white hover:text-brand-accent";

const Footer = async () => {
  const { t } = await getT();
  const year = new Date().getFullYear();
  const categories = (await getCategoryTree()).slice(0, 6);
  const wa = whatsappHref();
  const socials = [
    { href: SOCIAL.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: SOCIAL.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: SOCIAL.youtube, label: "YouTube", Icon: YouTubeIcon },
    { href: wa || "", label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((s) => s.href);

  return (
    <footer className="overflow-hidden border-t border-brand-border">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap xl:flex-nowrap gap-10 xl:gap-19 xl:justify-between pt-17.5 xl:pt-22.5 pb-10 xl:pb-15">
          <div className="max-w-[330px] w-full">
            <p className="mb-5 text-custom-1 font-medium text-white">{SITE_NAME}</p>
            <p className="text-custom-sm text-brand-muted mb-6">
              {t("Original gadgets and mobile accessories with cash on delivery across Bangladesh.")}
            </p>
            <address className="not-italic flex flex-col gap-3 text-white">
              <span>{CONTACT.address}</span>
              {CONTACT.phone && (
                <a href={telHref(CONTACT.phone)} className={linkClass}>
                  {CONTACT.phone}
                </a>
              )}
              {CONTACT.whatsappNumbers.length > 0 && (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <WhatsAppIcon size={18} className="text-[#25D366]" />
                  {CONTACT.whatsappNumbers.map((n, i) => (
                    <a
                      key={n}
                      href={`https://wa.me/88${n.replace(/[^\d]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t("WhatsApp us")}: ${n}`}
                      className={linkClass}
                    >
                      {n}
                      {i < CONTACT.whatsappNumbers.length - 1 ? "," : ""}
                    </a>
                  ))}
                </span>
              )}
              {CONTACT.email && (
                <a href={`mailto:${CONTACT.email}`} className={linkClass}>
                  {CONTACT.email}
                </a>
              )}
            </address>
            {socials.length > 0 && (
              <ul aria-label={t("Follow us")} className="mt-6 flex items-center gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border text-white ease-out duration-200 hover:border-brand-accent hover:bg-brand-accent hover:text-brand-dark"
                    >
                      <Icon size={20} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {categories.length > 0 && (
            <nav aria-label={t("Shop categories")} className="w-full sm:w-auto">
              <p className="mb-7.5 text-custom-1 font-medium text-white">{t("Shop")}</p>
              <ul className="flex flex-col gap-3">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link className={linkClass} href={`/category/${cat.slug}`}>
                      {cat.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link className={linkClass} href="/shop">
                    {t("All products")}
                  </Link>
                </li>
              </ul>
            </nav>
          )}

          <nav aria-label={t("Account")} className="w-full sm:w-auto">
            <p className="mb-7.5 text-custom-1 font-medium text-white">{t("Account")}</p>
            <ul className="flex flex-col gap-3">
              <li><Link className={linkClass} href="/my-account">{t("My Account")}</Link></li>
              <li><Link className={linkClass} href="/signin">{t("Sign in / Register")}</Link></li>
              <li><Link className={linkClass} href="/cart">{t("Cart")}</Link></li>
              <li><Link className={linkClass} href="/wishlist">{t("Wishlist")}</Link></li>
            </ul>
          </nav>

          <nav aria-label={t("Help")} className="w-full sm:w-auto">
            <p className="mb-7.5 text-custom-1 font-medium text-white">{t("Help")}</p>
            <ul className="flex flex-col gap-3">
              <li><Link className={linkClass} href="/contact">{t("Contact us")}</Link></li>
              <li><Link className={linkClass} href="/track-order">{t("Track your order")}</Link></li>
              {POLICIES.map((p) => (
                <li key={p.slug}>
                  <Link className={linkClass} href={`/${p.slug}`}>{t(p.title)}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="py-5 xl:py-7.5 bg-brand-dark">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex gap-5 flex-wrap items-center justify-between">
            <p className="text-brand-muted font-medium">
              &copy; {year} {SITE_NAME}. {t("All rights reserved.")}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-medium">{t("We accept:")}</p>
              <ul className="flex flex-wrap items-center gap-2">
                {PAYMENT_METHODS.map((method) => (
                  <li
                    key={method}
                    className="text-custom-xs text-white border border-brand-border rounded-md px-2.5 py-1"
                  >
                    {t(method)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
