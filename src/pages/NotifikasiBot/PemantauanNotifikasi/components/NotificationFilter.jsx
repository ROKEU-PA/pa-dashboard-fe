import React from "react";
import {
  Search,
  RotateCcw,
  CalendarDays,
  SlidersHorizontal,
  Filter,
  ChevronDown,
  X,
  Users,
  Building2,
  FileText,
} from "lucide-react";

const STATUS_OPTIONS = [
  { value: "SUCCESS", label: "Berhasil" },
  { value: "UNCONFIRMED", label: "Belum Terkonfirmasi" },
  { value: "FAILED", label: "Gagal" },
  { value: "SKIPPED", label: "Dilewati" },
];

const EVENT_OPTIONS = [
  { value: "spp.submitted", label: "SPP Masuk" },
  { value: "spp.revised", label: "SPP Direvisi" },
  { value: "spp.needs_fix", label: "Perlu Perbaikan" },
];

const FILTER_KEYS = [
  "search",
  "status",
  "startDate",
  "endDate",
  "group",
  "satker",
  "eventType",
];

const NotificationFilter = ({
  filters = {},
  onFilterChange = () => {},
  onReset = () => {},
  groups = [],
  satkers = [],
  events = EVENT_OPTIONS,
}) => {
  const activeFilterCount = FILTER_KEYS.filter((key) =>
    Boolean(filters[key])
  ).length;

  const hasActiveFilters = activeFilterCount > 0;

  const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-blue-400 dark:[color-scheme:dark]";

  const labelClass =
    "mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300";

  const selectClass = `${inputClass} cursor-pointer appearance-none pr-9`;

  const handleChange = (event) => {
    const { name, value } = event.target;
    onFilterChange(name, value);
  };

  const getOptionValue = (option) => {
    if (typeof option !== "object" || option === null) {
      return option ?? "";
    }

    return (
      option.value ??
      option.id ??
      option.code ??
      option.wa_group_id ??
      ""
    );
  };

  const getOptionLabel = (option) => {
    if (typeof option !== "object" || option === null) {
      return option;
    }

    return (
      option.label ??
      option.name ??
      option.group_name ??
      option.satker_name ??
      option.event_name ??
      getOptionValue(option)
    );
  };

  const renderSelect = ({
    id,
    name,
    label,
    placeholder,
    icon: Icon,
    options = [],
  }) => (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          />
        )}

        <select
          id={id}
          name={name}
          value={filters[name] || ""}
          onChange={handleChange}
          className={`${selectClass} ${Icon ? "pl-9" : ""}`}
        >
          <option value="">{placeholder}</option>

          {options.map((option, index) => {
            const value = getOptionValue(option);
            const labelValue = getOptionLabel(option);

            if (value === "") return null;

            return (
              <option
                key={`${name}-${value}-${index}`}
                value={value}
                className="bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {labelValue}
              </option>
            );
          })}
        </select>

        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        />
      </div>
    </div>
  );

  const renderDateInput = ({ id, name, label, min, max }) => (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        <CalendarDays
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        />

        <input
          id={id}
          type="date"
          name={name}
          min={min}
          max={max}
          value={filters[name] || ""}
          onChange={handleChange}
          className={`${inputClass} pl-9`}
        />
      </div>
    </div>
  );

  const renderSearch = () => (
    <div className="min-w-0 flex-1">
      <label htmlFor="notification-search" className={labelClass}>
        Pencarian
      </label>

      <div className="group relative">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-blue-600 dark:text-slate-500 dark:group-focus-within:text-blue-400"
        />

        <input
          id="notification-search"
          type="text"
          name="search"
          value={filters.search || ""}
          onChange={handleChange}
          placeholder="Cari nomor SPP, nama satker, atau jenis event..."
          className={`${inputClass} pl-9 pr-9`}
        />

        {filters.search && (
          <button
            type="button"
            onClick={() => onFilterChange("search", "")}
            aria-label="Hapus pencarian"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-700 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <SlidersHorizontal size={17} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                Filter Log Notifikasi
              </h2>

              {hasActiveFilters && (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {activeFilterCount} filter aktif
                </span>
              )}
            </div>

            <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
              Cari dan sesuaikan riwayat pengiriman notifikasi.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400 sm:self-auto"
        >
          <RotateCcw size={13} />
          Reset Filter
        </button>
      </div>

      {/* FILTER CONTENT */}
      <div className="space-y-4 p-5">
        {/* FILTER UTAMA */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {renderDateInput({
            id: "notification-start-date",
            name: "startDate",
            label: "Tanggal Mulai",
            max: filters.endDate || undefined,
          })}

          {renderDateInput({
            id: "notification-end-date",
            name: "endDate",
            label: "Tanggal Selesai",
            min: filters.startDate || undefined,
          })}

          {renderSelect({
            id: "notification-group",
            name: "group",
            label: "Grup Tujuan",
            placeholder: "Semua grup WhatsApp",
            icon: Users,
            options: groups,
          })}

          {renderSelect({
            id: "notification-satker",
            name: "satker",
            label: "Satuan Kerja",
            placeholder: "Semua satker",
            icon: Building2,
            options: satkers,
          })}

          {renderSelect({
            id: "notification-event",
            name: "eventType",
            label: "Jenis Event",
            placeholder: "Semua jenis event",
            icon: FileText,
            options: events,
          })}
        </div>

        {/* PENCARIAN DAN STATUS */}
        <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 dark:border-slate-700 sm:flex-row sm:items-end">
          {renderSearch()}

          <div className="w-full sm:w-56 sm:shrink-0">
            {renderSelect({
              id: "notification-status",
              name: "status",
              label: "Status Pengiriman",
              placeholder: "Semua status",
              options: STATUS_OPTIONS,
            })}
          </div>
        </div>

        {/* FILTER INFORMATION */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
          <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
            <Filter size={13} />

            {hasActiveFilters ? (
              <span>
                <span className="font-medium text-slate-500 dark:text-slate-300">
                  Filter aktif:
                </span>{" "}
                <strong className="font-semibold text-blue-600 dark:text-blue-400">
                  {activeFilterCount} kriteria
                </strong>
              </span>
            ) : (
              <span>Menampilkan seluruh riwayat notifikasi</span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="text-[11px] font-semibold text-blue-600 transition hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Hapus semua filter
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default NotificationFilter;