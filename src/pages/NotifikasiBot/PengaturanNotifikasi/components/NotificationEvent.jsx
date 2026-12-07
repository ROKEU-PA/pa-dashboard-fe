import React, { useMemo, useState, useEffect } from "react";
import {
  Bell,
  Mail,
  Inbox,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertCircle,
  RefreshCw,
  Eye,
  Pencil,
} from "lucide-react";

import { getTemplate } from "../utils/notificationTemplate";

const ITEMS_PER_PAGE = 5;
const COLUMN_COUNT = 6;
const EVENT_CONFIG = {
  "spp.submitted": {
    name: "SPP Masuk",
    description: "Notifikasi ketika pengajuan SPP berhasil dikirim.",
    icon: Mail,
    color:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  "spp.revised": {
    name: "SPP Direvisi",
    description: "Notifikasi ketika SPP direvisi setelah perbaikan.",
    icon: RefreshCw,
    color:
      "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  },
  "spp.needs_fix": {
    name: "Perlu Perbaikan",
    description: "Notifikasi ketika SPP perlu diperbaiki.",
    icon: AlertCircle,
    color:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  },
};

const FALLBACK_COLOR =
  "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300";

const EVENT_ORDER = ["spp.submitted", "spp.revised", "spp.needs_fix"];

const normalizeEvent = (event) => {
  const eventType = String(event?.event_type || "").toLowerCase();
  const config = EVENT_CONFIG[eventType] || {};

  return {
    ...event,
    event_type: eventType,
    name: config.name || event?.name || eventType || "Jenis Notifikasi",
    description:
      config.description ||
      event?.description ||
      "Pengaturan notifikasi untuk aktivitas pengajuan SPP.",
    is_enabled:
      event?.is_enabled === true ||
      event?.is_enabled === 1 ||
      event?.is_enabled === "1" ||
      event?.is_enabled === "true",
  };
};

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-semibold ${
        active
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
          : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
      }`}
    >
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

function ToggleSwitch({ checked, disabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-[19px] w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
      }`}
    >
      <span
        className={`inline-block h-[15px] w-[15px] transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-[18px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function EventTypeBadge({ type }) {
  const config = EVENT_CONFIG[type] || {};
  const Icon = config.icon || Mail;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${
        config.color || FALLBACK_COLOR
      }`}
    >
      <Icon size={11} />
      {type}
    </span>
  );
}

