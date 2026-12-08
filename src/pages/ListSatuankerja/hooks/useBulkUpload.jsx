import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { CircleCheck, Clock3, AlertCircle } from "lucide-react";
import {
  archiveRequest,
  uploadArchiveFile,
} from "@/utils/archiveChunkUpload";

const NOT_IN_DATABASE_MESSAGE = "Data tidak ada di database.";
const friendlyMessage = (rawMessage, status) => {
  const text = String(rawMessage || "").trim();
  const code = Number(status);

  // Kode biro tidak dikenal.
  const biro = text.match(/biro\s*code\s*'?([^'\s]*)'?\s*tidak\s*sah/i);
  if (biro) {
    return `Kode biro ${biro[1]} tidak terdaftar di database. Periksa kembali kode biro pada nama file.`;
  }

  // Dokumen sudah pernah diunggah.
  if (/sudah\s+(wujud|ada)|already\s+exist|duplicate/i.test(text)) {
    const spp = text.match(/SPP\s*'([^']+)'/i)?.[1];
    const tahun = text.match(/Tahun\s*'([^']+)'/i)?.[1];

    const detail = spp
      ? ` (No. SPP ${spp}${tahun ? `, Tahun ${tahun}` : ""})`
      : "";

    return `Dokumen ini sudah ada di database${detail}. Tidak perlu diunggah lagi.`;
  }

  // Data tidak ditemukan.
  if (
    code === 404 ||
    /tidak\s+(ada|ditemukan|terdaftar)|not\s+found|does\s+not\s+exist/i.test(
      text,
    )
  ) {
    return NOT_IN_DATABASE_MESSAGE;
  }

  // Pesan ringkasan batch bukan alasan sebenarnya.
  if (/batch\s+chunk\s+upload\s+selesai/i.test(text)) {
    return "Dokumen gagal diproses. Silakan coba lagi atau hubungi admin.";
  }

  if (code === 0) {
    return "Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.";
  }

  if (code === 408) {
    return "Proses terlalu lama. Silakan coba lagi.";
  }

  if (code === 401 || code === 403) {
    return "Sesi login berakhir atau Anda tidak memiliki izin. Silakan login ulang.";
  }

  if (code === 413) {
    return "Ukuran file terlalu besar untuk diproses server.";
  }

  if (code >= 500) {
    return "Terjadi gangguan di server. Silakan coba lagi nanti atau hubungi admin.";
  }

  return null;
};

const resolveFailureMessage = (
  message,
  status,
  fallback = "Upload gagal. Silakan coba lagi.",
) => friendlyMessage(message, status) || message || fallback;

export const useBulkUpload = () => {
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const uploadLockRef = useRef(false);
  const [bulkFiles, setBulkFilesState] = useState([]);
  const bulkFilesRef = useRef([]);

  const setBulkFiles = (updater) => {
    setBulkFilesState((prev) => {
      const updated =
        typeof updater === "function" ? updater(prev) : updater;

      bulkFilesRef.current = updated;

      return updated;
    });
  };

  const [isDragging, setIsDragging] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const BATCH_SIZE = 10;

  const [uploadSummary, setUploadSummary] = useState({
    total: 0,
    success: 0,
    failed: 0,
    pending: 0,
    uploading: 0,
    completed: false,
  });

  const createBatches = (files, batchSize) => {
    if (!Array.isArray(files) || batchSize <= 0) {
      return [];
    }

    const batches = [];
    for (let i = 0; i < files.length; i += batchSize) {
      batches.push(files.slice(i, i + batchSize));
    }
    return batches;
  };

  const createBulkFileItem = (
    file,
    status = "Pending",
    error = "",
    relativePath = "",
    sourceType = "File",
  ) => ({
    id: `${file.name}-${file.lastModified}-${Math.random()}`,
    file,
    name: file.name,
    size: file.size,
    status,
    progress: 0,
    error,
    relativePath: relativePath || file.name,
    sourceType,
    extractedData: null,
    minioPath: "",
    pagesDetected: null,
  });

  const validateBulkFile = (file) => {
    if (!file || !file.name) {
      return {
        valid: false,
        error: "File tidak boleh kosong.",
      };
    }

    const fileName = file.name.toLowerCase();
    if (file.type !== "application/pdf" && !fileName.endsWith(".pdf")) {
      return {
        valid: false,
        error: "Semua file harus berformat PDF.",
      };
    }

    if (file.size < 1) {
      return {
        valid: false,
        error: "File kosong.",
      };
    }

    return {
      valid: true,
      error: "",
    };
  };

  const handleBulkFiles = (fileList) => {
    if (uploadLockRef.current) return;

    const files = Array.from(fileList || []);
    if (!files.length) return;

    const newItems = files.map((file) => {
      const validation = validateBulkFile(file);

      if (!validation.valid) {
        return createBulkFileItem(
          file,
          "Error",
          validation.error,
          file.name,
          "File",
        );
      }

      return createBulkFileItem(file, "Pending", "", file.name, "File");
    });

    setBulkFiles((prev) => {
      const updated = [...prev, ...newItems];
      setUploadSummary(calculateSummary(updated));
      return updated;
    });
  };

  const handleBulkInputChange = (event) => {
    handleBulkFiles(event.target.files);
    event.target.value = "";
    setIsAddMenuOpen(false);
  };

  const handleFolderInputChange = (event) => {
    if (uploadLockRef.current) {
      event.target.value = "";
      setIsAddMenuOpen(false);
      return;
    }

    const files = Array.from(event.target.files || []);
    if (!files.length) {
      setIsAddMenuOpen(false);
      return;
    }

    const newItems = files.map((file) => {
      const validation = validateBulkFile(file);
      const relativePath = file.webkitRelativePath || file.name;

      if (!validation.valid) {
        return createBulkFileItem(
          file,
          "Error",
          validation.error,
          relativePath,
          "Folder",
        );
      }

      return createBulkFileItem(file, "Pending", "", relativePath, "Folder");
    });

    setBulkFiles((prev) => {
      const updated = [...prev, ...newItems];
      setUploadSummary(calculateSummary(updated));
      return updated;
    });

    event.target.value = "";
    setIsAddMenuOpen(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (uploadLockRef.current) return;

    handleBulkFiles(event.dataTransfer.files);
  };

  const handleDragOver = (event) => {
    event.preventDefault();

    if (!uploadLockRef.current) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const removeBulkFile = (id) => {
    if (uploadLockRef.current) return;

    setBulkFiles((prev) => {
      const updated = prev.filter((file) => file.id !== id);
      setUploadSummary(calculateSummary(updated));
      return updated;
    });
  };

  const clearBulkFiles = () => {
    if (uploadLockRef.current) return;

    setBulkFiles([]);

    setUploadSummary({
      total: 0,
      success: 0,
      failed: 0,
      pending: 0,
      uploading: 0,
      completed: false,
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";

    const mb = bytes / (1024 * 1024);

    if (mb >= 1) {
      return `${mb.toFixed(1)} MB`;
    }

    return `${Math.ceil(bytes / 1024)} KB`;
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Success":
        return {
          wrapper: "bg-emerald-50 text-emerald-600 border-emerald-100",
          icon: <CircleCheck size={13} />,
        };

      case "Uploading":
        return {
          wrapper: "bg-blue-50 text-blue-600 border-blue-100",
          icon: <Clock3 size={13} />,
        };

      case "Failed":
      case "Error":
        return {
          wrapper: "bg-red-50 text-red-600 border-red-100",
          icon: <AlertCircle size={13} />,
        };

      default:
        return {
          wrapper: "bg-amber-50 text-amber-600 border-amber-100",
          icon: <Clock3 size={13} />,
        };
    }
  };

  const calculateSummary = (files) => {
    const total = files.length;

    const success = files.filter((file) => file.status === "Success").length;

    const failed = files.filter(
      (file) => file.status === "Failed" || file.status === "Error",
    ).length;

    const pending = files.filter((file) => file.status === "Pending").length;

    const uploading = files.filter(
      (file) => file.status === "Uploading",
    ).length;

    const completed = total > 0 && success + failed === total;

    return {
      total,
      success,
      failed,
      pending,
      uploading,
      completed,
    };
  };

  const getErrorMessage = (error) => {
    const data = error?.response?.data;
    const status = error?.status ?? error?.response?.status;

    if (data?.errors) {
      return Object.values(data.errors).flat().join(", ");
    }

    if (data?.files) {
      return Object.values(data.files).flat().join(", ");
    }

    return resolveFailureMessage(
      data?.message || data?.error || error?.message,
      status,
    );
  };

  const normalizeFileName = (value) => {
    return String(value || "")
      .replace(/\\/g, "/")
      .split("/")
      .pop()
      .trim()
      .toLowerCase();
  };

  const findFileDetail = (batchItem, details) => {
    if (!Array.isArray(details)) return null;

    const fileName = normalizeFileName(
      batchItem?.file?.name || batchItem?.name,
    );

    if (!fileName) return null;

    return details.find((detail) => {
      const responseFileName = normalizeFileName(
        detail?.original_filename || detail?.filename || detail?.name,
      );

      return responseFileName === fileName;
    });
  };

  const updateItem = (id, patch) => {
    setBulkFiles((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      );
      setUploadSummary(calculateSummary(updated));
      return updated;
    });
  };

  const failItems = (batch, message) => {
    const ids = new Set(batch.map((item) => item.id));

    setBulkFiles((prev) => {
      const updated = prev.map((item) =>
        ids.has(item.id)
          ? { ...item, status: "Failed", progress: 0, error: message }
          : item,
      );
      setUploadSummary(calculateSummary(updated));
      return updated;
    });
  };

  // Mengembalikan true bila SEMUA file pada batch berhasil diproses backend.
  const applySuccessResponse = (batch, result) => {
    const details = Array.isArray(result?.details) ? result.details : [];

    const allSuccess = batch.every((batchItem) => {
      const detail = findFileDetail(batchItem, details);

      return (
        detail &&
        String(detail.status || "")
          .trim()
          .toLowerCase() === "success"
      );
    });

    setBulkFiles((prev) => {
      const updated = prev.map((item) => {
        const batchItem = batch.find((batchFile) => batchFile.id === item.id);

        if (!batchItem) return item;

        const detail = findFileDetail(batchItem, details);

        if (!detail) {
          return {
            ...item,
            status: "Failed",
            progress: 0,
            error:
              "Detail file tidak ditemukan pada response backend. Periksa nama file pada response.",
          };
        }

        const detailStatus = String(detail.status || "")
          .trim()
          .toLowerCase();

        if (detailStatus === "success") {
          return {
            ...item,
            status: "Success",
            progress: 100,
            error: "",
            extractedData: detail.extracted_data ?? null,
            minioPath: detail.minio_path ?? "",
            pagesDetected: detail.pages_detected ?? null,
          };
        }

        return {
          ...item,
          status: "Failed",
          progress: 0,
          error: resolveFailureMessage(
            detail.message || detail.error,
            detail.status_code,
            `File gagal diproses. Status backend: ${
              detail.status || "tidak diketahui"
            }`,
          ),
          extractedData: detail.extracted_data ?? null,
          minioPath: detail.minio_path ?? "",
          pagesDetected: detail.pages_detected ?? null,
        };
      });

      setUploadSummary(calculateSummary(updated));

      return updated;
    });

    return allSuccess;
  };

  const applyFailedResponse = (batch, result) => {
    failItems(
      batch,
      resolveFailureMessage(
        result?.message || result?.error,
        result?.status_code,
        "File ditolak oleh backend.",
      ),
    );
  };

  const cancelStagedUploads = async ({ baseUrl, token, uploadIds }) => {
    for (const uploadId of uploadIds) {
      try {
        await archiveRequest({
          baseUrl,
          token,
          path: `/archive/uploads/${uploadId}/cancel`,
          body: {},
        });
      } catch {
        // Sesi tersisa mengikuti pembersihan upload kedaluwarsa.
      }
    }
  };

  const uploadBulkFiles = async (retryOnly = false) => {
    if (uploadLockRef.current) return;

    const validFiles = bulkFilesRef.current.filter((item) => {
      const validation = validateBulkFile(item.file);

      if (!validation.valid) return false;

      if (retryOnly) {
        return item.status === "Failed";
      }

      return item.status === "Pending";
    });

    if (!validFiles.length) {
      alert("Tidak ada file PDF yang siap diupload.");
      return;
    }

    uploadLockRef.current = true;

    const toastId = toast.loading("Mengunggah dokumen massal... 0%", {
      position: "top-right",
      autoClose: false,
      closeButton: false,
    });

    try {
      setIsUploading(true);

      const pendingIds = new Set(validFiles.map((item) => item.id));

      setBulkFiles((prev) => {
        const updated = prev.map((item) =>
          pendingIds.has(item.id)
            ? { ...item, status: "Uploading", progress: 0, error: "" }
            : item,
        );

        setUploadSummary(calculateSummary(updated));
        return updated;
      });

      const batches = createBatches(validFiles, BATCH_SIZE);

      const auth = sessionStorage.getItem("auth");
      let token = null;

      try {
        token = auth ? JSON.parse(auth)?.accessToken : null;
      } catch (error) {
        console.error("Gagal membaca auth session:", error);
      }

      const baseUrl =
        import.meta.env.REACT_APP_API_BASE_URL ||
        import.meta.env.VITE_API_BASE_URL;

      if (!baseUrl) {
        throw new Error("Alamat API belum dikonfigurasi.");
      }

      if (!token) {
        throw new Error("Sesi login sudah berakhir. Silakan login ulang.");
      }

      const totalBytes = validFiles.reduce(
        (total, item) => total + item.file.size,
        0,
      );
      let doneBytes = 0;
      let displayedProgress = 0;
      let fileNumber = 0;
      let currentLabel = "";
      let failedCount = 0;

      const showProgress = (currentBytes, label) => {
        const overall = Math.min(
          99,
          Math.floor(((doneBytes + currentBytes) / totalBytes) * 100),
        );

        displayedProgress = Math.max(displayedProgress, overall);

        if (label !== undefined) {
          currentLabel = label;
        }

        toast.update(toastId, {
          render: (
            <div>
              <div>Mengunggah dokumen massal... {displayedProgress}%</div>

              <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>
                File {fileNumber}/{validFiles.length}
                {currentLabel ? ` • ${currentLabel}` : ""}
              </div>
            </div>
          ),
          progress: displayedProgress / 100,
          isLoading: true,
          autoClose: false,
        });
      };

      for (const batch of batches) {
        for (const item of batch) {
          let uploadId = null;
          fileNumber += 1;

          try {
            // 1. Unggah file per sesi (chunk 10 MiB) ke server.
            uploadId = await uploadArchiveFile({
              baseUrl,
              token,
              file: item.file,
              onProgress: (percent, label) => {
                const filePercent = Math.min(100, Math.floor(percent));

                updateItem(item.id, { progress: filePercent });
                showProgress(item.file.size * (filePercent / 100), label);
              },
            });

            showProgress(item.file.size, "Memeriksa dan menyimpan dokumen");

            // 2. Proses file yang sudah terunggah.
            const result = await archiveRequest({
              baseUrl,
              token,
              path: "/archive/bulk-upload/consume",
              body: { upload_id: uploadId },
              retry: false,
            });

            const itemSuccess = applySuccessResponse([item], result);

            if (!itemSuccess) {
              failedCount += 1;
            }
          } catch (itemError) {
            console.error("[BULK UPLOAD] Gagal:", itemError);

            failedCount += 1;

            const definiteRejection = [
              400, 403, 404, 413, 415, 422,
            ].includes(itemError?.status);

            if (uploadId && definiteRejection) {
              await cancelStagedUploads({
                baseUrl,
                token,
                uploadIds: [uploadId],
              });
            }

            // Ambil alasan sebenarnya dari detail balasan backend.
            const detail = findFileDetail(item, itemError?.result?.details);

            updateItem(item.id, {
              status: "Failed",
              progress: 0,
              error: detail
                ? resolveFailureMessage(
                    detail.message || detail.error,
                    detail.status_code,
                    "Dokumen gagal diproses.",
                  )
                : getErrorMessage(itemError),
            });
          }

          doneBytes += item.file.size;
          showProgress(0, "");
        }
      }

      // Notifikasi selesai: muncul sebentar lalu hilang sendiri.
      toast.update(toastId, {
        render:
          failedCount > 0
            ? `Selesai, ${failedCount} dokumen gagal. Lihat daftar hasil.`
            : "Data berhasil disimpan!",
        type: failedCount > 0 ? "warning" : "success",
        isLoading: false,
        autoClose: failedCount > 0 ? 4000 : 2500,
        closeOnClick: true,
        closeButton: true,
        progress: undefined,
      });
    } catch (error) {
      console.error("Bulk upload error:", error);

      toast.update(toastId, {
        render: "Upload massal gagal!",
        type: "error",
        isLoading: false,
        autoClose: 3000,
        closeButton: true,
      });

      const errorMessage = getErrorMessage(error);

      setBulkFiles((prev) => {
        const updated = prev.map((item) =>
          item.status === "Uploading"
            ? { ...item, status: "Failed", progress: 0, error: errorMessage }
            : item,
        );

        setUploadSummary(calculateSummary(updated));
        return updated;
      });
    } finally {
      uploadLockRef.current = false;
      setIsUploading(false);

      setBulkFiles((prev) => {
        setUploadSummary(calculateSummary(prev));
        return prev;
      });
    }
  };

  const retryFailedUploads = async () => {
    if (uploadLockRef.current) return;

    const failedItems = bulkFilesRef.current.filter(
      (item) => item.status === "Failed" || item.status === "Error",
    );

    if (failedItems.length === 0) {
      toast.info("Tidak ada file gagal yang perlu diupload ulang.");
      return;
    }

    await uploadBulkFiles(true);
  };

  const retryBulkFile = (fileItem) => {
    if (uploadLockRef.current) return;

    setBulkFiles((prev) => {
      const updated = prev.map((item) =>
        item.id === fileItem.id
          ? {
              ...item,
              status: "Pending",
              progress: 0,
              error: "",
              extractedData: null,
              minioPath: "",
              pagesDetected: null,
            }
          : item,
      );

      setUploadSummary(calculateSummary(updated));
      return updated;
    });
  };

  const totalFiles = bulkFiles.length;

  const successFiles = bulkFiles.filter(
    (file) => file.status === "Success",
  ).length;

  const uploadingFiles = bulkFiles.filter(
    (file) => file.status === "Uploading",
  ).length;

  const pendingFiles = bulkFiles.filter(
    (file) => file.status === "Pending",
  ).length;

  const failedFiles = bulkFiles.filter(
    (file) => file.status === "Failed" || file.status === "Error",
  ).length;

  // Progres keseluruhan dihitung dari ukuran file:
  // file selesai = 100%, file yang sedang diunggah = progres chunk-nya
  // (maksimal 99% sampai server selesai memproses), file menunggu = 0%.
  // File yang gagal validasi (Error) tidak ikut dihitung.
  const progressPercentage = (() => {
    const countable = bulkFiles.filter((file) => file.status !== "Error");

    const totalSize = countable.reduce(
      (sum, file) => sum + (file.size || 0),
      0,
    );

    if (!totalSize) return 0;

    const doneSize = countable.reduce((sum, file) => {
      let percent = 0;

      if (file.status === "Success" || file.status === "Failed") {
        percent = 100;
      } else if (file.status === "Uploading") {
        percent = Math.min(99, Number(file.progress) || 0);
      }

      return sum + (file.size || 0) * (percent / 100);
    }, 0);

    return Math.floor((doneSize / totalSize) * 100);
  })();

  return {
    fileInputRef,
    folderInputRef,

    bulkFiles,
    setBulkFiles,

    isDragging,
    isAddMenuOpen,
    setIsAddMenuOpen,
    isUploading,

    BATCH_SIZE,

    uploadSummary,

    createBulkFileItem,
    validateBulkFile,
    handleBulkFiles,
    handleBulkInputChange,
    handleFolderInputChange,

    handleDrop,
    handleDragOver,
    handleDragLeave,

    removeBulkFile,
    clearBulkFiles,
    retryBulkFile,
    retryFailedUploads,

    createBatches,
    uploadBulkFiles,

    formatFileSize,
    getStatusStyle,

    totalFiles,
    successFiles,
    uploadingFiles,
    pendingFiles,
    failedFiles,
    progressPercentage,
  };
};