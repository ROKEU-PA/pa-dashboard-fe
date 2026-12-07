import React, { useMemo, useState } from "react";
import {
  MessageCircle,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Link2,
} from "lucide-react";

const ITEMS_PER_PAGE = 7;
const MAX_PAGE_BUTTONS = 5;
const COLUMN_COUNT = 7;

// ==========================================
// HELPER
// ==========================================

const toBool = (value) =>
  value === true ||
  value === 1 ||
  value === "1" ||
  value === "true";

const getGroupId = (group) => group?._id ?? group?.id ?? null;

// Backend: pic_phone_numbers berupa array string datar
const getPicList = (group) => {
  const phones = Array.isArray(group?.pic_phone_numbers)
    ? group.pic_phone_numbers
    : [];

  return [
    ...new Set(
      phones
        .map((phone) => String(phone ?? "").trim())
        .filter(Boolean)
    ),
  ];
};

const getGroupSearchValues = (group) => [
  group?.group_name,
  group?.biro_code,
  group?.wa_group_id,
  ...getPicList(group),
];

const getPageNumbers = (current, total, max = MAX_PAGE_BUTTONS) => {
  const half = Math.floor(max / 2);

  let start = Math.max(1, current - half);
  const end = Math.min(total, start + max - 1);

  start = Math.max(1, end - max + 1);

  return Array.from(
    { length: end - start + 1 },
    (_, index) => start + index
  );
};

// ==========================================
// COMPONENT
// ==========================================

