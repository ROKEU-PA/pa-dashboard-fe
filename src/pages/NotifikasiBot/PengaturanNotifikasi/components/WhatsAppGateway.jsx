import React, { useEffect, useMemo, useState } from "react";
import {
  MessageCircle,
  Search,
  Inbox,
  RefreshCw,
  LogOut,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

const ITEMS_PER_PAGE = 5;
const COLUMN_COUNT = 3;

const normalizeGroup = (group) => ({
  id: String(group?.id ?? ""),
  name: String(group?.name ?? ""),
});

function ConnectionBadge({ loading, connected }) {
  if (loading) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:bg-slate-700 dark:text-slate-400">
        Memeriksa...
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        connected
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
          : "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400"
      }`}
    >
      {connected ? "Terhubung" : "Tidak terhubung"}
    </span>
  );
}

function LogoutConfirm({ open, loading, error, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !loading) onCancel?.();
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-logout-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel?.();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
            <AlertCircle size={18} />
          </div>

          <div>
            <h3
              id="wa-logout-title"
              className="text-sm font-bold text-slate-800 dark:text-slate-100"
            >
              Logout akun WhatsApp?
            </h3>

            <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
              Sesi gateway akan terputus dan notifikasi berhenti terkirim
              sampai akun baru dihubungkan lewat scan QR Code.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
          >
            <AlertCircle size={14} className="mt-px shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-4 text-[12px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-4 text-[12px] font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <LogOut size={14} />
                Ya, logout
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WhatsAppGateway({
  groups = [],
  loading = false,
  error = "",
  onRefresh,
  onLogout,
}) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const connected = !error;

  const normalizedGroups = useMemo(() => {
    const source = Array.isArray(groups) ? groups : [];
    return source.map(normalizeGroup);
  }, [groups]);

  const filteredGroups = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return normalizedGroups;

    return normalizedGroups.filter(
      (group) =>
        group.name.toLowerCase().includes(keyword) ||
        group.id.toLowerCase().includes(keyword)
    );
  }, [normalizedGroups, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredGroups.length / ITEMS_PER_PAGE)
  );

  const safePage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedGroups = filteredGroups.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const startItem =
    filteredGroups.length > 0 ? (safePage - 1) * ITEMS_PER_PAGE + 1 : 0;

  const endItem = Math.min(safePage * ITEMS_PER_PAGE, filteredGroups.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const openLogoutConfirm = () => {
    setLogoutError("");
    setConfirmOpen(true);
  };

  const closeLogoutConfirm = () => {
    if (loggingOut) return;

    setConfirmOpen(false);
    setLogoutError("");
  };

  const handleConfirmLogout = async () => {
    if (!onLogout || loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await onLogout();
      setConfirmOpen(false);
    } catch (err) {
      // Pesan error ditampilkan di dalam dialog.
      setLogoutError(err?.message || "Gagal logout akun WhatsApp.");
    } finally {
      setLoggingOut(false);
    }
  };

  const pageButtonClass =
    "flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800";

  return (
    <section className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <MessageCircle size={17} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Gateway WhatsApp
              </h2>
              <ConnectionBadge loading={loading} connected={connected} />
            </div>

            <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
              Daftar grup dari akun WhatsApp yang sedang tersambung.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || loggingOut}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Muat ulang
          </button>

          {/* Tombol logout muncul jika parent mengirim onLogout. */}
          {onLogout && (
            <button
              type="button"
              onClick={openLogoutConfirm}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-[11px] font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-500/10"
            >
              <LogOut size={13} />
              Logout
            </button>
          )}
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
            placeholder="Cari nama grup atau ID grup..."
            aria-label="Cari grup WhatsApp"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="mx-2 mb-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full min-w-[560px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[8%]" />
            <col className="w-[52%]" />
            <col className="w-[40%]" />
          </colgroup>

          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800">
              <th className="px-3 py-3 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                No.
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                ID Grup WhatsApp
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Nama Grup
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
                      Memuat daftar grup WhatsApp...
                    </p>
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={COLUMN_COUNT} className="py-12">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400">
                      <AlertCircle size={20} />
                    </div>

                    <p className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-200">
                      Daftar grup tidak tersedia
                    </p>

                    <p className="mt-1 max-w-sm text-[11px] text-slate-400 dark:text-slate-500">
                      {error}
                    </p>
                  </div>
                </td>
              </tr>
            ) : paginatedGroups.length > 0 ? (
              paginatedGroups.map((group, index) => (
                <tr
                  key={group.id || index}
                  className="border-b border-slate-100 transition-colors hover:bg-slate-50/70 last:border-0 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <td className="px-3 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
                    {(safePage - 1) * ITEMS_PER_PAGE + index + 1}
                  </td>

                  <td className="px-3 py-3">
                    <span className="break-all font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {group.id}
                    </span>
                  </td>

                  <td className="px-3 py-3 text-xs font-medium text-slate-700 dark:text-slate-100">
                    {group.name || "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={COLUMN_COUNT} className="py-12">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                      <Inbox size={20} />
                    </div>

                    <p className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-200">
                      {search ? "Grup tidak ditemukan" : "Belum ada grup"}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      {search
                        ? "Coba gunakan kata kunci pencarian lain."
                        : "Akun WhatsApp yang tersambung belum tergabung di grup mana pun."}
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
            {filteredGroups.length}
          </span>{" "}
          grup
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

      <LogoutConfirm
        open={confirmOpen}
        loading={loggingOut}
        error={logoutError}
        onCancel={closeLogoutConfirm}
        onConfirm={handleConfirmLogout}
      />
    </section>
  );
}