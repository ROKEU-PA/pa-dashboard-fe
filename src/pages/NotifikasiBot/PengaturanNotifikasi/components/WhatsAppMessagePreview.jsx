import React, { useEffect, useRef } from "react";
import {
  X,
  MessageCircle,
  Users,
  Info,
  CheckCheck,
  AlertCircle,
} from "lucide-react";

import { formatMessage } from "../utils/formatWhatsAppMessage";

const EVENT_NAMES = {
  "spp.submitted": "SPP Masuk",
  "spp.revised": "SPP Direvisi",
  "spp.needs_fix": "Perlu Perbaikan",
};

const getEventName = (event) => {
  if (typeof event === "string") {
    return EVENT_NAMES[event] || event;
  }

  return (
    event?.name ||
    event?.event_name ||
    EVENT_NAMES[event?.event_type] ||
    event?.event_type ||
    "Notifikasi E-SPP"
  );
};

export default function WhatsAppMessagePreview({
  event,
  messageBody = "",
  groupName = "",
  loading = false,
  error = null,
  isSample = true,
  onClose,
}) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!event) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [event, onClose]);

  // Pindahkan fokus ke dalam modal saat dibuka
  useEffect(() => {
    if (!event) return;

    closeButtonRef.current?.focus();
  }, [event]);

  if (!event) return null;

  const eventName = getEventName(event);
  const hasMessage =
    typeof messageBody === "string" && messageBody.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose?.();
        }
      }}
    >
      {/* MODAL */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="whatsapp-preview-title"
        className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              <MessageCircle size={19} />
            </div>

            <div>
              <h2
                id="whatsapp-preview-title"
                className="text-sm font-bold text-slate-800 dark:text-white"
              >
                Preview Pesan WhatsApp
              </h2>

              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                {eventName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup preview"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* CHAT AREA */}
        <div className="overflow-y-auto bg-[#e5ddd5] p-4 dark:bg-[#0b141a]">
          {/* GROUP HEADER */}
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-white p-3 shadow-sm dark:bg-[#202c33]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Users size={19} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                {groupName || "Grup WhatsApp"}
              </p>

              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                Grup tujuan notifikasi
              </p>
            </div>
          </div>

          {/* MESSAGE BUBBLE */}
          <div className="flex justify-start">
            <div className="max-w-[95%] rounded-xl rounded-tl-sm bg-white px-3 py-3 shadow-sm dark:bg-[#202c33]">
              <p className="mb-2 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                E-SPP Notification
              </p>

              {loading ? (
                <div className="flex items-center gap-2 py-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-600 dark:border-slate-600 dark:border-t-emerald-500" />
                  Memuat preview pesan...
                </div>
              ) : error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 py-2 text-xs text-red-600 dark:text-red-400"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />

                  <span>
                    {typeof error === "string"
                      ? error
                      : error?.message ||
                        "Terjadi kesalahan saat memuat preview."}
                  </span>
                </div>
              ) : hasMessage ? (
                <div className="whitespace-pre-wrap break-words text-[11px] leading-[1.8] text-slate-800 dark:text-slate-100">
                  {formatMessage(messageBody)}
                </div>
              ) : (
                <div className="py-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Pesan preview belum tersedia.
                </div>
              )}

              {/* PREVIEW CHECK */}
              {hasMessage && !loading && !error && (
                <div className="mt-2 flex items-center justify-end gap-1">
                  <span className="text-[9px] text-slate-400 dark:text-slate-500">
                    {isSample ? "Contoh" : "Preview"}
                  </span>

                  <CheckCheck
                    size={13}
                    className="text-slate-400 dark:text-slate-500"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="border-t border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
            <Info
              size={15}
              className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
            />

            <p className="text-[10px] leading-5 text-blue-800 dark:text-blue-300">
              {isSample
                ? "Ini hanya contoh tampilan pesan. Isi pesan yang sebenarnya dibuat oleh backend dan bisa berbeda. "
                : "Preview menampilkan isi pesan notifikasi. "}
              Tampilan ini tidak mengirim notifikasi WhatsApp.
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="mt-3 w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          >
            Tutup Preview
          </button>
        </div>
      </div>
    </div>
  );
}