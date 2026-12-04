import { SOCIAL, whatsappHref } from "@/lib/site";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from "@/components/Common/icons";

type Props = {
  /** Accessible name for the list, e.g. "Follow us" (already translated). */
  label: string;
  /** Also show the WhatsApp chat icon. */
  withWhatsApp?: boolean;
  className?: string;
};

/** Round icon links to the store's social profiles (footer, About and Contact pages). */
export default function SocialLinks({ label, withWhatsApp = false, className = "" }: Props) {
  const links = [
    { href: SOCIAL.facebook, name: "Facebook", Icon: FacebookIcon },
    { href: SOCIAL.instagram, name: "Instagram", Icon: InstagramIcon },
    { href: SOCIAL.youtube, name: "YouTube", Icon: YouTubeIcon },
    { href: withWhatsApp ? whatsappHref() || "" : "", name: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((s) => s.href);
  if (!links.length) return null;

  return (
    <ul aria-label={label} className={`flex items-center gap-3 ${className}`}>
      {links.map(({ href, name, Icon }) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            title={name}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border text-white ease-out duration-200 hover:border-brand-accent hover:bg-brand-accent hover:text-brand-dark"
          >
            <Icon size={20} />
          </a>
        </li>
      ))}
    </ul>
  );
}
