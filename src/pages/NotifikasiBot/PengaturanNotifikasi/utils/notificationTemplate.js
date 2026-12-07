// PengaturanNotifikasi/utils/notificationTemplate.js
export const MAX_TEMPLATE_LENGTH = 1000;
export const PLACEHOLDERS = [
  { key: "satker", label: "Nama satker", sample: "Biro Keuangan" },
  { key: "kode_satker", label: "Kode satker", sample: "352632" },
  { key: "nomor_spp", label: "Nomor SPP", sample: "00123/SPP/2026" },
  { key: "tanggal", label: "Tanggal pengajuan", sample: "3 Desember 2026" },
  { key: "status", label: "Status SPP", sample: "Diproses" },
  { key: "catatan", label: "Catatan perbaikan", sample: "Lampiran belum lengkap" },
  { key: "pic", label: "Mention PIC", sample: "@6281234567890" },
];

const PLACEHOLDER_KEYS = new Set(PLACEHOLDERS.map((item) => item.key));
const SAMPLE_DATA = Object.fromEntries(
  PLACEHOLDERS.map((item) => [item.key, item.sample])
);

// Cocokkan {nama_placeholder}
const PLACEHOLDER_REGEX = /\{([a-zA-Z0-9_]+)\}/g;

// ==========================================
// TEMPLATE BAWAAN
// ==========================================

export const DEFAULT_TEMPLATES = {
  "spp.submitted":
    "*SPP Masuk*\n\n" +
    "Satker: {satker}\n" +
    "Nomor SPP: {nomor_spp}\n" +
    "Tanggal: {tanggal}\n\n" +
    "Pengajuan SPP baru telah diterima. {pic}",

  "spp.revised":
    "*SPP Direvisi*\n\n" +
    "Satker: {satker}\n" +
    "Nomor SPP: {nomor_spp}\n" +
    "Tanggal: {tanggal}\n\n" +
    "SPP telah diperbaiki dan diajukan kembali. {pic}",

  "spp.needs_fix":
    "*SPP Perlu Perbaikan*\n\n" +
    "Satker: {satker}\n" +
    "Nomor SPP: {nomor_spp}\n" +
    "Catatan: {catatan}\n\n" +
    "Mohon segera diperbaiki. {pic}",
};

// ==========================================
// HELPER
// ==========================================

export const getTemplate = (event) => {
  const custom = String(event?.message_template ?? "").trim();

  if (custom) return custom;

  return DEFAULT_TEMPLATES[event?.event_type] || "";
};

export const renderTemplate = (template, data = SAMPLE_DATA) => {
  if (!template) return "";

  return String(template).replace(PLACEHOLDER_REGEX, (match, key) =>
    Object.prototype.hasOwnProperty.call(data, key)
      ? String(data[key])
      : match
  );
};

// Kembalikan daftar placeholder yang tidak dikenal, mis. ["{foo}"].
export const findUnknownPlaceholders = (template) => {
  const unknown = new Set();

  for (const match of String(template ?? "").matchAll(PLACEHOLDER_REGEX)) {
    if (!PLACEHOLDER_KEYS.has(match[1])) {
      unknown.add(`{${match[1]}}`);
    }
  }

  return [...unknown];
};