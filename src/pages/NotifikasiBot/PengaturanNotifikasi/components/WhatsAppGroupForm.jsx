import React, { useEffect, useMemo, useState } from "react";
import {
  MessageCircle,
  Phone,
  Power,
  Save,
  RotateCcw,
  Info,
  X,
  Pencil,
  Building2,
  ChevronDown,
} from "lucide-react";

const PHONE_REGEX = /^62\d{8,15}$/;

// ==========================================
// HELPER
// ==========================================

const toBool = (value) =>
  value === true ||
  value === 1 ||
  value === "1" ||
  value === "true";

// Bersihkan karakter non-angka; awalan 0 diubah jadi 62.
const normalizePhone = (raw) => {
  let digits = String(raw ?? "").replace(/\D/g, "");

  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  }

  return digits;
};

// Bisa menerima beberapa nomor sekaligus (pisah koma/titik koma/baris baru).
const parsePhoneInput = (value) =>
  String(value ?? "")
    .split(/[,;\n]+/)
    .map(normalizePhone)
    .filter(Boolean);

const normalizePhoneNumbers = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((phone) => String(phone ?? "").trim())
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return parsePhoneInput(value);
  }

  return [];
};

const getInitialValues = (data) => ({
  groupName: data?.group_name ?? "",
  waGroupId: data?.wa_group_id ?? "",
  biroCode:
    data?.biro_code !== undefined && data?.biro_code !== null
      ? String(data.biro_code)
      : "",
  picPhoneNumbers: normalizePhoneNumbers(data?.pic_phone_numbers),
  isActive: data ? toBool(data.is_active) : true,
});

const getSubmitErrorMessage = (error) => {
  const fieldErrors = error?.response?.data?.errors;

  if (fieldErrors && typeof fieldErrors === "object") {
    const first = Object.values(fieldErrors)[0];
    const message = Array.isArray(first) ? first[0] : first;

    if (message) return message;
  }

  return (
    error?.response?.data?.message ??
    error?.response?.data?.error ??
    error?.message ??
    "Gagal menyimpan grup WhatsApp."
  );
};

// ==========================================
// COMPONENT
// ==========================================

