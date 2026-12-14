/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import Table from "@/components/Table";
import TableRow from "@/components/TableRow";
import TablePagination from "@/components/TablePagination";
import TableHeader from "@/components/TableHeader";
import TableCell from "@/components/TableCell";
import { TableBody } from "@/components/TableBody";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import Select from "@/components/Select";
import Input from "@/components/Input";
import { toast } from "react-toastify";
import { apiRequest } from "@/services/APIHelper";
import { Search, Upload, Award, X, FileText } from "lucide-react";
import moment from "moment";

const PERIOD_URL = null; 
const formatOptions = [
  { value: "ya", label: "Ya, ini format baru" },
  { value: "tidak", label: "Tidak, ini format lama" },
];

const columns = [
  { key: "eselon_code", label: "Eselon" },
  { key: "satker_code", label: "Kode Satker" },
  { key: "name", label: "Satuan Kerja", wide: true },
  { key: "nilai_ikpa", label: "Nilai IKPA", numeric: true, bold: true },
  { key: "prev_value", alt: "prevValue", label: "Nilai Sebelumnya", numeric: true },
  { key: "revisi_dipa", label: "Revisi DIPA", numeric: true },
  { key: "deviasi_hal3_dipa", label: "Deviasi Hal 3 DIPA", numeric: true },
  { key: "penyelesaian_tagihan", label: "Penyelesaian Tagihan", numeric: true },
  { key: "pengelolaan_up_tup", label: "Pengelolaan UP/TUP", numeric: true },
  { key: "belanja_kontraktual", label: "Belanja Kontraktual", numeric: true },
  { key: "capaian_output", label: "Capaian Output", numeric: true },
  { key: "realisasi_anggaran", label: "Realisasi Anggaran", numeric: true },
  { key: "dispensasi_spm", label: "Dispensasi SPM", numeric: true },
];

const getValue = (row, col) =>
  row[col.key] !== undefined ? row[col.key] : col.alt ? row[col.alt] : undefined;

const renderCell = (value, col) => {
  if (value === null || value === undefined || value === "") return "-";
  if (col.numeric && !isNaN(Number(value))) {
    return Number(value).toLocaleString("id-ID", { maximumFractionDigits: 2 });
  }
  return String(value);
};

const toPeriod = (p) => {
  let y;
  let m;
  if (typeof p === "string") {
    [y, m] = p.split("-");
  } else if (p && typeof p === "object") {
    y = p.year ?? p.tahun;
    m = p.month ?? p.bulan;
  }
  if (!y || !m || isNaN(Number(m))) return null;
  return `${y}-${String(Number(m)).padStart(2, "0")}`;
};

export default function IkpaDataManagementPage() {
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(0);

  const [allData, setAllData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchKey, setSearchKey] = useState("");

  const [periods, setPeriods] = useState([]);
  const [periodsLoaded, setPeriodsLoaded] = useState(false);
  const [filterPeriode, setFilterPeriode] = useState(moment().format("YYYY-MM"));

  const [isOpenImport, setIsOpenImport] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [importForm, setImportForm] = useState({
    month: moment().format("M"),
    year: moment().format("YYYY"),
    formatBaru: "tidak",
    file: null,
  });
  const [selectMonthOpen, setSelectMonthOpen] = useState(false);
  const [selectYearOpen, setSelectYearOpen] = useState(false);

  const months = Array.from({ length: 12 }, (_, i) => ({
    label: moment().month(i).format("MMMM"),
    value: String(i + 1),
  }));
  const years = Array.from({ length: 5 }, (_, i) => ({
    label: String(moment().year() + i - 2),
    value: String(moment().year() + i - 2),
  }));

  // batas pilihan periode (dari API)
  const minPeriode = periods.length > 0 ? periods[0] : undefined;
  const maxPeriode = periods.length > 0 ? periods[periods.length - 1] : undefined;

  const fetchPeriods = async (keepSelection = false) => {
    let list = [];
    if (PERIOD_URL) {
      try {
        const res = await apiRequest({ url: PERIOD_URL });
        const raw = res?.data;
        const arr = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.data)
            ? raw.data
            : [];
        list = [...new Set(arr.map(toPeriod).filter(Boolean))].sort();
      } catch (err) {
      }
    }
    setPeriods(list);

    if (!keepSelection && list.length > 0 && !list.includes(filterPeriode)) {
      setFilterPeriode(list[list.length - 1]);
    }
    setPeriodsLoaded(true);
  };

  const fetchData = async () => {
    const [year, month] = filterPeriode.split("-");
    setIsLoading(true);
    try {
      const res = await apiRequest({
        url: `/pa/ikpa/all?eselon_code=all&month=${month}&year=${year}&ikpas=false`,
      });
      const raw = res?.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
          ? raw.data
          : [];
      setAllData(list);
    } catch (err) {
      toast.error("Gagal menarik data IKPA");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPeriods();
  }, []);

  useEffect(() => {
    if (!periodsLoaded) return;
    setPage(0);
    fetchData();
  }, [filterPeriode, periodsLoaded]);

  const filtered = searchKey
    ? allData.filter((r) =>
        JSON.stringify(r).toLowerCase().includes(searchKey.toLowerCase()),
      )
    : allData;
  const totalPage = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const tableData = filtered.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  const handleImport = async (e) => {
    e.preventDefault();
    if (!importForm.file) return toast.warning("Pilih file Excel terlebih dahulu!");

    setIsUploading(true);
    const formData = new FormData();
    formData.append("excel", importForm.file);
    formData.append("month", importForm.month);
    formData.append("year", importForm.year);
    formData.append("isNew", importForm.formatBaru === "ya" ? "1" : "0");

      try {
        const res = await apiRequest({
            url: "/pa/ikpa/import",
            method: "POST",
            options: { body: formData },
            isMultiType: true,
        });

      if (res.success) {
        toast.success("Berhasil mengimpor data IKPA!");
        setIsOpenImport(false);
        setImportForm({...importForm, file: null });

        const target = `${importForm.year}-${String(importForm.month).padStart(2, "0")}`;
        await fetchPeriods(true);
        if (target === filterPeriode) fetchData();
        else setFilterPeriode(target);
      } else {
        toast.error(res.message || "Gagal mengimpor data.");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan server saat mengimpor data.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full min-h-[80vh] flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-[#0A111E] p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Award size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
              Data IKPA
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Kelola dan import data Indikator Kinerja Pelaksanaan Anggaran.
            </p>
          </div>
        </div>

        <div className="w-full md:w-auto relative z-10">
          <Input
            type="month"
            value={filterPeriode}
            min={minPeriode}
            max={maxPeriode}
            onChange={(e) => e.target.value && setFilterPeriode(e.target.value)}
            className="w-full md:w-[200px]"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-[#0A111E] rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/10 p-6 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row justify-end items-start md:items-center gap-4 w-full">
          <div className="flex flex-col sm:flex-row items-center justify-end gap-4 w-full md:w-auto ml-auto">
            <div className="relative w-full sm:w-[240px]">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Cari satker atau kode..."
                className="w-full h-10 pl-9 pr-4 text-sm border border-slate-200 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-white/5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all dark:text-white"
                value={searchKey}
                onChange={(e) => {
                  setSearchKey(e.target.value);
                  setPage(0);
                }}
              />
            </div>

            <Button
              onClick={() => {
                setIsOpenImport(true);
                setImportForm({ ...importForm, file: null });
              }}
              className="w-full sm:w-auto whitespace-nowrap shadow-md shadow-emerald-500/20"
              style={{ backgroundColor: "#10b981", borderColor: "#10b981" }}
              icon={<Upload size={18} strokeWidth={2.5} />}
            >
              Import Excel
            </Button>
          </div>
        </div>

        <div className="border border-slate-100 dark:border-white/10 rounded-2xl overflow-auto w-full relative max-h-[50vh] custom-scrollbar">
          <Table sx={{ minWidth: 1400 }}>
            <TableHeader className="bg-slate-50 dark:bg-white/5">
              <TableRow>
                {columns.map((col) => (
                  <TableCell
                    component="th"
                    align={col.numeric ? "right" : "left"}
                    key={col.key}
                    className="py-4 text-[12px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-white/5">
              {tableData.length > 0 ? (
                tableData.map((row, index) => (
                  <TableRow
                    key={row._id || row.id || index}
                    className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors"
                  >
                    {columns.map((col) => (
                      <TableCell
                        key={col.key}
                        align={col.numeric ? "right" : "left"}
                        className={`text-xs text-slate-700 dark:text-slate-200 ${
                          col.bold ? "font-bold" : "font-medium"
                        } ${col.wide ? "min-w-[260px]" : "whitespace-nowrap"}`}
                      >
                        {renderCell(getValue(row, col), col)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    align="center"
                    className="py-10 text-slate-500 dark:text-slate-400"
                  >
                    {isLoading
                      ? "Memuat data..."
                      : "Belum ada data IKPA untuk periode ini."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

      <TablePagination
        page={page}
        totalPages={totalPage}
        onPageChange={setPage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
            setRowsPerPage(e);
            setPage(0);
        }}
        />
        </div>

      <Modal
        open={isOpenImport}
        onClose={() => !isUploading && setIsOpenImport(false)}
        title="Import Data IKPA"
        maxWidth="600px"
      >
        <div className="p-5">
          <form onSubmit={handleImport} className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-4 relative z-20">
              <Select
                label="Bulan Data"
                name="month"
                value={importForm.month}
                onChange={(e) => setImportForm({ ...importForm, month: e.target.value })}
                options={months}
                isOpen={selectMonthOpen}
                setIsOpen={(open) => {
                  setSelectMonthOpen(open);
                  if (open) setSelectYearOpen(false);
                }}
                required
              />
              <Select
                label="Tahun Data"
                name="year"
                value={importForm.year}
                onChange={(e) => setImportForm({ ...importForm, year: e.target.value })}
                options={years}
                isOpen={selectYearOpen}
                setIsOpen={(open) => {
                  setSelectYearOpen(open);
                  if (open) setSelectMonthOpen(false);
                }}
                required
              />
            </div>

            <div className="w-full relative z-10">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                Apakah menggunakan format baru? <span className="text-rose-500">*</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                {formatOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl cursor-pointer text-sm font-semibold transition-colors ${
                      importForm.formatBaru === opt.value
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                    }`}
                  >
                    <input
                      type="radio"
                      name="formatBaru"
                      value={opt.value}
                      checked={importForm.formatBaru === opt.value}
                      onChange={(e) =>
                        setImportForm({ ...importForm, formatBaru: e.target.value })
                      }
                      className="accent-emerald-600"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="w-full mt-2 relative z-10">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                File Data IKPA <span className="text-rose-500">*</span>
              </p>

              {!importForm.file ? (
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-slate-300 border-dashed rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <div className="p-3 bg-white dark:bg-slate-800 rounded-full shadow-sm mb-3">
                      <Upload className="w-6 h-6 text-emerald-500" />
                    </div>
                    <p className="mb-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Klik atau tarik file .xlsx ke sini
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Format didukung: XLSX, XLS (Max 5MB)
                    </p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".xlsx, .xls"
                    onChange={(e) =>
                      setImportForm({ ...importForm, file: e.target.files[0] })
                    }
                  />
                </label>
              ) : (
                <div className="flex items-center justify-between p-4 border border-emerald-200 bg-emerald-50 dark:bg-emerald-500/10 dark:border-emerald-500/20 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg text-emerald-600">
                      <FileText size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {importForm.file.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(importForm.file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImportForm({ ...importForm, file: null })}
                    className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-lg transition-colors"
                  >
                    <X size={18} strokeWidth={2.5} />
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-white/10 mt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpenImport(false)}
                disabled={isUploading}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={isUploading}>
                {isUploading ? "Memproses Data..." : "Mulai Import"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}