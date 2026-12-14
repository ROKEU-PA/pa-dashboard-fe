import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/services/APIHelper";

const WA_GROUPS_ENDPOINT = "/whatsapp/groups";
const WA_LOGOUT_ENDPOINT = "/logout";

const request = async (url, { method = "GET", body, token = null, isGateway = false } = {}) => {
  const res = await apiRequest({
    url,
    ...(method !== "GET" ? { method } : {}),
    ...(body !== undefined ? { options: { body } } : {}),
    token,
    isGateway
  });

  if (res?.success === false || res?.status === false) {
    throw new Error(
      res?.error || res?.message || "WhatsApp Gateway belum siap."
    );
  }

  return res;
};

// ==========================================
// HELPER
// ==========================================
const extractGroups = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.groups)) return res.groups;
  if (Array.isArray(res?.data?.groups)) return res.data.groups;

  return [];
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

// ==========================================
// HOOK
// ==========================================

const useWhatsAppGateway = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ==========================================
  // GET GROUPS DARI GATEWAY
  // ==========================================

  const refresh = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const isStale = () =>
      !mountedRef.current || requestId !== requestIdRef.current;

    setLoading(true);
    setError("");

    try {
      const res = await request(WA_GROUPS_ENDPOINT);

      if (isStale()) return;

      setGroups(
        extractGroups(res)
          .map((group) => ({
            id: String(group?.id ?? "").trim(),
            name: String(group?.name ?? "").trim(),
          }))
          .filter((group) => group.id)
      );
    } catch (err) {
      if (isStale()) return;

      setGroups([]);
      setError(
        getErrorMessage(err, "Gagal memuat daftar grup WhatsApp.")
      );
    } finally {
      if (!isStale()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ==========================================
  // LOGOUT AKUN WHATSAPP (POST ke Gateway: /wa/api/logout)
  // ==========================================

  const logout = useCallback(async () => {
    try {
      const res = await request(WA_LOGOUT_ENDPOINT, {
        method: "POST",
        isGateway: true,
      });

      if (mountedRef.current) setGroups([]);
      await refresh();

      return res;
    } catch (err) {
      throw new Error(
        getErrorMessage(err, "Gagal logout akun WhatsApp.")
      );
    }
  }, [refresh]);

  return { groups, loading, error, refresh, logout };
};

export default useWhatsAppGateway;