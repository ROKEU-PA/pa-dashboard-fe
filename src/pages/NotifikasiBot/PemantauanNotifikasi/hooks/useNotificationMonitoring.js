import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "@/services/APIHelper";

// =====================================================
// KONSTANTA
// =====================================================

// Prefix "/api" sudah ada di REACT_APP_API_BASE_URL.
const LOG_ENDPOINT = "/notification-logs";
const GROUP_ENDPOINT = "/notification-groups";

const ITEMS_PER_PAGE = 10;

const INITIAL_FILTERS = {
  search: "",
  status: "",
  startDate: "",
  endDate: "",
  group: "",
  satker: "",
  eventType: "",
};

const INITIAL_PAGINATION = {
  current_page: 1,
  per_page: ITEMS_PER_PAGE,
  total: 0,
  last_page: 1,
};

const EVENT_OPTIONS = [
  { value: "spp.submitted", label: "SPP Masuk" },
  { value: "spp.revised", label: "SPP Direvisi" },
  { value: "spp.needs_fix", label: "Perlu Perbaikan" },
];

// Pemetaan filter frontend -> nama parameter API
const FILTER_TO_PARAM = {
  status: "status",
  startDate: "start_date",
  endDate: "end_date",
  group: "group",
  satker: "satker",
  eventType: "event",
};

const SEARCHABLE_FIELDS = [
  "spp_number",
  "group_name",
  "satker_name",
  "event_type",
  "biro_code",
  "message_body",
];

// =====================================================
// HELPER
// =====================================================

const normalizeNotification = (item = {}, index = 0) => ({
  ...item,
  id: item.id ?? item._id ?? `${item.spp_number || "notification"}-${index}`,
  group_name: item.group_name ?? "-",
  wa_group_id: item.wa_group_id ?? "-",
  biro_code: item.biro_code ?? "-",
  event_type: item.event_type ?? "-",
  spp_number: item.spp_number ?? "-",
  satker_name: item.satker_name ?? "-",
  message_body: item.message_body ?? "-",
  status: String(item.status || "").toUpperCase(),
  error_reason: item.error_reason ?? "-",
  created_at: item.created_at ?? null,
});

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Gagal mengambil data pemantauan notifikasi.";

// Respons apiRequest berupa isi JSON, bukan objek axios.
const extractList = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;

  return [];
};

const extractPagination = (res) => {
  if (res?.pagination) return res.pagination;
  if (res?.meta) return res.meta;
  if (res?.data && !Array.isArray(res.data)) return res.data;

  return {};
};

const buildQuery = (page, filters) => {
  const query = new URLSearchParams({
    page: String(page),
    per_page: String(ITEMS_PER_PAGE),
  });

  Object.entries(FILTER_TO_PARAM).forEach(([filterKey, paramKey]) => {
    if (filters[filterKey]) {
      query.append(paramKey, filters[filterKey]);
    }
  });

  return query.toString();
};

const buildPagination = (data = {}, fallbackPage) => ({
  current_page: Number(data.current_page) || fallbackPage,
  per_page: Number(data.per_page) || ITEMS_PER_PAGE,
  total: Number(data.total) || 0,
  last_page: Number(data.last_page) || 1,
});

// Gabungkan nilai unik; kembalikan array lama kalau tidak ada yang baru
// supaya tidak memicu render ulang yang tidak perlu.
const mergeValues = (current, incoming) => {
  const next = new Set(current);

  incoming.forEach((value) => {
    if (value && value !== "-") next.add(value);
  });

  return next.size === current.length ? current : [...next].sort();
};

const toOptions = (values) =>
  values.map((value) => ({ value, label: value }));

const countByStatus = (items, status) =>
  items.filter((item) => item.status === status).length;

// =====================================================
// HOOK PEMANTAUAN NOTIFIKASI
// =====================================================

