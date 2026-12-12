"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { trackCalendarError, trackCalendarOpen, trackWhatsAppClick } from "@/lib/analytics";

// Si en este tiempo no carga el calendario, se ofrece WhatsApp como respaldo.
const CALENDAR_TIMEOUT_MS = 15000;

type CalendarModalProps = {
  src: string;
  locale: "es" | "en";
  tourId: string;
  tourName: string;
  source: string;
  whatsappUrl: string;
  onClose: () => void;
};

export default function CalendarModal({
  src,
  locale,
  tourId,
  tourName,
  source,
  whatsappUrl,
  onClose,
}: CalendarModalProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const closeButton = useRef<HTMLButtonElement>(null);
  const startedAt = useRef(0);
  const timer = useRef<number | null>(null);
  const en = locale === "en";

  useEffect(() => {
    startedAt.current = Date.now();
    timer.current = window.setTimeout(() => {
      setStatus("failed");
      trackCalendarError(tourId, tourName);
    }, CALENDAR_TIMEOUT_MS);

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      if (timer.current != null) window.clearTimeout(timer.current);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [tourId, tourName, onClose]);

  const handleLoad = () => {
    if (timer.current != null) window.clearTimeout(timer.current);
    setStatus("ready");
    trackCalendarOpen(tourId, tourName, Date.now() - startedAt.current);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={en ? `Book ${tourName}` : `Reservar ${tourName}`}
      className="fixed inset-0 z-[1000] flex flex-col bg-white text-[#10231e]"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#10231e]/12 px-4 py-2">
        <p className="truncate text-sm font-bold">{tourName}</p>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="min-h-11 shrink-0 rounded-full border border-[#10231e]/25 px-5 text-sm font-bold"
        >
          {en ? "Close ✕" : "Cerrar ✕"}
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        {status !== "ready" && (
          <p className="absolute inset-x-0 top-10 px-4 text-center text-sm">
            {status === "loading" ? (
              en ? "Loading calendar…" : "Cargando calendario…"
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick(`${source}_fallback`, tourName)}
                className="font-semibold text-[#c9792e] underline underline-offset-4"
              >
                {en ? "Calendar didn’t open? Book on WhatsApp" : "¿No abrió el calendario? Reserva por WhatsApp"}
              </a>
            )}
          </p>
        )}
        <iframe
          src={src}
          title={en ? "Booking calendar" : "Calendario de reserva"}
          onLoad={handleLoad}
          allow="payment *"
          className="relative h-full w-full border-0"
        />
      </div>
    </div>,
    document.body,
  );
}
