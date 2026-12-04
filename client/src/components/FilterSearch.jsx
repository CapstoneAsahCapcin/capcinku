import { LuSearch } from "react-icons/lu";

export default function FilterSearch({
  filters = [],
  search,
  onSearchChange,
  searchPlaceholder = "Cari data...",
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      {/* Daftar Dropdown Filter */}
      {filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          {filters.map((filter, idx) => (
            <select
              key={filter.key ?? idx}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-border-main bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-primary cursor-pointer"
            >
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      )}

      {/* Search (opsional, muncul jika onSearchChange diisi) */}
      {onSearchChange && (
        <div className="relative w-full sm:w-72">
          <LuSearch className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full text-xs bg-white border border-border-main rounded-xl py-2.5 pl-9 pr-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
          />
        </div>
      )}
    </div>
  );
}
