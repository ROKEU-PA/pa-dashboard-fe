<<<<<<< HEAD
import React, { useState, useContext, useEffect } from "react";
=======
import { useContext, useState, useEffect } from "react";
>>>>>>> origin/chunk-upload
import { ChevronDown } from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { AppContext } from "@/contexts/AppContext";
import { menuItems } from "./constants";

function Sidebar() {
  const { userData } = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();

<<<<<<< HEAD
  const [openDropdown, setOpenDropdown] = useState(null);
  const [openNestedDropdown, setOpenNestedDropdown] = useState(null);
=======
  // Filter menu berdasarkan role pengguna
  const getFilteredMenuItems = () => {
    if (role === "super_admin") {
      return menuItems;
    }
>>>>>>> origin/chunk-upload

  const role = userData?.role;

  // Filter menu berdasarkan role
  const getFilteredMenuItems = () => {
    // Super Admin mendapatkan seluruh menu
    if (role === "super_admin") {
      return menuItems;
    }

    // Menu User
    if (role === "user") {
      const allowedMenus = [
        "E-SPP",
        "E-Arsip",
        "Monitoring",
        "IKPA",
        "SP2D",
        "Realisasi",
        "Kalender",
      ];

      return menuItems.filter((item) =>
        allowedMenus.includes(item.name)
      );
    }

    // Menu PIC, Bendahara, dan Kabiro
    if (
      role === "pic" ||
      role === "bend" ||
      role === "kabiro"
    ) {
      const allowedMenus = [
        "E-SPP",
        "E-Arsip",
        "Monitoring",
        "IKPA",
        "SP2D",
        "Realisasi",
        "Kalender",
        "Proyeksi RPD",
      ];

      return menuItems.filter((item) =>
        allowedMenus.includes(item.name)
      );
    }

    // Menu khusus Admin
    if (role === "admin") {
      const allowedMenus = [
        "IKPA",
        "Realisasi",
        "Proyeksi RPD",
        "Kalender",
        "SP2D",
        "Manajemen",
      ];

      return menuItems
        .filter((item) => allowedMenus.includes(item.name))
        .map((item) => {
          if (item.name === "Manajemen") {
            return {
              ...item,
              children: item.children?.filter((child) =>
                [
                  "Akun Pengguna",
                  "Pagu Tim",
<<<<<<< HEAD
                  "Dashboard Manage",
                  "Notifikasi Bot",
=======
                  "Data IKPA",
>>>>>>> origin/chunk-upload
                ].includes(child.name)
              ),
            };
          }

          return item;
        });
    }

    // Menu Tim
    if (role === "tim") {
      const allowedMenus = [
        "IKPA",
        "Realisasi",
        "Proyeksi RPD",
        "Kalender",
      ];

      return menuItems.filter((item) =>
        allowedMenus.includes(item.name)
      );
    }

    // Menu Guest
    if (role === "guest") {
      const excludedMenus = [
        "Management",
<<<<<<< HEAD
        "Manajemen",
=======
>>>>>>> origin/chunk-upload
        "E-SPP",
        "E-Arsip",
        "Monitoring",
        "IKPA",
        "Realisasi",
        "Kalender",
      ];

      return menuItems
        .filter((item) => !excludedMenus.includes(item.name))
        .map((item) => {
          if (item.name === "Pelaksanaan Anggaran") {
            return {
              ...item,
              children: item.children?.filter((child) =>
<<<<<<< HEAD
                [
                  "Dashboard",
                  "IKPA",
                  "Realisasi",
                  "Kalender",
                ].includes(child.name)
=======
                ["Dashboard", "IKPA", "Realisasi", "Kalender"].includes(
                  child.name
                )
>>>>>>> origin/chunk-upload
              ),
            };
          }

          return item;
        });
    }

<<<<<<< HEAD
    // Role belum terbaca atau tidak dikenali
    return [];
  };

  const filteredMenuItems = getFilteredMenuItems();

  // Membuka dropdown sesuai halaman yang sedang aktif
  useEffect(() => {
    const currentPath = location.pathname;

    let matchedParent = null;
    let matchedNested = null;

    filteredMenuItems.forEach((item) => {
      if (!item.children?.length) return;

      item.children.forEach((child) => {
        // Periksa submenu biasa
        if (
          child.path &&
          (currentPath === child.path ||
            currentPath.startsWith(`${child.path}/`))
        ) {
          matchedParent = item.name;
        }

        // Periksa submenu bertingkat
        if (child.children?.length) {
          const nestedMatch = child.children.some(
            (nestedItem) =>
              nestedItem.path &&
              (currentPath === nestedItem.path ||
                currentPath.startsWith(`${nestedItem.path}/`))
          );

          if (nestedMatch) {
            matchedParent = item.name;
            matchedNested = child.name;
          }
        }
      });
    });

    if (matchedParent) {
      setOpenDropdown(matchedParent);
    }

    if (matchedNested) {
      setOpenNestedDropdown(matchedNested);
    }
  }, [location.pathname, role]);

  // Toggle dropdown menu utama
  const toggleDropdown = (item) => {
    if (!item.children?.length) {
      if (item.path) {
        navigate(item.path);
      }
      return;
    }

    setOpenDropdown((prev) =>
      prev === item.name ? null : item.name
    );
  };

  // Toggle submenu bertingkat
  const toggleNestedDropdown = (name) => {
    setOpenNestedDropdown((prev) =>
      prev === name ? null : name
    );
  };

  // Tampilan link submenu biasa
  const renderSubmenuLink = (subItem) => (
    <NavLink
      to={subItem.path}
      end
      key={subItem.path || subItem.name}
      className={({ isActive }) =>
        `relative flex justify-start items-center gap-3 py-2 pl-[46px] pr-4 h-[40px] text-[14px] rounded-[11px] w-full transition-all duration-200 ${
          isActive
            ? "text-white bg-[#42A5F5]/15 font-semibold"
            : "text-[#a4c5e3] hover:text-white hover:bg-[#42A5F5]/10 hover:translate-x-[3px]"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <div className="absolute left-[19.5px] w-1.5 h-1.5 rounded-full bg-[#53c7ff] shadow-[0_0_8px_rgba(83,199,255,0.6)]" />
          )}

          <div
            className={`transition-colors ${
              isActive ? "text-[#53c7ff]" : "text-[#7095bf]"
            }`}
          >
            {subItem.icon}
          </div>

          <span className="truncate">{subItem.name}</span>
        </>
      )}
    </NavLink>
  );

  // Tampilan link di dalam Notifikasi Bot
  const renderNestedLink = (nestedItem) => (
    <NavLink
      key={nestedItem.path || nestedItem.name}
      to={nestedItem.path}
      end
      className={({ isActive }) =>
        `flex items-center gap-2 px-3 py-2 min-h-[36px] text-[13px] rounded-[9px] transition-all duration-200 ${
          isActive
            ? "text-white bg-[#42A5F5]/20 font-semibold"
            : "text-[#a4c5e3] hover:text-white hover:bg-[#42A5F5]/10"
        }`
      }
    >
      <span className="text-[#7095bf]">
        {nestedItem.icon}
      </span>

      <span className="truncate">{nestedItem.name}</span>
    </NavLink>
  );

  // Tampilan submenu bertingkat, misalnya Notifikasi Bot
  const renderNestedSubmenu = (subItem) => {
    const isNestedOpen = openNestedDropdown === subItem.name;

    const isNestedActive = subItem.children?.some(
      (nestedItem) =>
        nestedItem.path &&
        (location.pathname === nestedItem.path ||
          location.pathname.startsWith(`${nestedItem.path}/`))
    );

    return (
      <div
        key={subItem.name}
        className="flex flex-col w-full"
      >
        <button
          type="button"
          onClick={() => toggleNestedDropdown(subItem.name)}
          className={`relative flex justify-between items-center gap-3 py-2 pl-[46px] pr-4 h-[40px] text-[14px] rounded-[11px] w-full transition-all duration-200 ${
            isNestedOpen || isNestedActive
              ? "text-white bg-[#42A5F5]/15 font-semibold"
              : "text-[#a4c5e3] hover:text-white hover:bg-[#42A5F5]/10 hover:translate-x-[3px]"
          }`}
        >
          <span className="flex items-center gap-3 truncate">
            <span
              className={
                isNestedOpen || isNestedActive
                  ? "text-[#53c7ff]"
                  : "text-[#7095bf]"
              }
            >
              {subItem.icon}
            </span>

            <span className="truncate">{subItem.name}</span>
          </span>

          <ChevronDown
            size={15}
            className={`shrink-0 transition-transform duration-300 ${
              isNestedOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isNestedOpen && (
          <div className="relative flex flex-col ml-[46px] mt-1 mb-2 gap-1 pl-3 border-l border-[#42A5F5]/20">
            {subItem.children?.map((nestedItem) =>
              renderNestedLink(nestedItem)
            )}
          </div>
        )}
      </div>
    );
  };
=======
    if (!role) {
      return [];
    }

    return [];
  };

  const filteredMenuItems = getFilteredMenuItems() ?? [];

  // Mengatur dropdown dan navigasi parent
  const toggleDropdown = (item) => {
    const isOpen = openDropdown === item.name;

    if (!isOpen && item.path) {
      navigate(item.path);
    }

    setOpenDropdown(isOpen ? null : item.name);
  };

  // Membuka dropdown otomatis berdasarkan halaman aktif
  useEffect(() => {
    const currentPath = location.pathname;

    const matchedMenu = filteredMenuItems.find((item) =>
      item.children?.some(
        (child) =>
          child.path && currentPath.startsWith(child.path)
      )
    );

    if (matchedMenu) {
      setOpenDropdown(matchedMenu.name);
    } else {
      setOpenDropdown(null);
    }
  }, [location.pathname, role]);
>>>>>>> origin/chunk-upload

  return (
    <div className="w-[270px] h-screen flex flex-col fixed top-0 left-0 bg-gradient-to-b from-[#082b67] to-[#061d49] text-[#dcecff] z-20 overflow-hidden transition-all duration-250">

<<<<<<< HEAD
      <div className="p-4 flex-1 overflow-y-auto sidebar-scroll relative z-10 custom-scrollbar">

=======
      {/* Scrollable Area */}
      <div className="p-4 flex-1 overflow-y-auto sidebar-scroll relative z-10 custom-scrollbar">

        {/* Logo */}
>>>>>>> origin/chunk-upload
        <img
          src="/rokeu_logo_white.webp"
          alt="logo"
          width="150"
          className="mt-5 mb-10 ml-7"
        />

        <nav className="flex flex-col w-full gap-1.5">
          {filteredMenuItems.map((item, index) => {
<<<<<<< HEAD
            // Menu yang memiliki submenu
            if (item.children?.length) {
              const isParentActive =
                openDropdown === item.name ||
                item.children.some((child) => {
                  const directMatch =
                    child.path &&
                    (location.pathname === child.path ||
                      location.pathname.startsWith(`${child.path}/`));

                  const nestedMatch = child.children?.some(
                    (nestedItem) =>
                      nestedItem.path &&
                      (location.pathname === nestedItem.path ||
                        location.pathname.startsWith(`${nestedItem.path}/`))
                  );

                  return directMatch || nestedMatch;
                });

              return (
                <div
                  key={item.path || item.name || index}
                  className="flex flex-col w-full"
                >
                  <button
                    type="button"
=======
            if (item.children) {
              const isParentActive =
                openDropdown === item.name ||
                item.children.some(
                  (child) =>
                    child.path &&
                    location.pathname.startsWith(child.path)
                );

              return (
                <div
                  key={index}
                  className="flex flex-col w-full"
                >
                  {/* Parent Dropdown */}
                  <div
>>>>>>> origin/chunk-upload
                    onClick={() => toggleDropdown(item)}
                    className={`relative flex justify-between items-center gap-3 px-3.5 py-2.5 h-[43px] rounded-[11px] text-md font-medium mx-auto w-full cursor-pointer transition-all duration-200 group ${
                      isParentActive
                        ? "bg-gradient-to-r from-[#1565C0]/80 to-[#42A5F5]/25 text-white"
                        : "text-[#cfe2f7] bg-transparent hover:bg-[#42A5F5]/15 hover:translate-x-[3px]"
                    }`}
                  >
<<<<<<< HEAD
=======
                    {/* Active Indicator */}
>>>>>>> origin/chunk-upload
                    {isParentActive && (
                      <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full bg-[#53c7ff]" />
                    )}

                    <div className="flex items-center gap-3">
                      {item.icon}
<<<<<<< HEAD

=======
>>>>>>> origin/chunk-upload
                      <span className="truncate">
                        {item.name}
                      </span>
                    </div>

                    <div
<<<<<<< HEAD
                      className={`transition-transform duration-300 ${
                        openDropdown === item.name ? "rotate-180" : ""
=======
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDropdown(item);
                      }}
                      className={`transition-transform duration-300 ${
                        openDropdown === item.name
                          ? "rotate-180"
                          : ""
>>>>>>> origin/chunk-upload
                      }`}
                    >
                      <ChevronDown
                        size={16}
                        className={
                          isParentActive
                            ? "text-white"
                            : "text-[#7095bf]"
                        }
                      />
                    </div>
                  </button>

                  {openDropdown === item.name && (
                    <div className="relative w-full flex flex-col mt-1 mb-2 gap-1 animate-[fadeIn_0.3s_ease]">
<<<<<<< HEAD
                      <div className="absolute left-[22px] top-1 bottom-1 w-[1.5px] bg-[#42A5F5]/20 rounded-full" />

                      {item.children.map((subItem) => {
                        // Jika submenu memiliki submenu lagi
                        if (subItem.children?.length) {
                          return renderNestedSubmenu(subItem);
                        }

                        // Jika hanya submenu biasa
                        return renderSubmenuLink(subItem);
                      })}
=======

                      {/* Tree Line */}
                      <div className="absolute left-[22px] top-1 bottom-1 w-[1.5px] bg-[#42A5F5]/20 rounded-full"></div>

                      {item.children.map((subItem) => (
                        <NavLink
                          to={subItem.path}
                          end
                          key={subItem.path}
                          className={({ isActive }) =>
                            `relative flex justify-start items-center gap-3 py-2 pl-[46px] pr-4 h-[40px] text-[14px] rounded-[11px] w-full transition-all duration-200 ${
                              isActive
                                ? "text-white bg-[#42A5F5]/15 font-semibold"
                                : "text-[#a4c5e3] hover:text-white hover:bg-[#42A5F5]/10 hover:translate-x-[3px]"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {/* Dot Indicator */}
                              {isActive && (
                                <div className="absolute left-[19.5px] w-1.5 h-1.5 rounded-full bg-[#53c7ff] shadow-[0_0_8px_rgba(83,199,255,0.6)]"></div>
                              )}

                              <div
                                className={`${
                                  isActive
                                    ? "text-[#53c7ff]"
                                    : "text-[#7095bf]"
                                } transition-colors`}
                              >
                                {subItem.icon}
                              </div>

                              <span className="truncate">
                                {subItem.name}
                              </span>
                            </>
                          )}
                        </NavLink>
                      ))}
>>>>>>> origin/chunk-upload
                    </div>
                  )}
                </div>
              );
            }

<<<<<<< HEAD
            // Menu tanpa submenu
=======
            // Menu Tanpa Anak (Single Link)
>>>>>>> origin/chunk-upload
            return (
              <NavLink
                to={item.path}
                end
<<<<<<< HEAD
                key={item.path || item.name || index}
=======
                key={item.path}
>>>>>>> origin/chunk-upload
                className={({ isActive }) =>
                  `relative flex justify-start items-center gap-3 px-3.5 py-2.5 h-[43px] rounded-[11px] text-md font-medium mx-auto w-full transition-all duration-200 group ${
                    isActive
                      ? "bg-gradient-to-r from-[#1565C0]/80 to-[#42A5F5]/25 text-white"
                      : "text-[#cfe2f7] bg-transparent hover:bg-[#42A5F5]/15 hover:translate-x-[3px]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
<<<<<<< HEAD
                    {isActive && (
                      <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full bg-[#53c7ff]" />
=======
                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full bg-[#53c7ff]"></div>
>>>>>>> origin/chunk-upload
                    )}

                    {item.icon}

<<<<<<< HEAD
                    <span className="truncate">{item.name}</span>
=======
                    <span className="truncate">
                      {item.name}
                    </span>
>>>>>>> origin/chunk-upload
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 mb-2 text-center relative z-10">
        <span className="text-[#8baad1] text-[11px] font-medium tracking-wide">
          © Rokeu BMN 2026, Version 2.0
        </span>
      </div>

<<<<<<< HEAD
=======
      {/* Gambar Dekorasi */}
>>>>>>> origin/chunk-upload
      <img
        src="/logo-kemnaker-decoration.webp"
        alt="logo-decoration"
        className="absolute z-0 right-[-3rem] bottom-[-4.5rem] rotate-[168.75deg] opacity-10 pointer-events-none select-none"
        loading="eager"
        width={200}
      />
    </div>
  );
}

export default Sidebar;