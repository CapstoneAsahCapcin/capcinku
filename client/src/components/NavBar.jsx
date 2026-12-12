import {
  LuCupSoda,
  LuUser,
  LuShieldCheck,
  LuLogOut,
  LuShoppingBag,
  LuPackage,
} from "react-icons/lu";
import { NavLink } from "react-router-dom";
import { currentDate } from "../utils/utils";

const TABS_BY_ROLE = {
  admin: [
    { to: "/admin/stok", label: "Manajemen Stok & Produk", icon: LuPackage },
  ],
  karyawan: [
    { to: "/karyawan/kasir", label: "Kasir", icon: LuShoppingBag },
  ],
};

export default function NavBar({
  role = "karyawan",
  userName,
  onLogout,
}) {
  const isAdmin = role === "admin";
  const displayName = userName || (isAdmin ? "Admin" : "Karyawan");
  const tabs = TABS_BY_ROLE[role] || [];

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
                    {currentDate("id-ID")}
                  </p>
                </div>
              </div>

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

        {/* Sub-Navigation Tabs (Desktop >= 1024px) */}
        <nav className="hidden lg:block bg-white border-b border-border-main px-8">
          <div className="max-w-7xl mx-auto flex gap-8">
            {tabs.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 py-3.5 px-1 text-sm whitespace-nowrap border-b-[3px] transition-all cursor-pointer ${
                    isActive
                      ? "font-bold text-brand-primary border-brand-primary"
                      : "font-semibold text-slate-600 hover:text-slate-900 border-transparent"
                  }`
                }
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </div>

      {/* Bottom Navigation Bar PWA (HP & Tablet < 1024px) */}
      <nav
        aria-label="Navigasi Bawah"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border-main pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
      >
        <div className="w-full flex items-center justify-around h-16 px-4 sm:px-12">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={label}
              aria-label={label}
              className="flex-1 flex items-center justify-center h-full cursor-pointer group"
            >
              {({ isActive }) => (
                <span
                  className={`relative flex items-center justify-center w-14 h-11 rounded-2xl transition-all ${
                    isActive
                      ? "bg-brand-mint text-brand-primary shadow-2xs"
                      : "text-slate-500 group-hover:text-slate-900 group-hover:bg-surface-card-hover"
                  }`}
                >
                  {Icon && <Icon className="w-6 h-6" />}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
