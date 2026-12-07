import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Layers3,
} from "lucide-react";

const MAX_VISIBLE_PAGES = 5;

const NotificationPagination = ({
  currentPage = 1,
  totalPages,
  totalData = 0,
  perPage = 10,
  onPageChange,
}) => {
  // ==========================================
  // NORMALIZE PAGINATION
  // ==========================================

  const safeTotalData = Math.max(0, Number(totalData) || 0);
  const safePerPage = Math.max(1, Number(perPage) || 10);

  const calculatedTotalPages = Math.ceil(safeTotalData / safePerPage);

  const safeTotalPages = Math.max(
    1,
    Number(totalPages) > 0 ? Number(totalPages) : calculatedTotalPages
  );

  const safeCurrentPage = Math.min(
    Math.max(1, Number(currentPage) || 1),
    safeTotalPages
  );

  // ==========================================
  // PAGE NUMBERS
  // ==========================================

  const getPageNumbers = () => {
    const pages = [];

    let startPage = Math.max(
      1,
      safeCurrentPage - Math.floor(MAX_VISIBLE_PAGES / 2)
    );

    const endPage = Math.min(
      safeTotalPages,
      startPage + MAX_VISIBLE_PAGES - 1
    );

    if (endPage - startPage + 1 < MAX_VISIBLE_PAGES) {
      startPage = Math.max(1, endPage - MAX_VISIBLE_PAGES + 1);
    }

    for (let page = startPage; page <= endPage; page += 1) {
      pages.push(page);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  // ==========================================
  // DATA RANGE
  // ==========================================

  const startData =
    safeTotalData === 0 ? 0 : (safeCurrentPage - 1) * safePerPage + 1;

  const endData = Math.min(safeCurrentPage * safePerPage, safeTotalData);

  // ==========================================
  // HANDLER
  // ==========================================

  const handlePageChange = (page) => {
    if (page < 1 || page > safeTotalPages || page === safeCurrentPage) {
      return;
    }

    onPageChange?.(page);
  };

  // ==========================================
  // STYLING
  // ==========================================

  const navigationButtonClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-blue-500 dark:hover:bg-blue-950/40 dark:hover:text-blue-400 dark:disabled:hover:border-slate-700 dark:disabled:hover:bg-slate-800 dark:disabled:hover:text-slate-400";

  // ==========================================
  // RETURN
  // ==========================================

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 bg-white px-5 py-4 dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      {/* DATA INFORMATION */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <Layers3 size={17} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Menampilkan{" "}
            <span className="font-bold text-blue-700 dark:text-blue-400">
              {startData.toLocaleString("id-ID")}–
              {endData.toLocaleString("id-ID")}
            </span>{" "}
            <span className="font-medium text-slate-400 dark:text-slate-500">
              dari
            </span>{" "}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {safeTotalData.toLocaleString("id-ID")}
            </span>{" "}
            data
          </p>

          <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
            Riwayat pengiriman notifikasi
          </p>
        </div>
      </div>

      {/* PAGINATION CONTROLS */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-2 hidden text-xs font-medium text-slate-400 dark:text-slate-500 sm:block">
          Halaman
        </span>

        {/* HALAMAN PERTAMA */}
        <button
          type="button"
          onClick={() => handlePageChange(1)}
          disabled={safeCurrentPage <= 1}
          aria-label="Halaman pertama"
          title="Halaman pertama"
          className={navigationButtonClass}
        >
          <ChevronsLeft size={16} />
        </button>

        {/* HALAMAN SEBELUMNYA */}
        <button
          type="button"
          onClick={() => handlePageChange(safeCurrentPage - 1)}
          disabled={safeCurrentPage <= 1}
          aria-label="Halaman sebelumnya"
          title="Halaman sebelumnya"
          className={navigationButtonClass}
        >
          <ChevronLeft size={17} />
        </button>

        {/* NOMOR HALAMAN */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((page) => {
            const isActive = safeCurrentPage === page;

            return (
              <button
                key={page}
                type="button"
                onClick={() => handlePageChange(page)}
                aria-current={isActive ? "page" : undefined}
                aria-label={`Halaman ${page}`}
                className={`flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg px-3 text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? "bg-[#173D70] text-white shadow-sm shadow-blue-900/20 dark:bg-blue-600 dark:text-white"
                    : "border border-transparent bg-transparent text-slate-500 hover:border-blue-100 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-400 dark:hover:border-blue-900 dark:hover:bg-blue-950/50 dark:hover:text-blue-400"
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* HALAMAN BERIKUTNYA */}
        <button
          type="button"
          onClick={() => handlePageChange(safeCurrentPage + 1)}
          disabled={safeCurrentPage >= safeTotalPages}
          aria-label="Halaman berikutnya"
          title="Halaman berikutnya"
          className={navigationButtonClass}
        >
          <ChevronRight size={17} />
        </button>

        {/* HALAMAN TERAKHIR */}
        <button
          type="button"
          onClick={() => handlePageChange(safeTotalPages)}
          disabled={safeCurrentPage >= safeTotalPages}
          aria-label="Halaman terakhir"
          title="Halaman terakhir"
          className={navigationButtonClass}
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default NotificationPagination;