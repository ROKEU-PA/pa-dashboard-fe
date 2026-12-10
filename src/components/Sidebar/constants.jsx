import {
  Layers,
  UserRoundCog,
  AlignEndHorizontal,
  TrendingUpDown,
  FolderCheck,
  HandCoins,
  FileChartColumn,
  Package,
  BookUser,
  Settings,
  GaugeCircle,
  LayoutDashboard,
  MessageSquare,
  Network,
  Archive,
  CircleDollarSign,
  Calendar,
  FileText,
  Box,
  Activity,
  DollarSign,
  Flame,
  BadgeCent,
  ArrowLeftRight,
  MonitorDot,
  Award,
  CirclePercent,
  ChartCandlestick,
  Bell,
  ClipboardList,
} from "lucide-react";

export const menuItems = [
  {
    name: "Dashboard Utama",
    path: "/dashboard-utama",
    icon: <LayoutDashboard strokeWidth={3} />,
  },

  {
    name: "PTUK",
    path: "/ptuk/dashboard",
    adminOnly: true,
    children: [
      {
        name: "LHP Kementrian",
        path: "/ptuk/lhp-kementrian",
        icon: <DollarSign strokeWidth={3} />,
      },
      {
        name: "Kerugian Negara",
        path: "/ptuk/kerugian-negara",
        icon: <Flame strokeWidth={3} />,
      },
      {
        name: "PNBP",
        path: "/ptuk/pnbp",
        icon: <BadgeCent strokeWidth={3} />,
      },
      {
        name: "Pengelola Keuangan",
        path: "/ptuk/pengelola-keuangan",
        icon: <ArrowLeftRight strokeWidth={3} />,
      },
    ],
    icon: <Layers strokeWidth={3} />,
  },

  {
    name: "Pelaksanaan Anggaran",
    path: "/pelaksanaan-anggaran",
    children: [
      {
        name: "IKPA",
        path: "/ikpa",
        icon: <AlignEndHorizontal strokeWidth={3} />,
      },
      {
        name: "Realisasi",
        path: "/realisasi",
        icon: <CircleDollarSign strokeWidth={3} />,
      },
      {
        name: "Kompilasi",
        path: "/compilation",
        icon: <TrendingUpDown strokeWidth={3} />,
        adminOnly: true,
      },
      {
        name: "Kalender",
        path: "/kalender",
        icon: <Calendar strokeWidth={3} />,
      },
    ],
    icon: <HandCoins strokeWidth={3} />,
  },

  {
    name: "Monitoring",
    path: "/monitoring",
    icon: <MonitorDot strokeWidth={1.5} />,
  },

  {
    name: "E-SPP",
    path: "/satuan-kerja",
    icon: <FolderCheck strokeWidth={1.5} />,
  },

  {
    name: "E-Arsip",
    path: "/e-arsip",
    icon: <Archive strokeWidth={1.5} />,
  },

  {
    name: "Proyeksi RPD",
    path: "/proyeksi-rpd",
    icon: <ChartCandlestick strokeWidth={1.5} />,
  },

  {
    name: "IKPA",
    path: "/report/ikpa",
    icon: <Award strokeWidth={1.5} />,
  },

  {
    name: "Realisasi",
    path: "/report/realisasi",
    icon: <CirclePercent strokeWidth={1.5} />,
  },

  {
    name: "Kalender",
    path: "/kalender",
    icon: <Calendar strokeWidth={1.5} />,
  },
<<<<<<< HEAD

=======
>>>>>>> origin/chunk-upload
  {
    name: "Barang Milik Negara",
    adminOnly: true,
    path: "/barang-milik-negara",
    children: [
      {
        name: "Status PSP",
        path: "/barang-milik-negara/status-psp",
        icon: <FileText size={18} />,
      },
      {
        name: "Kondisi Aset",
        path: "/barang-milik-negara/kondisi-aset",
        icon: <Activity size={18} />,
      },
      {
        name: "Jumlah Jenis BMN",
        path: "/barang-milik-negara/jumlah-jenis",
        icon: <Box size={18} />,
      },
    ],
    icon: <Package strokeWidth={3} />,
  },

  {
    name: "Akuntansi Pelaporan",
    adminOnly: true,
    path: "/akuntansi-pelaporan",
    children: [],
    icon: <FileChartColumn strokeWidth={3} />,
  },

  {
    name: "Tata Usaha",
    adminOnly: true,
    path: "/tata-usaha",
    children: [],
    icon: <BookUser strokeWidth={3} />,
  },

  {
    name: "Struktur Organisasi",
    path: "/dashboard/struktur-organisasi",
    icon: <Network strokeWidth={3} />,
  },

  {
    name: "Helpdesk",
    path: "/dashboard/helpdesk",
    icon: <MessageSquare strokeWidth={3} />,
  },
<<<<<<< HEAD

  // ==========================================
  // MANAJEMEN - KHUSUS ADMIN
  // ==========================================
=======
>>>>>>> origin/chunk-upload
  {
    name: "Manajemen",
    icon: <Settings strokeWidth={1.5} />,
    adminOnly: true,
    children: [
      {
        name: "Akun Pengguna",
        path: "/management/account",
        icon: <UserRoundCog strokeWidth={1.5} />,
      },
      {
        name: "Pagu Tim",
        path: "/management/teams/pagu",
        icon: <DollarSign strokeWidth={1.5} />,
      },
      {
        name: "Data IKPA",
        path: "/management/ikpa",
        icon: <Award strokeWidth={1.5} />,
      },
      {
        name: "Dashboard Manage",
        path: "/dashboard-management",
        icon: <GaugeCircle strokeWidth={3} />,
      },
      {
        name: "Notifikasi Bot",
        icon: <Bell strokeWidth={1.5} />,
        children: [
          {
            name: "Pemantauan Notifikasi",
            path: "/notifikasi-bot/pemantauan",
            icon: <MonitorDot strokeWidth={1.5} />,
          },
          {
            name: "Pengaturan Notifikasi",
            path: "/notifikasi-bot/pengaturan",
            icon: <ClipboardList strokeWidth={1.5} />,
          },
        ],
      },
    ],
  },
<<<<<<< HEAD
];
=======
];
>>>>>>> origin/chunk-upload