const WhatsAppGroupForm = ({
  open = true,
  embedded = false,
  onClose,
  onSubmit,
  initialData = null,
  // Daftar grup dari GET /whatsapp/groups, bentuk: [{ id, name }]
  waGroups = [],
  waGroupsLoading = false,
}) => {
  const [formData, setFormData] = useState(() =>
    getInitialValues(initialData)
  );

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [picInput, setPicInput] = useState("");

  const isEditing = Boolean(initialData);

  // Pastikan initialData berasal dari state di parent
  // (bukan objek baru di setiap render), supaya form tidak ter-reset.
  useEffect(() => {
    if (!open) return;

    setFormData(getInitialValues(initialData));
    setErrors({});
    setSubmitError("");
    setPicInput("");
  }, [initialData, open]);

  // ==========================================
  // OPSI GRUP DARI GATEWAY
  // ==========================================

  const waGroupOptions = useMemo(() => {
    const source = Array.isArray(waGroups) ? waGroups : [];

    const options = source
      .map((group) => ({
        id: String(group?.id ?? "").trim(),
        name: String(group?.name ?? "").trim(),
        missing: false,
      }))
      .filter((group) => group.id);

    // Saat edit, grup tersimpan bisa saja sudah tidak ada di akun WA.
    // Tetap tampilkan agar nilainya tidak hilang dari dropdown.
    const currentId = formData.waGroupId.trim();

    if (currentId && !options.some((option) => option.id === currentId)) {
      options.unshift({
        id: currentId,
        name: formData.groupName.trim() || currentId,
        missing: true,
      });
    }

    return options;
  }, [waGroups, formData.waGroupId, formData.groupName]);

  // Gateway belum siap atau tidak ada grup: pakai input manual sebagai cadangan.
  const useManualGroupId =
    !waGroupsLoading &&
    (!Array.isArray(waGroups) || waGroups.length === 0);

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-900/30 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500 dark:[color-scheme:dark]";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300";

  const errorClass = "mt-1 text-[11px] text-red-500 dark:text-red-400";

  const helperClass = "mt-1 text-[10px] text-slate-400 dark:text-slate-500";

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));

    setSubmitError("");
  };

  // Pilih grup dari dropdown: Group ID dan nama grup terisi otomatis.
  const handleSelectWaGroup = (value) => {
    const selected = waGroupOptions.find((option) => option.id === value);

    setFormData((prev) => ({
      ...prev,
      waGroupId: value,
      groupName: selected?.name ? selected.name : prev.groupName,
    }));

    setErrors((prev) => ({
      ...prev,
      waGroupId: "",
      groupName: "",
    }));

    setSubmitError("");
  };

  // ==========================================
  // PIC
  // ==========================================

  const handlePicInputChange = (value) => {
    setPicInput(value.replace(/[^\d+,;\s-]/g, ""));

    setErrors((prev) => ({
      ...prev,
      pic: "",
    }));

    setSubmitError("");
  };

  const handleAddPic = () => {
    const phones = parsePhoneInput(picInput);

    if (phones.length === 0) return;

    const invalid = phones.filter(
      (phone) => !PHONE_REGEX.test(phone)
    );

    if (invalid.length > 0) {
      setErrors((prev) => ({
        ...prev,
        pic: "Nomor PIC harus diawali 62 (atau 0) dan hanya berisi angka.",
      }));
      return;
    }

    const newPhones = [...new Set(phones)].filter(
      (phone) => !formData.picPhoneNumbers.includes(phone)
    );

    if (newPhones.length === 0) {
      setErrors((prev) => ({
        ...prev,
        pic: "Nomor PIC sudah ditambahkan.",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      picPhoneNumbers: [...prev.picPhoneNumbers, ...newPhones],
    }));

    setPicInput("");

    setErrors((prev) => ({
      ...prev,
      pic: "",
    }));

    setSubmitError("");
  };

  const handleRemovePic = (phone) => {
    setFormData((prev) => ({
      ...prev,
      picPhoneNumbers: prev.picPhoneNumbers.filter(
        (number) => number !== phone
      ),
    }));
  };

  // ==========================================
  // VALIDASI
  // (aturan antar-grup ditangani oleh hook saat submit)
  //
  // Mengembalikan daftar nomor PIC final jika valid, atau null jika ada
  // error. Nomor yang sudah diketik tapi belum diklik "Tambah" ikut
  // dihitung, jadi tidak ada nomor yang hilang saat disimpan.
  // ==========================================

  const validate = () => {
    const nextErrors = {};

    const groupName = formData.groupName.trim();
    const waGroupId = formData.waGroupId.trim();
    const biroCode = formData.biroCode.trim();

    if (!groupName) {
      nextErrors.groupName = "Nama grup wajib diisi.";
    }

    if (!waGroupId) {
      nextErrors.waGroupId = useManualGroupId
        ? "Group ID WhatsApp wajib diisi."
        : "Pilih grup WhatsApp terlebih dahulu.";
    } else if (!waGroupId.endsWith("@g.us")) {
      nextErrors.waGroupId =
        "Format Group ID harus diakhiri dengan @g.us.";
    }

    if (!biroCode) {
      nextErrors.biroCode = "Kode biro wajib diisi.";
    } else if (!/^\d+$/.test(biroCode)) {
      nextErrors.biroCode = "Kode biro harus berupa angka.";
    } else if (Number(biroCode) <= 0) {
      nextErrors.biroCode = "Kode biro harus lebih besar dari 0.";
    }

    const pendingPhones = parsePhoneInput(picInput);

    const allPhones = [
      ...new Set([...formData.picPhoneNumbers, ...pendingPhones]),
    ];

    if (allPhones.some((phone) => !PHONE_REGEX.test(phone))) {
      nextErrors.pic =
        "Nomor PIC harus diawali 62 (atau 0) dan hanya berisi angka.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0 ? allPhones : null;
  };

  // ==========================================
  // CLOSE
  // ==========================================

  const handleClose = () => {
    if (submitting) return;

    setErrors({});
    setSubmitError("");
    setPicInput("");

    onClose?.();
  };

  useEffect(() => {
    if (!open || embedded) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, embedded, submitting, onClose]);

  // ==========================================
  // SUBMIT
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const phones = validate();

    if (phones === null) return;

    if (typeof onSubmit !== "function") {
      setSubmitError("Fungsi penyimpanan grup belum tersedia.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      // Sesuai API: biro_code (angka) + pic_phone_numbers (array datar)
      await onSubmit({
        group_name: formData.groupName.trim(),
        wa_group_id: formData.waGroupId.trim(),
        biro_code: Number(formData.biroCode),
        pic_phone_numbers: phones,
        is_active: formData.isActive,
      });
    } catch (error) {
      setSubmitError(getSubmitErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className={
        embedded
          ? "w-full rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          : "fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px] sm:p-5"
      }
      onMouseDown={(event) => {
        if (!embedded && event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role={embedded ? undefined : "dialog"}
        aria-modal={embedded ? undefined : "true"}
        aria-labelledby="wa-group-form-title"
        className={
          embedded
            ? "w-full"
            : "flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-slate-900"
        }
      >
        {/* HEADER */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              {isEditing ? (
                <Pencil size={16} />
              ) : (
                <MessageCircle size={17} />
              )}
            </div>

            <div className="min-w-0">
              <h2
                id="wa-group-form-title"
                className="text-sm font-bold text-slate-800 dark:text-white"
              >
                {isEditing
                  ? "Edit Grup WhatsApp"
                  : "Tambah Grup WhatsApp"}
              </h2>

              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Kelola grup, kode biro, dan PIC notifikasi.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Tutup modal"
            className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={19} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className={
            embedded
              ? "space-y-3 p-4"
              : "min-h-0 space-y-3 overflow-y-auto p-4"
          }
        >
          {/* GRUP WHATSAPP (dropdown dari gateway, input manual sebagai cadangan) */}
          {useManualGroupId ? (
            <div>
              <label htmlFor="wa-group-id" className={labelClass}>
                Group ID WhatsApp{" "}
                <span className="text-red-500">*</span>
              </label>

              <input
                id="wa-group-id"
                type="text"
                value={formData.waGroupId}
                onChange={(e) =>
                  handleChange("waGroupId", e.target.value)
                }
                placeholder="Contoh: 120xxxxxxxx@g.us"
                className={`${inputClass} ${
                  errors.waGroupId
                    ? "border-red-400 dark:border-red-500"
                    : ""
                }`}
              />

              {errors.waGroupId && (
                <p className={errorClass}>{errors.waGroupId}</p>
              )}

              <p className="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
                Daftar grup dari gateway tidak tersedia. Isi Group ID
                secara manual (diakhiri @g.us).
              </p>
            </div>
          ) : (
            <div>
              <label htmlFor="wa-group-select" className={labelClass}>
                Grup WhatsApp <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <select
                  id="wa-group-select"
                  value={formData.waGroupId}
                  disabled={waGroupsLoading || submitting}
                  onChange={(e) => handleSelectWaGroup(e.target.value)}
                  className={`${inputClass} appearance-none pr-9 ${
                    errors.waGroupId
                      ? "border-red-400 dark:border-red-500"
                      : ""
                  }`}
                >
                  <option value="">
                    {waGroupsLoading
                      ? "Memuat daftar grup..."
                      : "Pilih grup WhatsApp"}
                  </option>

                  {waGroupOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                      {option.missing ? " (tidak ada di gateway)" : ""}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              {errors.waGroupId && (
                <p className={errorClass}>{errors.waGroupId}</p>
              )}

              {formData.waGroupId && (
                <p className="mt-1 break-all font-mono text-[10px] text-slate-400 dark:text-slate-500">
                  {formData.waGroupId}
                </p>
              )}
            </div>
          )}

          {/* NAMA GRUP */}
          <div>
            <label htmlFor="wa-group-name" className={labelClass}>
              Nama Grup <span className="text-red-500">*</span>
            </label>

            <input
              id="wa-group-name"
              type="text"
              value={formData.groupName}
              onChange={(e) =>
                handleChange("groupName", e.target.value)
              }
              placeholder="Contoh: Grup Biro Keuangan"
              className={`${inputClass} ${
                errors.groupName
                  ? "border-red-400 dark:border-red-500"
                  : ""
              }`}
            />

            {errors.groupName && (
              <p className={errorClass}>{errors.groupName}</p>
            )}

            {!useManualGroupId && (
              <p className={helperClass}>
                Terisi otomatis dari grup yang dipilih, tetap bisa
                diubah.
              </p>
            )}
          </div>

          {/* KODE BIRO */}
          <div>
            <label htmlFor="wa-biro-code" className={labelClass}>
              <span className="inline-flex items-center gap-1.5">
                <Building2 size={13} />
                Kode Biro <span className="text-red-500">*</span>
              </span>
            </label>

            <input
              id="wa-biro-code"
              type="text"
              inputMode="numeric"
              value={formData.biroCode}
              onChange={(e) =>
                handleChange(
                  "biroCode",
                  e.target.value.replace(/\D/g, "")
                )
              }
              placeholder="Contoh: 352632"
              className={`${inputClass} ${
                errors.biroCode
                  ? "border-red-400 dark:border-red-500"
                  : ""
              }`}
            />

            {errors.biroCode && (
              <p className={errorClass}>{errors.biroCode}</p>
            )}

            <p className={helperClass}>
              Satu kode biro hanya boleh memiliki satu grup aktif.
            </p>
          </div>

          {/* PIC */}
          <div>
            <label htmlFor="wa-pic-input" className={labelClass}>
              <span className="inline-flex items-center gap-1.5">
                <Phone size={13} />
                Nomor PIC (Opsional)
              </span>
            </label>

            <div className="flex gap-2">
              <input
                id="wa-pic-input"
                type="text"
                inputMode="tel"
                value={picInput}
                onChange={(e) =>
                  handlePicInputChange(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddPic();
                  }
                }}
                placeholder="Contoh: 628xxxxxxxxxx"
                className={`${inputClass} ${
                  errors.pic ? "border-red-400 dark:border-red-500" : ""
                }`}
              />

              <button
                type="button"
                onClick={handleAddPic}
                className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Tambah
              </button>
            </div>

            {errors.pic && (
              <p className={errorClass}>{errors.pic}</p>
            )}

            <p className={helperClass}>
              Bisa menempel beberapa nomor sekaligus, pisahkan
              dengan koma. Awalan 0 otomatis menjadi 62. Nomor yang
              sudah diketik tetap ikut tersimpan walau belum klik
              Tambah.
            </p>

            {formData.picPhoneNumbers.length > 0 && (
              <div className="mt-2 space-y-1.5 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                <p className="mb-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  Daftar PIC ({formData.picPhoneNumbers.length})
                </p>

                {formData.picPhoneNumbers.map((phone) => (
                  <div
                    key={phone}
                    className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-2 dark:bg-slate-800"
                  >
                    <span className="font-mono text-xs text-slate-700 dark:text-slate-200">
                      {phone}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemovePic(phone)}
                      title="Hapus nomor PIC"
                      aria-label={`Hapus nomor ${phone}`}
                      className="rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* STATUS */}
          <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <Power
                size={14}
                className={
                  formData.isActive
                    ? "text-green-600 dark:text-green-400"
                    : "text-slate-500"
                }
              />

              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Status Grup
                </p>

                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  {formData.isActive
                    ? "Grup aktif menerima notifikasi"
                    : "Grup tidak menerima notifikasi"}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={formData.isActive}
              aria-label="Ubah status grup"
              onClick={() =>
                handleChange("isActive", !formData.isActive)
              }
              className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                formData.isActive
                  ? "bg-green-500"
                  : "bg-slate-300 dark:bg-slate-600"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                  formData.isActive ? "left-4" : "left-0.5"
                }`}
              />
            </button>
          </div>

          {/* INFORMASI */}
          <div className="flex gap-2 rounded-lg border border-blue-100 bg-blue-50 p-2.5 dark:border-blue-900/40 dark:bg-blue-950/30">
            <Info
              size={14}
              className="mt-0.5 shrink-0 text-blue-500"
            />

            <p className="text-[10px] leading-relaxed text-blue-700 dark:text-blue-300">
              Setiap grup terhubung dengan satu kode biro, dan satu
              kode biro hanya boleh memiliki satu grup aktif. Nomor
              PIC bersifat opsional.
            </p>
          </div>

          {/* ERROR API */}
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
            >
              {submitError}
            </div>
          )}

          {/* ACTION */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw size={13} />
              Batal
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save size={13} />
                  {isEditing ? "Simpan Perubahan" : "Simpan"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WhatsAppGroupForm;