function EventRow({ event, index, disabled, onToggle, onPreview, onEdit }) {
  const active = event.is_enabled;
  const config = EVENT_CONFIG[event.event_type] || {};
  const Icon = config.icon || Mail;
  const template = getTemplate(event);
  const isCustom = String(event?.message_template ?? "").trim().length > 0;

  return (
    <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50/70 last:border-0 dark:border-slate-800 dark:hover:bg-slate-800/60">
      {/* Nomor */}
      <td className="px-3 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
        {index}
      </td>

      {/* Jenis event */}
      <td className="px-3 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              config.color || FALLBACK_COLOR
            }`}
          >
            <Icon size={17} />
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-100">
              {event.name}
            </p>

            <div className="mt-1">
              <EventTypeBadge type={event.event_type} />
            </div>
          </div>
        </div>
      </td>

      {/* Deskripsi */}
      <td className="px-3 py-3">
        <p className="line-clamp-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
          {event.description}
        </p>
      </td>

      {/* Template pesan */}
      <td className="px-3 py-3">
        <span
          className={`mb-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${
            isCustom
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
          }`}
        >
          {isCustom ? "Kustom" : "Bawaan"}
        </span>

        <div className="flex items-start gap-2">
          <p
            title={template}
            className="line-clamp-3 min-w-0 flex-1 whitespace-pre-line break-words rounded-md bg-slate-50 px-2 py-1.5 font-mono text-[10px] leading-4 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
          >
            {template || "Belum ada format pesan."}
          </p>

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(event)}
              title="Edit format pesan"
              aria-label={`Edit format pesan ${event.name}`}
              className="shrink-0 rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-emerald-800 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
            >
              <Pencil size={13} />
            </button>
          )}
        </div>
      </td>

      {/* Status */}
      <td className="px-3 py-3">
        <div className="flex flex-col items-center justify-center gap-2">
          <StatusBadge active={active} />

          <ToggleSwitch
            checked={active}
            disabled={disabled}
            label={`Ubah status ${event.name}`}
            onChange={(value) => onToggle?.(event, value)}
          />
        </div>
      </td>

      {/* Aksi */}
      <td className="px-3 py-3 text-center">
        {onPreview ? (
          <button
            type="button"
            onClick={() => onPreview(event)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:border-blue-800 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
            title="Preview pesan notifikasi"
          >
            <Eye size={13} />
            Preview
          </button>
        ) : (
          <span className="text-xs text-slate-300 dark:text-slate-600">-</span>
        )}
      </td>
    </tr>
  );
}

export default function NotificationEvent({
  events = [],
  loading = false,
  onToggle,
  onPreview,
  onEdit,
}) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [savingType, setSavingType] = useState("");

  // Body request ke PUT /notification-settings:
  // { event_type: event.event_type, is_enabled: value }
  const handleToggle = async (event, value) => {
    if (!onToggle || savingType) return;

    setSavingType(event.event_type);

    try {
      await onToggle(event, value);
    } catch {
      // Error ditampilkan oleh parent/hook (state `error` atau toast).
    } finally {
      setSavingType("");
    }
  };

  const normalizedEvents = useMemo(() => {
    const source = Array.isArray(events) ? events : [];

    return source.map(normalizeEvent).sort((a, b) => {
      const indexA = EVENT_ORDER.indexOf(a.event_type);
      const indexB = EVENT_ORDER.indexOf(b.event_type);

      return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
    });
  }, [events]);

  const filteredEvents = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return normalizedEvents;

    return normalizedEvents.filter((event) => {
      return (
        event.name.toLowerCase().includes(keyword) ||
        event.description.toLowerCase().includes(keyword) ||
        event.event_type.toLowerCase().includes(keyword) ||
        getTemplate(event).toLowerCase().includes(keyword)
      );
    });
  }, [normalizedEvents, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEvents.length / ITEMS_PER_PAGE)
  );

  const safePage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedEvents = filteredEvents.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const startItem =
    filteredEvents.length > 0 ? (safePage - 1) * ITEMS_PER_PAGE + 1 : 0;

  const endItem = Math.min(safePage * ITEMS_PER_PAGE, filteredEvents.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const pageButtonClass =
    "flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800";

  return (
    <section className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <Bell size={17} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Pengaturan Jenis Event Notifikasi
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
              Aktifkan atau nonaktifkan notifikasi dan atur format pesan untuk
              setiap jenis event.
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 pb-3 pt-3">
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama jenis event, deskripsi, atau format pesan..."
            aria-label="Cari jenis event"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="mx-2 mb-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full min-w-[980px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[5%]" />
            <col className="w-[20%]" />
            <col className="w-[19%]" />
            <col className="w-[33%]" />
            <col className="w-[12%]" />
            <col className="w-[11%]" />
          </colgroup>

          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800">
              <th className="px-3 py-3 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                No.
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Jenis Event
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Deskripsi
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Template Pesan
              </th>

              <th className="px-3 py-3 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Status
              </th>

              <th className="px-3 py-3 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={COLUMN_COUNT} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500 dark:border-slate-700 dark:border-t-blue-500" />

                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      Memuat pengaturan event...
                    </p>
                  </div>
                </td>
              </tr>
            ) : paginatedEvents.length > 0 ? (
              paginatedEvents.map((event, index) => (
                <EventRow
                  key={event.event_type || index}
                  event={event}
                  index={(safePage - 1) * ITEMS_PER_PAGE + index + 1}
                  disabled={savingType === event.event_type}
                  onToggle={handleToggle}
                  onPreview={onPreview}
                  onEdit={onEdit}
                />
              ))
            ) : (
              <tr>
                <td colSpan={COLUMN_COUNT} className="py-12">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                      <Inbox size={20} />
                    </div>

                    <p className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-200">
                      {search ? "Event tidak ditemukan" : "Belum ada jenis event"}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      {search
                        ? "Coba gunakan kata kunci pencarian lain."
                        : "Data pengaturan event belum tersedia dari backend."}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-3 px-4 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          Menampilkan{" "}
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {startItem} - {endItem}
          </span>{" "}
          dari{" "}
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {filteredEvents.length}
          </span>{" "}
          event
        </p>

        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              disabled={safePage === 1}
              aria-label="Halaman pertama"
              className={pageButtonClass}
            >
              <ChevronsLeft size={14} />
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={safePage === 1}
              aria-label="Halaman sebelumnya"
              className={pageButtonClass}
            >
              <ChevronLeft size={14} />
            </button>

            <span className="flex h-8 min-w-[2rem] items-center justify-center rounded-lg bg-blue-600 px-2 text-xs font-semibold tabular-nums text-white">
              {safePage}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={safePage === totalPages}
              aria-label="Halaman berikutnya"
              className={pageButtonClass}
            >
              <ChevronRight size={14} />
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage(totalPages)}
              disabled={safePage === totalPages}
              aria-label="Halaman terakhir"
              className={pageButtonClass}
            >
              <ChevronsRight size={14} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}