"use client";
import { usePathname } from "next/navigation";
import { MESSENGER_URL } from "@/lib/site";
import { MessengerIcon } from "./icons";
import { useT } from "@/lib/i18n/client";

/** Floating "chat on Messenger" button, stacked just above the WhatsApp one. */
export default function MessengerFloat() {
  const { t } = useT();
  const pathname = usePathname();
  // Same pages as the WhatsApp button, so the two always appear together.
  if (!MESSENGER_URL || /^\/(checkout|cart)/.test(pathname) || /^\/shop\/[^/]+$/.test(pathname)) return null;
  return (
    <a
      href={MESSENGER_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("Chat with us on Messenger")}
      title={t("Chat with us on Messenger")}
      className="fixed left-4 lg:left-auto lg:right-8 bottom-[9.75rem] lg:bottom-[8.75rem] z-999 flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-tr from-[#0099FF] to-[#A033FF] text-on-solid shadow-lg hover:scale-105 transition"
    >
      <MessengerIcon size={28} />
    </a>
  );
}
