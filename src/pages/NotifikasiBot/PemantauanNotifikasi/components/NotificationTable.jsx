import React from "react";
import {
  Eye,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  MessageCircle,
  Info,
  SkipForward,
} from "lucide-react";

const COLUMN_COUNT = 9;

// =====================================================
// HELPER
// =====================================================

const showValue = (value) => {
  if (value === null || value === undefined) return "-";

  const text = String(value).trim();

  return text === "" ? "-" : text;
};

const formatDate = (date) => {
  if (!date || date === "-") return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(parsedDate) + " WIB"
  );
};

const EVENT_LABELS = {
  "spp.submitted": "SPP Masuk",
  "spp.revised": "SPP Direvisi",
  "spp.needs_fix": "Perlu Perbaikan",
};

const getEventLabel = (eventType) => {
  if (!eventType) return "-";

  return EVENT_LABELS[String(eventType).toLowerCase()] || eventType;
};

// =====================================================
// STATUS BADGE
// =====================================================

const STATUS_CONFIG = {
  SUCCESS: {
    label: "Berhasil",
    className:
      "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800",
    icon: CheckCircle2,
  },

  UNCONFIRMED: {
    label: "Belum Terkonfirmasi",
    className:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
    icon: Clock3,
  },

  FAILED: {
    label: "Gagal",
    className:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
    icon: XCircle,
  },

  SKIPPED: {
    label: "Dilewati",
    className:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    icon: SkipForward,
  },
};

const StatusBadge = ({ status }) => {
  const normalizedStatus = String(status || "").toUpperCase();

  const config = STATUS_CONFIG[normalizedStatus] || {
    label: normalizedStatus || "Tidak Diketahui",
    className:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    icon: Info,
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
};

// =====================================================
// NOTIFICATION TABLE
// =====================================================

const NotificationTable = ({
  notifications = [],
  onViewDetail,
  onRefresh,
  loading = false,
  currentPage = 1,
  perPage = 10,
}) => {
  const safeNotifications = Array.isArray(notifications) ? notifications : [];

  const safeCurrentPage = Math.max(1, Number(currentPage) || 1);
  const safePerPage = Math.max(1, Number(perPage) || 10);

  const getRowNumber = (index) =>
    (safeCurrentPage - 1) * safePerPage + index + 1;

  const headerClass = "px-5 py-4 font-semibold";

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
        <div>
          <h3 className="text-base font-semibold text-slate-800 dark:text-white">
            Riwayat Notifikasi
          </h3>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Menampilkan {safeNotifications.length} data pada halaman ini
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        )}
      </div>

      {/* TABLE */}
      <div className="w-full overflow-x-auto">
        <table
          aria-busy={loading}
          className="w-full min-w-[1000px] text-left text-sm"
        >
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <tr>
              <th scope="col" className={headerClass}>
                No.
              </th>

              <th scope="col" className={headerClass}>
                Waktu Dibuat
              </th>

              <th scope="col" className={headerClass}>
                Grup Tujuan
              </th>

              <th scope="col" className={headerClass}>
                Kode Biro
              </th>

              <th scope="col" className={headerClass}>
                Satuan Kerja
              </th>

              <th scope="col" className={headerClass}>
                Jenis Event
              </th>

              <th scope="col" className={headerClass}>
                Nomor SPP
              </th>

              <th scope="col" className={headerClass}>
                Status Kirim
              </th>

              <th scope="col" className={`${headerClass} text-center`}>
                Detail Pesan
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {/* LOADING */}
            {loading ? (
              <tr>
                <td
                  colSpan={COLUMN_COUNT}
                  className="px-5 py-12 text-center text-slate-500 dark:text-slate-400"
                >
                  <RefreshCw
                    size={22}
                    className="mx-auto mb-2 animate-spin text-blue-500"
                  />

                  Memuat data notifikasi...
                </td>
              </tr>
            ) : safeNotifications.length === 0 ? (
              /* EMPTY STATE */
              <tr>
                <td colSpan={COLUMN_COUNT} className="px-5 py-12 text-center">
                  <MessageCircle
                    size={28}
                    className="mx-auto mb-2 text-slate-300 dark:text-slate-600"
                  />

                  <p className="font-medium text-slate-600 dark:text-slate-300">
                    Tidak ada data notifikasi
                  </p>

                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    Data notifikasi belum tersedia atau tidak ditemukan.
                  </p>
                </td>
              </tr>
            ) : (
              /* NOTIFICATION DATA */
              safeNotifications.map((item, index) => (
                <tr
                  key={
                    item.id ??
                    `${item.spp_number || "notification"}-${
                      item.created_at || index
                    }-${index}`
                  }
                  className="transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  {/* NO */}
                  <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                    {getRowNumber(index)}
                  </td>

                  {/* WAKTU */}
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600 dark:text-slate-300">
                    {formatDate(item.created_at)}
                  </td>

                  {/* GRUP */}
                  <td className="px-5 py-4 font-medium text-slate-700 dark:text-slate-200">
                    {showValue(item.group_name)}
                  </td>

                  {/* BIRO */}
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {showValue(item.biro_code)}
                  </td>

                  {/* SATKER */}
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {showValue(item.satker_name)}
                  </td>

                  {/* EVENT */}
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {getEventLabel(item.event_type)}
                  </td>

                  {/* NOMOR SPP */}
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700 dark:text-slate-200">
                    {showValue(item.spp_number)}
                  </td>

                  {/* STATUS */}
                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>

                  {/* DETAIL PESAN */}
                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => onViewDetail?.(item)}
                      className="inline-flex items-center justify-center rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
                      title="Lihat detail dan isi pesan"
                      aria-label="Lihat detail dan isi pesan notifikasi"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default NotificationTable;