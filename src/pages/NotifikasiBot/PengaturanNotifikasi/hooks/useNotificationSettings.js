import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { apiRequest } from "@/services/APIHelper";

// Path mengikuti pola halaman lain (mis. "/archive/list"):
// prefix "/api" sudah ada di REACT_APP_API_BASE_URL.
const GROUP_ENDPOINT = "/notification-groups";
const SETTINGS_ENDPOINT = "/notification-settings";

const EVENT_TYPES = [
  "spp.submitted",
  "spp.revised",
  "spp.needs_fix",
];

const PHONE_REGEX = /^62\d{8,15}$/;
const ENFORCE_UNIQUE_WA_GROUP_ID = false;

// ==========================================
// REQUEST
// apiRequest sudah meng-stringify body, memberi header JSON, dan
// menambahkan token. Jadi body cukup dikirim sebagai objek biasa.
// Status non-2xx dilempar sebagai Error oleh apiRequest.
// ==========================================

const request = async (url, { method = "GET", body } = {}) => {
  const res = await apiRequest({
    url,
    ...(method !== "GET" ? { method } : {}),
    ...(body !== undefined ? { options: { body } } : {}),
  });

  if (res?.success === false) {
    throw new Error(
      res?.message || res?.error || "Permintaan ke server gagal."
    );
  }

  return res;
};

// ==========================================
// HELPER
// ==========================================

const toBool = (value) =>
  value === true ||
  value === 1 ||
  value === "1" ||
  value === "true";

const firstFieldError = (error) => {
  const errors = error?.response?.data?.errors ?? error?.errors;

  if (errors && typeof errors === "object") {
    const first = Object.values(errors)[0];
    return Array.isArray(first) ? first[0] : first;
  }

  return null;
};

