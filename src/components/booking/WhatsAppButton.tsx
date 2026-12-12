"use client";

import { WHATSAPP_FALLBACK } from "@/lib/bokun";
import { trackWhatsAppClick } from "@/lib/analytics";

/** Botón de WhatsApp para tours que también se reservan en línea. */
export default function WhatsAppButton({
  message,
  tourName,
  source,
  className = "",
}: {
  message: string;
  tourName: string;
  source: string;
  className?: string;
}) {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_FALLBACK}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick(source, tourName)}
      className={className}
    >
      WhatsApp
    </a>
  );
}