const WhatsAppGroup = ({
  groups = [],
  loading = false,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
}) => {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredGroups = useMemo(() => {
    const source = Array.isArray(groups) ? groups : [];
    const keyword = search.toLowerCase().trim();

    if (!keyword) return source;

    return source.filter((group) =>
      getGroupSearchValues(group).some((value) =>
        String(value ?? "").toLowerCase().includes(keyword)
      )
    );
  }, [groups, search]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredGroups.length / ITEMS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(
    Math.max(currentPage, 1),
    totalPages
  );

  const currentGroups = filteredGroups.slice(
    (safeCurrentPage - 1) * ITEMS_PER_PAGE,
    safeCurrentPage * ITEMS_PER_PAGE
  );

  const startItem =
    filteredGroups.length === 0
      ? 0
      : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    filteredGroups.length
  );

  const pageNumbers = getPageNumbers(safeCurrentPage, totalPages);

  // ==========================================
  // HANDLERS
  // ==========================================

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const runAction = async (group, action) => {
    const id = getGroupId(group);

    if (!action || busyId !== null) return;

    setBusyId(id);

    try {
      await action();
    } catch {
      // Error ditampilkan oleh parent/hook (state `error` atau toast).
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (group) => {
    if (!onDelete) return;

    const groupName = group?.group_name || "grup WhatsApp ini";
    const activeWarning = toBool(group?.is_active)
      ? "\n\nGrup ini masih aktif, notifikasi untuk kode biro ini akan berhenti."
      : "";

    const confirmed = window.confirm(
      `Hapus konfigurasi "${groupName}"?\n\nGrup di aplikasi WhatsApp tidak ikut terhapus, hanya konfigurasi notifikasinya.${activeWarning}`
    );

    if (!confirmed) return;

    // Kirim ID sebagai argumen pertama (sesuai deleteGroup(id) di hook),
    // objek grup sebagai argumen kedua.
    runAction(group, () => onDelete(getGroupId(group), group));
  };

  const handleToggle = (group) => {
    if (!onToggle) return;

    runAction(group, () => onToggle(group));
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <section className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors md:p-5 dark:border-slate-800 dark:bg-slate-900">
      {/* HEADER */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <MessageCircle size={18} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Daftar Grup WhatsApp
            </h2>

            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Kelola grup penerima notifikasi WhatsApp Bot.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={15} />
          Tambah Grup
        </button>
      </div>

      {/* SEARCH */}
      <div className="relative mb-3">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Cari nama grup, kode biro, PIC, atau Group ID..."
          aria-label="Cari grup WhatsApp"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-900/30"
        />

        {search && (
          <button
            type="button"
            onClick={() => handleSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
            title="Hapus pencarian"
            aria-label="Hapus pencarian"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* TABLE */}
      <div className="mx-2 mb-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full min-w-[1000px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[5%]" />
            <col className="w-[20%]" />
            <col className="w-[10%]" />
            <col className="w-[17%]" />
            <col className="w-[26%]" />
            <col className="w-[12%]" />
            <col className="w-[10%]" />
          </colgroup>

          {/* TABLE HEADER */}
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800">
              <th className="px-3 py-3 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                No.
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Nama Grup
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Kode Biro
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                PIC Penerima
              </th>

              <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                WhatsApp Group ID
              </th>

              <th className="px-3 py-3 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Status
              </th>

              <th className="px-3 py-3 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Aksi
              </th>
            </tr>
          </thead>

          {/* TABLE BODY */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={COLUMN_COUNT} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500 dark:border-slate-700 dark:border-t-blue-500" />

                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      Memuat daftar grup...
                    </p>
                  </div>
                </td>
              </tr>
            ) : currentGroups.length > 0 ? (
              currentGroups.map((group, index) => {
                const id = getGroupId(group);
                const isActive = toBool(group?.is_active);
                const isBusy = busyId !== null && busyId === id;
                const picList = getPicList(group);

                return (
                  <tr
                    key={id ?? index}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/60"
                  >
                    {/* NOMOR */}
                    <td className="px-3 py-3 text-center text-[11px] text-slate-600 dark:text-slate-400">
                      {(safeCurrentPage - 1) * ITEMS_PER_PAGE +
                        index +
                        1}
                    </td>

                    {/* NAMA GRUP */}
                    <td className="px-3 py-3">
                      <span
                        title={group?.group_name || undefined}
                        className="block truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100"
                      >
                        {group?.group_name || "-"}
                      </span>
                    </td>

                    {/* KODE BIRO */}
                    <td className="px-3 py-3">
                      {group?.biro_code !== null &&
                      group?.biro_code !== undefined &&
                      group?.biro_code !== "" ? (
                        <span className="inline-flex w-fit max-w-full rounded-md bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                          <span className="truncate">
                            {group.biro_code}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          -
                        </span>
                      )}
                    </td>

                    {/* PIC (opsional): nomor pertama + sisanya sebagai +N */}
                    <td className="px-3 py-3">
                      {picList.length > 0 ? (
                        <div
                          title={picList.join(", ")}
                          className="flex flex-wrap items-center gap-1"
                        >
                          <span className="font-mono text-[10px] text-slate-700 dark:text-slate-200">
                            {picList[0]}
                          </span>

                          {picList.length > 1 && (
                            <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                              +{picList.length - 1}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span
                          title="Belum ada PIC"
                          className="text-[11px] text-slate-400 dark:text-slate-500"
                        >
                          -
                        </span>
                      )}
                    </td>

                    {/* GROUP ID */}
                    <td className="px-3 py-3">
                      {group?.wa_group_id ? (
                        <div
                          title={group.wa_group_id}
                          className="flex items-start gap-1.5"
                        >
                          <Link2
                            size={12}
                            className="mt-0.5 shrink-0 text-blue-500"
                          />

                          <span className="break-all text-[11px] text-blue-600 dark:text-blue-400">
                            {group.wa_group_id}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          -
                        </span>
                      )}
                    </td>

                    {/* STATUS */}
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <span
                          className={`whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-medium ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                          }`}
                        >
                          {isActive ? "Aktif" : "Nonaktif"}
                        </span>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          disabled={isBusy}
                          onClick={() => handleToggle(group)}
                          title={
                            isActive
                              ? "Nonaktifkan grup"
                              : "Aktifkan grup"
                          }
                          aria-label={
                            isActive
                              ? "Nonaktifkan grup"
                              : "Aktifkan grup"
                          }
                          className={`relative h-[17px] w-8 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            isActive
                              ? "bg-emerald-500"
                              : "bg-slate-300 dark:bg-slate-600"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-[13px] w-[13px] rounded-full bg-white shadow-sm transition-all ${
                              isActive ? "left-4" : "left-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </td>

                    {/* ACTION */}
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onEdit?.(group)}
                          title="Edit grup"
                          aria-label="Edit grup"
                          className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:border-blue-800 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
                        >
                          <Pencil size={13} />
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(group)}
                          title="Hapus grup"
                          aria-label="Hapus grup"
                          className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-900 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={COLUMN_COUNT} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                      <MessageCircle size={20} />
                    </div>

                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {search
                        ? "Grup tidak ditemukan"
                        : "Belum ada grup WhatsApp"}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      {search
                        ? "Coba gunakan kata kunci pencarian lain."
                        : "Tambahkan grup WhatsApp untuk mulai mengatur penerima notifikasi."}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          Menampilkan {startItem} - {endItem} dari{" "}
          {filteredGroups.length} grup
        </p>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safeCurrentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              aria-label="Halaman sebelumnya"
              className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={14} />
            </button>

            {pageNumbers.map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                aria-current={
                  safeCurrentPage === page ? "page" : undefined
                }
                className={`h-7 min-w-[1.75rem] rounded-md px-2 text-[10px] font-medium transition ${
                  safeCurrentPage === page
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={safeCurrentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              aria-label="Halaman berikutnya"
              className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default WhatsAppGroup;