import React from "react";
import NotificationStats from "./components/NotificationStats";
import NotificationFilter from "./components/NotificationFilter";
import NotificationTable from "./components/NotificationTable";
import NotificationPagination from "./components/NotificationPagination";
import NotificationDetail from "./components/NotificationDetail";
import useNotificationMonitoring from "./hooks/useNotificationMonitoring";

const PemantauanNotifikasi = () => {
  const {
    filteredNotifications,
    paginatedNotifications,
    statistics,
    filters,
    groups,
    satkers,
    events,
    currentPage,
    totalPages,
    pagination,
    selectedNotification,
    isDetailOpen,
    loading,
    error,
    setFilters,
    resetFilters,
    setCurrentPage,
    openDetail,
    closeDetail,
    loadNotifications,
  } = useNotificationMonitoring();

  // Pencarian bersifat lokal (hanya baris di halaman yang dimuat),
  // jadi saat mencari, pagination mengikuti hasil pencarian itu.
  const isSearching = Boolean(String(filters.search || "").trim());

  const paginationTotal = isSearching
    ? filteredNotifications.length
    : pagination.total;

  const paginationPages = isSearching ? 1 : totalPages;
  const paginationPage = isSearching ? 1 : currentPage;

  return (
    <div className="min-h-screen w-full bg-slate-50 px-3 pb-6 pt-0 sm:px-4 lg:px-5 dark:bg-slate-950">
      <div className="flex w-full flex-col gap-5">
        {/* HEADER */}
        <div className="pb-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl dark:text-white">
            Pemantauan Notifikasi
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pantau aktivitas pengiriman notifikasi WhatsApp Bot secara
            menyeluruh.
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
          >
            {error}
          </div>
        )}

        {/* STATISTIK */}
        <section className="w-full">
          <NotificationStats statistics={statistics} />
        </section>

        {/* FILTER */}
        <section className="w-full">
          <NotificationFilter
            filters={filters}
            onFilterChange={setFilters}
            onReset={resetFilters}
            groups={groups}
            satkers={satkers}
            events={events}
          />
        </section>

        {/* TABEL DAN PAGINATION */}
        <section className="w-full">
          <NotificationTable
            notifications={paginatedNotifications}
            onViewDetail={openDetail}
            onRefresh={loadNotifications}
            loading={loading}
            currentPage={currentPage}
            perPage={pagination.per_page}
          />

          {!loading && paginationTotal > 0 && (
            <div className="mt-4">
              <NotificationPagination
                currentPage={paginationPage}
                totalPages={paginationPages}
                totalData={paginationTotal}
                perPage={pagination.per_page}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </section>

        {/* DETAIL */}
        <NotificationDetail
          open={isDetailOpen}
          onClose={closeDetail}
          notification={selectedNotification}
        />
      </div>
    </div>
  );
};

export default PemantauanNotifikasi;