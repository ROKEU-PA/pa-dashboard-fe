import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Save,
  RotateCcw,
  Info,
  AlertCircle,
  Loader2,
  MessageSquare,
} from "lucide-react";

import {
  PLACEHOLDERS,
  DEFAULT_TEMPLATES,
  MAX_TEMPLATE_LENGTH,
  getTemplate,
  renderTemplate,
  findUnknownPlaceholders,
} from "../utils/notificationTemplate";
import { formatMessage } from "../utils/formatWhatsAppMessage";

const EVENT_NAMES = {
  "spp.submitted": "SPP Masuk",
  "spp.revised": "SPP Direvisi",
  "spp.needs_fix": "Perlu Perbaikan",
};

const getSubmitErrorMessage = (error) => {
  const fieldErrors = error?.response?.data?.errors;

  if (fieldErrors && typeof fieldErrors === "object") {
    const first = Object.values(fieldErrors)[0];
    const message = Array.isArray(first) ? first[0] : first;

    if (message) return message;
  }

  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Format pesan gagal disimpan."
  );
};

export default function NotificationTemplateForm({
  event,
  onClose,
  onSubmit,
}) {
  const open = Boolean(event);

  const [template, setTemplate] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef(null);

  // Isi textarea saat modal dibuka untuk event tertentu.
  useEffect(() => {
    if (!open) return;

    setTemplate(getTemplate(event));
    setError("");
    setSubmitting(false);
  }, [event, open]);

  // Tutup dengan tombol Escape.
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, submitting, onClose]);

  // Jangan tambah hook baru di bawah baris ini.
  if (!open) return null;

  const eventName = EVENT_NAMES[event.event_type] || event.event_type;
  const previewText = renderTemplate(template);

  // Sisipkan placeholder di posisi kursor.
  const insertPlaceholder = (key) => {
    const token = `{${key}}`;
    const el = textareaRef.current;

    if (!el) {
      setTemplate((prev) => `${prev}${token}`);
      return;
    }

    const start = el.selectionStart ?? template.length;
    const end = el.selectionEnd ?? template.length;
    const next = `${template.slice(0, start)}${token}${template.slice(end)}`;

    setTemplate(next);
    setError("");

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + token.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleReset = () => {
    setTemplate(DEFAULT_TEMPLATES[event.event_type] || "");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const value = template.trim();

    if (!value) {
      setError("Format pesan tidak boleh kosong.");
      return;
    }

    if (value.length > MAX_TEMPLATE_LENGTH) {
      setError(`Format pesan maksimal ${MAX_TEMPLATE_LENGTH} karakter.`);
      return;
    }

    const unknown = findUnknownPlaceholders(value);

    if (unknown.length > 0) {
      setError(`Placeholder tidak dikenal: ${unknown.join(", ")}`);
      return;
    }

    if (typeof onSubmit !== "function") {
      setError("Fungsi penyimpanan format pesan belum tersedia.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await onSubmit(event, value);
      onClose?.();
    } catch (err) {
      setError(getSubmitErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-form-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
        {/* HEADER */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <MessageSquare size={17} />
            </div>

            <div>
              <h2
                id="template-form-title"
                className="text-sm font-bold text-slate-800 dark:text-white"
              >
                Edit Format Pesan
              </h2>

              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {eventName}{" "}
                <span className="font-mono">({event.event_type})</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup form"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
            {/* TEXTAREA */}
            <div>
              <label
                htmlFor="template-body"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Format pesan <span className="text-red-500">*</span>
              </label>

              <textarea
                id="template-body"
                ref={textareaRef}
                rows={8}
                value={template}
                disabled={submitting}
                onChange={(e) => {
                  setTemplate(e.target.value);
                  setError("");
                }}
                className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs leading-5 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-blue-500 dark:focus:ring-blue-900/30 dark:disabled:bg-slate-800"
              />

              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
                <span>Gunakan *teks* untuk huruf tebal.</span>
                <span>
                  {template.length}/{MAX_TEMPLATE_LENGTH}
                </span>
              </div>
            </div>

            {/* PLACEHOLDER */}
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Placeholder
              </p>

              <div className="flex flex-wrap gap-1.5">
                {PLACEHOLDERS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => insertPlaceholder(item.key)}
                    disabled={submitting}
                    title={`Sisipkan ${item.label}`}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                  >
                    {`{${item.key}}`}
                  </button>
                ))}
              </div>
            </div>

            {/* PREVIEW LANGSUNG */}
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                Preview (data contoh)
              </p>

              <div className="rounded-lg bg-[#e5ddd5] p-3 dark:bg-[#0b141a]">
                <div className="max-w-[95%] whitespace-pre-wrap break-words rounded-xl rounded-tl-sm bg-white px-3 py-2.5 text-[11px] leading-[1.8] text-slate-800 shadow-sm dark:bg-[#202c33] dark:text-slate-100">
                  {previewText && previewText.trim()
                    ? formatMessage(previewText)
                    : "Format pesan masih kosong."}
                </div>
              </div>
            </div>

            {/* INFO */}
            <div className="flex gap-2 rounded-lg border border-blue-100 bg-blue-50 p-2.5 dark:border-blue-900/40 dark:bg-blue-950/30">
              <Info size={14} className="mt-0.5 shrink-0 text-blue-500" />

              <p className="text-[10px] leading-relaxed text-blue-700 dark:text-blue-300">
                Placeholder diganti dengan data SPP yang sebenarnya saat
                notifikasi dikirim. Preview di atas memakai data contoh.
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
              >
                <AlertCircle size={14} className="mt-px shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
            <button
              type="button"
              onClick={handleReset}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw size={13} />
              Kembalikan bawaan
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save size={13} />
                    Simpan
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}