const getErrorMessage = (error, fallback) => {
  return (
    firstFieldError(error) ||
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

const getGroupId = (group) => group?._id ?? group?.id ?? null;

const getEventId = (event) => event?._id ?? event?.id ?? null;

const LIST_KEYS = [
  "data",
  "items",
  "results",
  "groups",
  "settings",
  "events",
];

// Respons apiRequest berupa isi JSON, bukan objek axios.
const extractArray = (res) => {
  if (Array.isArray(res)) return res;

  for (const key of LIST_KEYS) {
    if (Array.isArray(res?.[key])) return res[key];
  }

  const inner = res?.data;

  if (inner && !Array.isArray(inner)) {
    for (const key of LIST_KEYS) {
      if (Array.isArray(inner[key])) return inner[key];
    }
  }

  return [];
};

const cleanPhones = (phones) =>
  (Array.isArray(phones) ? phones : [])
    .map((phone) => String(phone ?? "").trim())
    .filter(Boolean);

// ==========================================
// NORMALIZATION
// ==========================================

const normalizeGroup = (group) => ({
  ...group,
  _id: getGroupId(group),
  group_name: group?.group_name ?? "",
  wa_group_id: group?.wa_group_id ?? "",
  biro_code: group?.biro_code ?? null,
  pic_phone_numbers: cleanPhones(group?.pic_phone_numbers),
  is_active: toBool(group?.is_active),
});

const normalizeEvent = (event) => ({
  ...event,
  _id: getEventId(event),
  event_type: event?.event_type ?? "",
  is_enabled: toBool(event?.is_enabled),
  message_template: event?.message_template ?? "",
});

const mergeWithEventTypes = (list) =>
  EVENT_TYPES.map((type) => {
    const found = list.find((item) => item.event_type === type);

    return (
      found ?? {
        _id: null,
        event_type: type,
        is_enabled: false,
        message_template: "",
      }
    );
  });

// ==========================================
// GROUP PAYLOAD
// ==========================================

const normalizeGroupPayload = (formData) => ({
  group_name: String(formData?.group_name ?? "").trim(),
  wa_group_id: String(formData?.wa_group_id ?? "").trim(),
  biro_code: Number(formData?.biro_code),
  pic_phone_numbers: [
    ...new Set(cleanPhones(formData?.pic_phone_numbers)),
  ],
  is_active: toBool(formData?.is_active),
});

// ==========================================
// HOOK
// ==========================================

const useNotificationSettings = () => {
  const [groups, setGroups] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);

  // ==========================================
  // GET GROUPS
  // ==========================================

  const fetchGroups = useCallback(async () => {
    const res = await request(GROUP_ENDPOINT);

    const normalizedGroups = extractArray(res).map(normalizeGroup);

    setGroups(normalizedGroups);

    return normalizedGroups;
  }, []);

  // ==========================================
  // GET NOTIFICATION SETTINGS
  // ==========================================

  const fetchEvents = useCallback(async () => {
    const res = await request(SETTINGS_ENDPOINT);

    const normalizedEvents = mergeWithEventTypes(
      extractArray(res).map(normalizeEvent)
    );

    setEvents(normalizedEvents);

    return normalizedEvents;
  }, []);

  const refreshGroups = useCallback(async () => {
    try {
      await fetchGroups();
    } catch (err) {
      console.error("Gagal memuat ulang daftar grup:", err);
    }
  }, [fetchGroups]);

  const refreshEvents = useCallback(async () => {
    try {
      await fetchEvents();
    } catch (err) {
      console.error("Gagal memuat ulang pengaturan event:", err);
    }
  }, [fetchEvents]);

  // ==========================================
  // INITIAL FETCH
  // ==========================================

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      fetchGroups(),
      fetchEvents(),
    ]);

    const failedRequests = results.filter(
      (result) => result.status === "rejected"
    );

    if (failedRequests.length > 0) {
      setError(
        getErrorMessage(
          failedRequests[0].reason,
          "Gagal mengambil data pengaturan notifikasi."
        )
      );

      console.error(
        "Gagal mengambil pengaturan notifikasi:",
        failedRequests.map((result) => result.reason)
      );
    }

    setLoading(false);

    return results;
  }, [fetchGroups, fetchEvents]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // ==========================================
  // CEK: SATU BIRO HANYA SATU GRUP AKTIF
  // ==========================================

  const assertNoActiveBiroConflict = useCallback(
    (biroCode, currentGroupId = null) => {
      const code = String(biroCode ?? "").trim();

      const conflict = groups.some(
        (group) =>
          !(
            currentGroupId != null &&
            String(getGroupId(group)) === String(currentGroupId)
          ) &&
          group?.is_active === true &&
          String(group?.biro_code ?? "") === code
      );

      if (conflict) {
        throw new Error(
          "Kode biro sudah terhubung dengan grup aktif lain."
        );
      }
    },
    [groups]
  );

  const validateGroup = useCallback(
    (formData, currentGroupId = null) => {
      const groupName = String(formData?.group_name ?? "").trim();
      const waGroupId = String(formData?.wa_group_id ?? "").trim();
      const biroCode = String(formData?.biro_code ?? "").trim();
      const picPhones = cleanPhones(formData?.pic_phone_numbers);

      // Nama grup
      if (!groupName) {
        throw new Error("Nama grup WhatsApp wajib diisi.");
      }

      // Group ID
      if (!waGroupId) {
        throw new Error("WhatsApp Group ID wajib diisi.");
      }

      if (!waGroupId.endsWith("@g.us")) {
        throw new Error(
          "Format WhatsApp Group ID harus diakhiri dengan @g.us."
        );
      }

      // Kode biro
      if (!biroCode) {
        throw new Error("Kode biro wajib diisi.");
      }

      if (!/^\d+$/.test(biroCode)) {
        throw new Error("Kode biro harus berupa angka.");
      }

      if (Number(biroCode) <= 0) {
        throw new Error("Kode biro harus lebih besar dari 0.");
      }

      // Nomor PIC
      const invalidPhone = picPhones.some(
        (phone) => !PHONE_REGEX.test(phone)
      );

      if (invalidPhone) {
        throw new Error(
          "Nomor PIC harus diawali 62 dan hanya berisi angka."
        );
      }

      if (new Set(picPhones).size !== picPhones.length) {
        throw new Error("Nomor PIC tidak boleh duplikat.");
      }

      // Group ID duplikat (opsional, asumsi FE)
      if (ENFORCE_UNIQUE_WA_GROUP_ID) {
        const duplicateGroupId = groups.some(
          (group) =>
            !(
              currentGroupId != null &&
              String(getGroupId(group)) === String(currentGroupId)
            ) &&
            String(group?.wa_group_id ?? "").trim() === waGroupId
        );

        if (duplicateGroupId) {
          throw new Error(
            "WhatsApp Group ID sudah digunakan oleh grup lain."
          );
        }
      }

      // Satu biro hanya satu grup aktif
      if (toBool(formData?.is_active)) {
        assertNoActiveBiroConflict(biroCode, currentGroupId);
      }

      return true;
    },
    [groups, assertNoActiveBiroConflict]
  );

  // ==========================================
  // ADD GROUP
  // ==========================================

  const addGroup = useCallback(
    async (formData) => {
      setError("");

      try {
        validateGroup(formData);

        const res = await request(GROUP_ENDPOINT, {
          method: "POST",
          body: normalizeGroupPayload(formData),
        });

        await refreshGroups();

        return res;
      } catch (err) {
        setError(
          getErrorMessage(err, "Gagal menambahkan grup WhatsApp.")
        );

        throw err;
      }
    },
    [refreshGroups, validateGroup]
  );

  // ==========================================
  // UPDATE GROUP
  // ==========================================

  const updateGroup = useCallback(
    async (id, formData) => {
      if (!id) {
        throw new Error("ID grup WhatsApp tidak ditemukan.");
      }

      setError("");

      try {
        validateGroup(formData, id);

        const res = await request(`${GROUP_ENDPOINT}/${id}`, {
          method: "PUT",
          body: normalizeGroupPayload(formData),
        });

        await refreshGroups();

        return res;
      } catch (err) {
        setError(
          getErrorMessage(err, "Gagal memperbarui grup WhatsApp.")
        );

        throw err;
      }
    },
    [refreshGroups, validateGroup]
  );

  // ==========================================
  // DELETE GROUP
  // ==========================================

  const deleteGroup = useCallback(
    async (id) => {
      if (!id) {
        throw new Error("ID grup WhatsApp tidak ditemukan.");
      }

      setError("");

      try {
        const res = await request(`${GROUP_ENDPOINT}/${id}`, {
          method: "DELETE",
        });

        await refreshGroups();

        return res;
      } catch (err) {
        setError(
          getErrorMessage(err, "Gagal menghapus grup WhatsApp.")
        );

        throw err;
      }
    },
    [refreshGroups]
  );

  // ==========================================
  // TOGGLE GROUP STATUS
  // ==========================================

  const toggleGroupStatus = useCallback(
    async (groupOrId) => {
      const id =
        groupOrId !== null && typeof groupOrId === "object"
          ? getGroupId(groupOrId)
          : groupOrId;

      if (!id) {
        throw new Error("ID grup WhatsApp tidak ditemukan.");
      }

      const group = groups.find(
        (item) => String(getGroupId(item)) === String(id)
      );

      if (!group) {
        throw new Error("Data grup WhatsApp tidak ditemukan.");
      }

      const nextStatus = !group.is_active;

      setError("");

      try {
        if (nextStatus) {
          assertNoActiveBiroConflict(group.biro_code, id);
        }

        const res = await request(`${GROUP_ENDPOINT}/${id}`, {
          method: "PUT",
          body: normalizeGroupPayload({
            group_name: group.group_name,
            wa_group_id: group.wa_group_id,
            biro_code: group.biro_code,
            pic_phone_numbers: group.pic_phone_numbers,
            is_active: nextStatus,
          }),
        });

        await refreshGroups();

        return res;
      } catch (err) {
        setError(
          getErrorMessage(err, "Gagal mengubah status grup WhatsApp.")
        );

        throw err;
      }
    },
    [groups, refreshGroups, assertNoActiveBiroConflict]
  );

  // ==========================================
  // UPDATE NOTIFICATION EVENT
  // ==========================================

  const updateEvent = useCallback(
    async (eventData) => {
      const eventType = eventData?.event_type;

      if (!EVENT_TYPES.includes(eventType)) {
        throw new Error("Jenis event notifikasi tidak valid.");
      }

      if (typeof eventData?.is_enabled !== "boolean") {
        throw new Error("Status event harus berupa boolean.");
      }

      setError("");

      try {
        const res = await request(SETTINGS_ENDPOINT, {
          method: "PUT",
          body: {
            event_type: eventType,
            is_enabled: eventData.is_enabled,
          },
        });

        await refreshEvents();

        return res;
      } catch (err) {
        setError(
          getErrorMessage(err, "Gagal memperbarui pengaturan event.")
        );

        throw err;
      }
    },
    [refreshEvents]
  );

  // ==========================================
  // TOGGLE EVENT STATUS
  // ==========================================

  const toggleEventStatus = useCallback(
    async (event, enabled) => {
      if (!event?.event_type) {
        throw new Error("Jenis event notifikasi tidak ditemukan.");
      }

      const nextStatus =
        typeof enabled === "boolean" ? enabled : !event.is_enabled;

      return updateEvent({
        event_type: event.event_type,
        is_enabled: nextStatus,
      });
    },
    [updateEvent]
  );

  // ==========================================
  // UPDATE MESSAGE TEMPLATE
  // ==========================================

  const updateEventTemplate = useCallback(
    async (event, messageTemplate) => {
      if (!EVENT_TYPES.includes(event?.event_type)) {
        throw new Error("Jenis event notifikasi tidak valid.");
      }

      const template = String(messageTemplate ?? "").trim();

      if (!template) {
        throw new Error("Format pesan tidak boleh kosong.");
      }

      setError("");

      try {
        const res = await request(SETTINGS_ENDPOINT, {
          method: "PUT",
          body: {
            event_type: event.event_type,
            // Ikut dikirim supaya status event tidak berubah
            // kalau backend mewajibkan field ini.
            is_enabled: toBool(event.is_enabled),
            message_template: template,
          },
        });

        await refreshEvents();

        return res;
      } catch (err) {
        setError(getErrorMessage(err, "Gagal menyimpan format pesan."));

        throw err;
      }
    },
    [refreshEvents]
  );

  // ==========================================
  // EVENT CRUD NOT SUPPORTED
  // ==========================================

  const addEvent = useCallback(async () => {
    throw new Error("Penambahan jenis event tidak didukung API.");
  }, []);

  const deleteEvent = useCallback(async () => {
    throw new Error("Penghapusan jenis event tidak didukung API.");
  }, []);

  // ==========================================
  // DERIVED DATA
  // ==========================================

  const activeGroups = useMemo(
    () => groups.filter((group) => group.is_active),
    [groups]
  );

  // ==========================================
  // RETURN
  // ==========================================

  return {
    groups,
    events,
    activeGroups,
    loading,
    error,
    clearError,
    fetchGroups,
    fetchEvents,
    fetchInitialData,
    addGroup,
    updateGroup,
    deleteGroup,
    toggleGroupStatus,
    addEvent,
    updateEvent,
    updateEventTemplate,
    deleteEvent,
    toggleEventStatus,
  };
};

export default useNotificationSettings;