import React, { useEffect, useRef } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock3,
  CalendarDays,
  FileText,
  Building2,
  Users,
  MessageCircle,
  AlertCircle,
  X,
  Send,
  Hash,
  Info,
} from "lucide-react";

import { formatMessage } from "@/pages/NotifikasiBot/PengaturanNotifikasi/utils/formatWhatsAppMessage";

// =====================================================
// KONSTANTA
// =====================================================
const STATUS_CONFIG = {
  SUCCESS: {
    label: "Berhasil Dikirim",
    description: "Gateway mengonfirmasi pesan berhasil dikirim.",
    Icon: CheckCircle2,
    color: "text-emerald-700 dark:text-emerald-300",
    background: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-900/60",
    iconBackground: "bg-emerald-100 dark:bg-emerald-900/50",
  },
  UNCONFIRMED: {
    label: "Belum Terkonfirmasi",
    description:
      "Proses pengiriman selesai, tetapi belum ada konfirmasi ID pesan dari Gateway.",
    Icon: Info,
    color: "text-amber-700 dark:text-amber-300",
    background: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-900/60",
    iconBackground: "bg-amber-100 dark:bg-amber-900/50",
  },
  FAILED: {
    label: "Gagal Dikirim",
    description: "Pesan gagal dikirim ke grup WhatsApp.",
    Icon: XCircle,
    color: "text-red-700 dark:text-red-300",
    background: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-900/60",
    iconBackground: "bg-red-100 dark:bg-red-900/50",
  },
  SKIPPED: {
    label: "Dilewati",
    description:
      "Notifikasi tidak dikirim karena pengaturan nonaktif atau konfigurasi tidak tersedia.",
    Icon: Clock3,
    color: "text-slate-700 dark:text-slate-300",
    background: "bg-slate-50 dark:bg-slate-800/60",
    border: "border-slate-200 dark:border-slate-700",
    iconBackground: "bg-slate-200 dark:bg-slate-700",
  },
};

const DEFAULT_STATUS_CONFIG = {
  description: "Informasi status pengiriman tidak tersedia.",
  Icon: Info,
  color: "text-slate-700 dark:text-slate-300",
  background: "bg-slate-50 dark:bg-slate-800/60",
  border: "border-slate-200 dark:border-slate-700",
  iconBackground: "bg-slate-200 dark:bg-slate-700",
};

const EVENT_LABELS = {
  "spp.submitted": "SPP Masuk",
  "spp.revised": "SPP Direvisi",
  "spp.needs_fix": "Perlu Perbaikan",
};

// =====================================================
// HELPER
// =====================================================
const getValue = (...values) => {
  const value = values.find(
    (item) =>
      item !== null && item !== undefined && String(item).trim() !== ""
  );

  return value ?? "-";
};

const formatDate = (value) => {
  if (!value || value === "-") return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
};

const getStatusConfig = (status) => {
  const normalizedStatus = String(status || "").toUpperCase();

  return (
    STATUS_CONFIG[normalizedStatus] || {
      ...DEFAULT_STATUS_CONFIG,
      label: normalizedStatus || "Status Tidak Diketahui",
    }
  );
};

// =====================================================
// KOMPONEN KECIL
// =====================================================
const DetailItem = ({ icon: Icon, label, value, full = false }) => (
  <div className={`flex min-w-0 items-start gap-2.5 ${full ? "sm:col-span-2" : ""}`}>
    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-slate-400 dark:text-slate-500">
      <Icon size={15} strokeWidth={1.8} />
    </div>

    <div className="min-w-0 flex-1">
      <dt className="text-[10px] font-medium leading-4 text-slate-400 dark:text-slate-500">
        {label}
      </dt>

      <dd className="mt-0.5 break-words text-xs font-semibold leading-5 text-slate-700 [overflow-wrap:anywhere] dark:text-slate-200">
        {value}
      </dd>
    </div>
  </div>
);

const SectionTitle = ({ icon: Icon, children }) => (
  <div className="mb-2 flex items-center gap-2">
    <Icon size={14} strokeWidth={1.8} className="text-slate-400 dark:text-slate-500" />

    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {children}
    </h3>
  </div>
);

