import React from "react";
import {
  Send,
  CheckCircle2,
  XCircle,
  Clock3,
  SkipForward,
} from "lucide-react";

const NotificationStats = ({ statistics = {} }) => {
  // ==========================================
  // NORMALIZE STATISTICS
  // ==========================================

  const total = Number(statistics?.total) || 0;
  const success = Number(statistics?.success) || 0;
  const unconfirmed = Number(statistics?.unconfirmed) || 0;
  const failed = Number(statistics?.failed) || 0;
  const skipped = Number(statistics?.skipped) || 0;

  // ==========================================
  // HELPERS
  // ==========================================

  const formatNumber = (value) => value.toLocaleString("id-ID");

  const getPercentage = (value) => {
    if (!total) return "0";

    return ((value / total) * 100).toFixed(1).replace(".", ",");
  };

  // ==========================================
  // STATISTICS DATA
  // ==========================================

  const stats = [
    {
      id: "total",
      label: "Total Notifikasi",
      value: total,
      description: "Seluruh riwayat notifikasi",
      icon: Send,
      iconColor: "text-blue-600 dark:text-blue-400",
      iconBg: "bg-blue-50 dark:bg-blue-950/40",
      accent: "bg-blue-500",
      valueColor: "text-slate-800 dark:text-white",
    },
    {
      id: "success",
      label: "Berhasil Dikirim",
      value: success,
      description: `${getPercentage(success)}% dari total`,
      icon: CheckCircle2,
      iconColor: "text-emerald-600 dark:text-emerald-400",
      iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
      accent: "bg-emerald-500",
      valueColor: "text-emerald-600 dark:text-emerald-400",
    },
    {
      id: "failed",
      label: "Gagal Dikirim",
      value: failed,
      description: `${getPercentage(failed)}% dari total`,
      icon: XCircle,
      iconColor: "text-red-500 dark:text-red-400",
      iconBg: "bg-red-50 dark:bg-red-950/40",
      accent: "bg-red-500",
      valueColor: "text-red-600 dark:text-red-400",
    },
    {
      id: "unconfirmed",
      label: "Belum Terkonfirmasi",
      value: unconfirmed,
      description: `${getPercentage(unconfirmed)}% dari total`,
      icon: Clock3,
      iconColor: "text-amber-600 dark:text-amber-400",
      iconBg: "bg-amber-50 dark:bg-amber-950/40",
      accent: "bg-amber-500",
      valueColor: "text-amber-600 dark:text-amber-400",
    },
    {
      id: "skipped",
      label: "Dilewati",
      value: skipped,
      description: `${getPercentage(skipped)}% dari total`,
      icon: SkipForward,
      iconColor: "text-slate-600 dark:text-slate-400",
      iconBg: "bg-slate-100 dark:bg-slate-800",
      accent: "bg-slate-500",
      valueColor: "text-slate-600 dark:text-slate-300",
    },
  ];

  // ==========================================
  // RETURN
  // ==========================================

  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.id}
            className="relative flex min-h-[7rem] items-center gap-4 overflow-hidden rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            {/* ACCENT */}
            <div className={`absolute inset-y-0 left-0 w-1 ${stat.accent}`} />

            {/* ICON */}
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}
            >
              <Icon size={21} strokeWidth={2} className={stat.iconColor} />
            </div>

            {/* STATISTIC INFORMATION */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>

              <p
                className={`mt-1.5 text-2xl font-bold leading-tight tracking-tight ${stat.valueColor}`}
              >
                {formatNumber(stat.value)}
              </p>

              <p className="mt-1.5 truncate text-[11px] text-slate-400 dark:text-slate-500">
                {stat.description}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default NotificationStats;