const useNotificationMonitoring = () => {
  // State data
  const [notifications, setNotifications] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [currentPage, setCurrentPageState] = useState(1);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);

  // Opsi filter
  const [configuredGroups, setConfiguredGroups] = useState([]);
  const [seenGroups, setSeenGroups] = useState([]);
  const [seenSatkers, setSeenSatkers] = useState([]);

  // State detail
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // State loading & error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Hanya respons dari request terakhir yang boleh mengubah state.
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Filter yang dikirim ke server. "search" sengaja tidak ikut,
  // karena pencarian difilter lokal.
  const serverFilters = useMemo(
    () => ({
      status: filters.status,
      startDate: filters.startDate,
      endDate: filters.endDate,
      group: filters.group,
      satker: filters.satker,
      eventType: filters.eventType,
    }),
    [
      filters.status,
      filters.startDate,
      filters.endDate,
      filters.group,
      filters.satker,
      filters.eventType,
    ]
  );

  // -----------------------------------------------------
  // Load data dari API
  // -----------------------------------------------------

  const loadNotifications = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const isStale = () =>
      !mountedRef.current || requestId !== requestIdRef.current;

    setLoading(true);
    setError("");

    try {
      const res = await apiRequest({
        url: `${LOG_ENDPOINT}?${buildQuery(currentPage, serverFilters)}`,
      });

      if (isStale()) return;

      if (res?.success === false) {
        throw new Error(res?.message || "Gagal mengambil log notifikasi.");
      }

      setNotifications(extractList(res).map(normalizeNotification));
      setPagination(buildPagination(extractPagination(res), currentPage));
    } catch (err) {
      if (isStale()) return;

      console.error("Gagal mengambil log notifikasi:", err);

      setNotifications([]);
      setPagination(INITIAL_PAGINATION);
      setError(getErrorMessage(err));
    } finally {
      if (!isStale()) setLoading(false);
    }
  }, [currentPage, serverFilters]);

  // Fetch otomatis saat halaman / filter server berubah
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // -----------------------------------------------------
  // Grup yang diatur di halaman Pengaturan (untuk opsi filter)
  // -----------------------------------------------------

  useEffect(() => {
    let active = true;

    const loadConfiguredGroups = async () => {
      try {
        const res = await apiRequest({ url: GROUP_ENDPOINT });

        if (!active) return;

        setConfiguredGroups(
          extractList(res)
            .map((group) => group?.group_name)
            .filter(Boolean)
        );
      } catch {
        // Opsi grup tetap memakai nilai yang muncul di log.
      }
    };

    loadConfiguredGroups();

    return () => {
      active = false;
    };
  }, []);

  // Ingat nilai yang pernah muncul supaya opsi tidak menyusut
  // setelah satu filter dipilih.
  useEffect(() => {
    setSeenGroups((prev) =>
      mergeValues(
        prev,
        notifications.map((item) => item.group_name)
      )
    );

    setSeenSatkers((prev) =>
      mergeValues(
        prev,
        notifications.map((item) => item.satker_name)
      )
    );
  }, [notifications]);

  // -----------------------------------------------------
  // Pencarian lokal (hanya data halaman aktif)
  // -----------------------------------------------------

  const filteredNotifications = useMemo(() => {
    const keyword = String(filters.search || "").trim().toLowerCase();

    if (!keyword) return notifications;

    return notifications.filter((item) =>
      SEARCHABLE_FIELDS.some((field) =>
        String(item[field] || "").toLowerCase().includes(keyword)
      )
    );
  }, [notifications, filters.search]);

  // -----------------------------------------------------
  // Statistik (hanya data halaman aktif)
  // -----------------------------------------------------

  const statistics = useMemo(
    () => ({
      total: notifications.length,
      success: countByStatus(notifications, "SUCCESS"),
      unconfirmed: countByStatus(notifications, "UNCONFIRMED"),
      failed: countByStatus(notifications, "FAILED"),
      skipped: countByStatus(notifications, "SKIPPED"),
    }),
    [notifications]
  );

  // -----------------------------------------------------
  // Opsi filter
  // -----------------------------------------------------

  const groups = useMemo(
    () => toOptions(mergeValues(configuredGroups, seenGroups)),
    [configuredGroups, seenGroups]
  );

  const satkers = useMemo(() => toOptions(seenSatkers), [seenSatkers]);

  // -----------------------------------------------------
  // Actions: filter & pagination
  // -----------------------------------------------------

  const handleFilterChange = useCallback((field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));

    // Pencarian lokal tidak perlu pindah halaman.
    if (field !== "search") setCurrentPageState(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setCurrentPageState(1);
  }, []);

  const handlePageChange = useCallback(
    (page) => {
      const lastPage = Math.max(1, pagination.last_page);
      const nextPage = Math.min(Math.max(Number(page) || 1, 1), lastPage);

      setCurrentPageState(nextPage);
    },
    [pagination.last_page]
  );

  // -----------------------------------------------------
  // Actions: detail
  // -----------------------------------------------------

  const openDetail = useCallback((notification) => {
    setSelectedNotification(notification);
    setIsDetailOpen(true);
  }, []);

  const closeDetail = useCallback(() => {
    setIsDetailOpen(false);
    setSelectedNotification(null);
  }, []);

  // -----------------------------------------------------
  // Return
  // -----------------------------------------------------

  return {
    // Data
    notifications,
    filteredNotifications,
    paginatedNotifications: filteredNotifications,
    statistics,

    // Filter
    filters,
    groups,
    satkers,
    events: EVENT_OPTIONS,

    // Pagination
    currentPage: pagination.current_page,
    totalPages: pagination.last_page,
    pagination,

    // Detail
    selectedNotification,
    isDetailOpen,

    // Loading & error
    loading,
    error,

    // Actions
    setFilters: handleFilterChange,
    resetFilters,
    setCurrentPage: handlePageChange,
    openDetail,
    closeDetail,
    loadNotifications,
    refreshNotifications: loadNotifications,
  };
};

export default useNotificationMonitoring;