// =====================================================
// KOMPONEN UTAMA
// =====================================================
const NotificationDetail = ({ open, onClose, notification }) => {
  const closeButtonRef = useRef(null);
  const visible = Boolean(open && notification);

  useEffect(() => {
    if (!visible) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, onClose]);

  useEffect(() => {
    if (!visible) return;

    closeButtonRef.current?.focus();
  }, [visible]);

  if (!visible) return null;

  const status = getStatusConfig(notification.status);
  const StatusIcon = status.Icon;
  const statusKey = String(notification.status || "").toUpperCase();
  const eventType = getValue(notification.event_type);
  const eventKey = String(eventType).toLowerCase();

  const detail = {
    date: formatDate(notification.created_at),
    group: getValue(notification.group_name),
    biroCode: getValue(notification.biro_code),
    satker: getValue(notification.satker_name),
    event: EVENT_LABELS[eventKey] || eventType,
    sppNumber: getValue(notification.spp_number),
    message: getValue(notification.message_body),
    error: getValue(notification.error_reason),
    groupId: getValue(notification.wa_group_id),
  };

  const isFailed = statusKey === "FAILED";
  const isSkipped = statusKey === "SKIPPED";
  const showReason = (isFailed || isSkipped) && detail.error !== "-";

  const detailItems = [
    { icon: FileText, label: "Nomor SPP", value: detail.sppNumber },
    { icon: Send, label: "Jenis Event", value: detail.event },
    { icon: CalendarDays, label: "Waktu Dibuat", value: detail.date },
    { icon: Building2, label: "Kode Biro", value: detail.biroCode },
    { icon: Building2, label: "Satuan Kerja", value: detail.satker, full: true },
    { icon: Users, label: "Grup Tujuan", value: detail.group },
    { icon: Hash, label: "ID Grup WhatsApp", value: detail.groupId },
  ];

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-detail-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        {/* HEADER */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-700">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <FileText size={19} strokeWidth={2} />
            </div>

            <div className="min-w-0">
              <h2
                id="notification-detail-title"
                className="text-sm font-bold text-slate-800 dark:text-white"
              >
                Detail Pesan
              </h2>

              <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                Informasi pengiriman WhatsApp Bot
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY */}
        <div className="scrollbar-thin min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* STATUS PENGIRIMAN */}
          <div
            className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 ${status.background} ${status.border}`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${status.iconBackground} ${status.color}`}
            >
              <StatusIcon size={17} />
            </div>

            <div className="min-w-0">
              <p className={`text-xs font-bold ${status.color}`}>
                {status.label}
              </p>

              <p className="mt-0.5 text-[10px] leading-4 text-slate-500 dark:text-slate-400">
                {status.description}
              </p>
            </div>
          </div>

          {/* INFORMASI PENGIRIMAN */}
          <section>
            <SectionTitle icon={Info}>Informasi Pengiriman</SectionTitle>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-xl border border-slate-100 p-4 sm:grid-cols-2 dark:border-slate-800">
              {detailItems.map((item) => (
                <DetailItem key={item.label} {...item} />
              ))}
            </dl>
          </section>

          {/* ISI PESAN */}
          <section>
            <SectionTitle icon={MessageCircle}>Isi Pesan</SectionTitle>

            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <div className="max-h-64 overflow-y-auto break-words whitespace-pre-wrap text-[11px] leading-[1.8] text-slate-700 [overflow-wrap:anywhere] dark:text-slate-300">
                {detail.message !== "-"
                  ? formatMessage(detail.message)
                  : "Isi pesan notifikasi tidak tersedia."}
              </div>
            </div>
          </section>

          {/* ALASAN GAGAL / DILEWATI */}
          {showReason && (
            <div
              className={`rounded-lg border p-3 ${
                isFailed
                  ? "border-red-100 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30"
                  : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60"
              }`}
            >
              <div
                className={`mb-1.5 flex items-center gap-2 ${
                  isFailed
                    ? "text-red-700 dark:text-red-300"
                    : "text-slate-700 dark:text-slate-300"
                }`}
              >
                <AlertCircle size={15} />

                <p className="text-xs font-bold">
                  {isFailed ? "Informasi Kegagalan" : "Alasan Dilewati"}
                </p>
              </div>

              <p
                className={`break-words text-[11px] leading-5 ${
                  isFailed
                    ? "text-red-600 dark:text-red-300"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {detail.error}
              </p>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex shrink-0 items-center justify-end border-t border-slate-100 px-5 py-3 dark:border-slate-700">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#173B70] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#102d56] focus:outline-none focus:ring-2 focus:ring-[#173B70]/40 active:scale-[0.98]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationDetail;