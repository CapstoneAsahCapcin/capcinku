// src/components/NavBar.jsx
import {
  LuCupSoda,
  LuUser,
  LuUsers,
  LuShieldCheck,
  LuLogOut,
  LuShoppingBag,
  LuClipboardList,
  LuMessageSquare,
  LuChartColumn,
  LuZap,
  LuPackage,
} from "react-icons/lu";
import { NavLink } from "react-router-dom";

import { currentDate } from "../utils/utils";

const ADMIN_TABS = [
  {
    id: "ringkasan",
    to: "/admin/ringkasan",
    label: "Ringkasan & Keuangan",
    icon: LuChartColumn,
  },
  {
    id: "peramalan",
    to: "/admin/peramalan",
    label: "Peramalan AI & Gemini",
    icon: LuZap,
  },
  {
    id: "stok",
    to: "/admin/stok",
    label: "Manajemen Stok & Produk",
    icon: LuPackage,
  },
  { id: "kelola", to: "/admin/kelola", label: "Kelola Akun", icon: LuUsers },
];

const KARYAWAN_BASE_TABS = [
  { id: "kasir", to: "/karyawan/kasir", label: "Kasir", icon: LuShoppingBag },
  {
    id: "riwayat",
    to: "/karyawan/riwayat",
    label: "Riwayat Transaksi",
    icon: LuClipboardList,
  },
];

const KARYAWAN_MAHIR_TAB = {
  id: "feedback",
  to: "/karyawan/feedback",
  label: "Feedback Ramalan",
  icon: LuMessageSquare,
};

export default function NavBar({
  role = "karyawan", // 'admin' | 'karyawan'
  userName,
  outlet = "Outlet UNAIR",
  isModeMahir = true,
  onToggleModeMahir,
  activeTab,
  onLogout,
}) {
  const isAdmin = role === "admin";
  const displayName = userName || (isAdmin ? "Budi Hartono" : "Siti Aminah");

  const tabs = isAdmin
    ? ADMIN_TABS
    : isModeMahir
      ? [...KARYAWAN_BASE_TABS, KARYAWAN_MAHIR_TAB]
      : KARYAWAN_BASE_TABS;

  return (
    <>
      {/* Top Header & Desktop Tabs */}
      <div className="w-full font-sans sticky top-0 z-30">
        <header className="bg-brand-header px-4 sm:px-8 py-3 sm:py-3.5 shadow-sm">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
            {/* Logo, Judul & Logout Mobile */}
            <div className="flex items-center justify-between gap-3 min-w-0">
              <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-brand-primary border-2 border-white/30 flex items-center justify-center text-white shadow-inner shrink-0">
                  <LuCupSoda className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-xl font-bold text-slate-950 leading-tight truncate">
                    {isAdmin ? "Capcinku Admin" : "Capcinku Kasir"}
                  </h1>
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-900/85 mt-0.5 truncate">
                    {outlet} • {currentDate('id-ID')}
                  </p>
                </div>
              </div>

              {/* Tombol Keluar (HP < 640px) */}
              <button
                type="button"
                onClick={onLogout}
                title="Keluar"
                aria-label="Keluar"
                className="sm:hidden w-8 h-8 rounded-full bg-white/55 hover:bg-white/80 border border-black/10 flex items-center justify-center text-slate-900 transition shrink-0 cursor-pointer"
              >
                <LuLogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Badge User, Mode Mahir & Logout Tablet/Desktop */}
            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
              <div className="bg-white/55 backdrop-blur-sm border border-black/10 px-3 sm:px-3.5 py-1.5 rounded-full flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-slate-900 min-w-0">
                {isAdmin ? (
                  <LuShieldCheck className="w-4 h-4 text-brand-primary shrink-0" />
                ) : (
                  <LuUser className="w-4 h-4 text-slate-900 shrink-0" />
                )}
                <span className="truncate">
                  {isAdmin ? "Admin" : "Karyawan"}: {displayName}
                </span>
              </div>

              {!isAdmin && (
                <div
                  className={`px-3 sm:px-3.5 py-1.5 rounded-full flex items-center gap-2 sm:gap-2.5 text-[11px] sm:text-xs font-semibold shadow-sm transition-colors shrink-0 ${
                    isModeMahir
                      ? "bg-brand-primary text-white"
                      : "bg-white/85 text-slate-900 border border-white/60"
                  }`}
                >
                  <span className="hidden md:inline">
                    {isModeMahir ? "Mode Mahir" : "Mode Biasa"}
                  </span>
                  <span className="md:hidden">
                    {isModeMahir ? "Mode Mahir" : "Mode Biasa"}
                  </span>
                  <button
                    type="button"
                    aria-label="Toggle Mode Mahir"
                    onClick={onToggleModeMahir}
                    className={`w-8 sm:w-9 h-4.5 sm:h-5 rounded-full p-0.5 flex items-center transition-colors cursor-pointer ${
                      isModeMahir
                        ? "bg-brand-accent justify-end"
                        : "bg-slate-300 justify-start"
                    }`}
                  >
                    <span className="w-3.5 sm:w-4 h-3.5 sm:h-4 rounded-full bg-white shadow-sm block" />
                  </button>
                </div>
              )}

              {/* Tombol Keluar (Tablet & Desktop >= 640px) */}
              <button
                type="button"
                onClick={onLogout}
                title="Keluar"
                aria-label="Keluar"
                className="hidden sm:flex w-9 h-9 rounded-full bg-white/55 hover:bg-white/80 border border-black/10 items-center justify-center text-slate-900 transition shrink-0 cursor-pointer"
              >
                <LuLogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Sub-Navigation Tabs (Hanya Desktop >= 1024px) */}
        <nav className="hidden lg:block bg-white border-b border-border-main px-8">
          <div className="max-w-7xl mx-auto flex gap-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <NavLink
                  key={tab.id}
                  to={tab.to}
                  className={`flex items-center gap-2 py-3.5 px-1 text-sm whitespace-nowrap border-b-[3px] transition-all cursor-pointer ${
                    isActive
                      ? "font-bold text-brand-primary border-brand-primary"
                      : "font-semibold text-slate-600 hover:text-slate-900 border-transparent"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4 shrink-0" />}
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${tab.badge.className}`}
                    >
                      {tab.badge.text}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Bottom Navigation Bar PWA (Hanya HP & Tablet < 1024px, Ikon Saja) */}
      <nav
        aria-label="Navigasi Bawah"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border-main pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
      >
        <div className="w-full flex items-center justify-around h-16 px-4 sm:px-12">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <NavLink
                key={tab.id}
                to={tab.to}
                title={tab.label}
                aria-label={tab.label}
                className="flex-1 flex items-center justify-center h-full cursor-pointer group"
              >
                <span
                  className={`relative flex items-center justify-center w-14 h-11 rounded-2xl transition-all ${
                    isActive
                      ? "bg-brand-mint text-brand-primary shadow-2xs"
                      : "text-slate-500 group-hover:text-slate-900 group-hover:bg-slate-100/70"
                  }`}
                >
                  {Icon && <Icon className="w-6 h-6" />}
                  {tab.badge && (
                    <span className="absolute top-2 right-3 w-2 h-2 rounded-full bg-brand-cta ring-2 ring-white" />
                  )}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}
