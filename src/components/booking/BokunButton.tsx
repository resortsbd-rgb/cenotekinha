"use client";

import { useCallback, useState } from "react";
import CalendarModal from "@/components/booking/CalendarModal";
import { WHATSAPP_FALLBACK, getBokunProductId, bokunExperienceSrc } from "@/lib/bokun";
import { useLanguage } from "@/contexts/LanguageContext";
import { trackBookingClick, trackWhatsAppClick } from "@/lib/analytics";

type BokunButtonProps = {
  tourId: string;
  /** Texto del botón (ya traducido por quien llama). */
  label: string;
  /** Mensaje de WhatsApp (ya traducido) para el fallback. */
  whatsappMessage: string;
  /** Nombre del tour para analítica (ya traducido). */
  tourName?: string;
  /** Dónde está el botón, para analítica: "tour_card", "booking_page"… */
  source?: string;
  className?: string;
  /** Se dispara al hacer click, además de la analítica. */
  onInteract?: () => void;
};

export default function BokunButton({
  tourId,
  label,
  whatsappMessage,
  tourName,
  source = "unknown",
  className = "",
  onInteract,
}: BokunButtonProps) {
  const { locale } = useLanguage();
  const productId = getBokunProductId(tourId);
  const [open, setOpen] = useState(false);
  const name = tourName ?? tourId;
  const close = useCallback(() => setOpen(false), []);

  const waUrl = `https://wa.me/${WHATSAPP_FALLBACK}?text=${encodeURIComponent(whatsappMessage)}`;

  // Sin producto activo en Bokun → enlace directo a WhatsApp.
  if (productId == null) {
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          trackWhatsAppClick(source, name);
          onInteract?.();
        }}
        className={className}
      >
        {label}
      </a>
    );
  }

  // Producto activo → abre el calendario de Bókun (calendario + pago) en una ventana propia.
  // Se crea de cero en cada clic: el cargador de Bókun dejaba el calendario con altura 0
  // al volver a abrirlo en la misma visita.
  return (
    <>
      <button
        type="button"
        className={className}
        data-testid="widget-book-button"
        aria-haspopup="dialog"
        onClick={() => {
          trackBookingClick(tourId, name, source);
          onInteract?.();
          setOpen(true);
        }}
      >
        {label}
      </button>
      {open && (
        <CalendarModal
          src={bokunExperienceSrc(productId, locale)}
          locale={locale}
          tourId={tourId}
          tourName={name}
          source={source}
          whatsappUrl={waUrl}
          onClose={close}
        />
      )}
    </>
  );
}
