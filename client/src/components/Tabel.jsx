import { useState } from "react";
import { LuChevronDown, LuChevronUp } from "react-icons/lu";

export function Td({ children, className = "" }) {
  return (
    <td className={`py-4 px-5 whitespace-nowrap ${className}`}>{children}</td>
  );
}

function MobileAccordionCard({ card, isOpen, onToggle }) {
  const { topLeft, topRight, bottomLeft, details = [] } = card;

  return (
    <div className="bg-white rounded-2xl border border-border-main shadow-2xs overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 flex-1">
          <div>
            <span className="text-[11px] text-slate-400 block">
              {topLeft.label}
            </span>
            <div className="text-sm font-bold text-slate-900">
              {topLeft.value}
            </div>
          </div>

          {topRight && (
            <div>
              <span className="text-[11px] text-slate-400 block">
                {topRight.label}
              </span>
              <div className="mt-0.5">{topRight.value}</div>
            </div>
          )}

          {bottomLeft && (
            <div className="col-span-2">
              <span className="text-[11px] text-slate-400 block">
                {bottomLeft.label}
              </span>
              <div
                className={`text-sm font-bold ${
                  bottomLeft.valueClass || "text-slate-900"
                }`}
              >
                {bottomLeft.value}
              </div>
            </div>
          )}
        </div>

        {isOpen ? (
          <LuChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
        ) : (
          <LuChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        )}
      </button>

      {isOpen && details.length > 0 && (
        <div className="px-4 pb-4 pt-3 border-t border-slate-100 space-y-3">
          {details.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-2 items-center gap-4"
            >
              <span className="text-xs text-slate-500">{row.label}</span>
              <div className="text-xs font-semibold text-slate-800">
                {row.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Tabel({
  headers = [],
  data = [],
  renderRow,
  mobileCard,
  getRowKey = (item, idx) => item.id ?? idx,
  emptyMessage = "Tidak ada data.",
  align = "left",
  rightAlignLast = true,
  itemsPerPage = 10,
}) {
  const [openRows, setOpenRows] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  const toggleRow = (key) => {
    setOpenRows((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const showPagination = data.length > itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedData = data.slice(startIndex, startIndex + itemsPerPage);

  const tableAlign =
    align === "center"
      ? "border-collapse [&_td]:text-center"
      : "text-left border-collapse";

  return (
    <div>
      {/* Tampilan Mobile & Tablet (< 1024px) */}
      {mobileCard && (
        <div className="space-y-3 lg:hidden">
          {paginatedData.length === 0 ? (
            <div className="bg-white rounded-2xl border border-border-main p-6 text-center text-xs text-slate-400">
              {emptyMessage}
            </div>
          ) : (
            paginatedData.map((item, idx) => {
              const key = getRowKey(item, startIndex + idx);
              return (
                <MobileAccordionCard
                  key={key}
                  card={mobileCard(item)}
                  isOpen={!!openRows[key]}
                  onToggle={() => toggleRow(key)}
                />
              );
            })
          )}
        </div>
      )}

      {/* Tampilan Desktop (>= 1024px) */}
      <div
        className={`${mobileCard ? "hidden lg:block" : "block"} ${
          showPagination ? "rounded-t-2xl" : "rounded-2xl"
        } bg-white border border-border-main shadow-2xs overflow-hidden`}
      >
        <div className="overflow-x-auto">
          <table className={`w-full ${tableAlign}`}>
            <thead>
              <tr className="border-b border-border-main bg-surface-card text-slate-500 text-xs font-semibold uppercase tracking-wider">
                {headers.map((header, idx) => {
                  const isLast = idx === headers.length - 1;
                  const alignClass =
                    isLast && rightAlignLast
                      ? "text-right"
                      : align === "center"
                        ? "text-center"
                        : "";

                  return (
                    <th key={header} className={`py-3.5 px-5 ${alignClass}`}>
                      {header}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={headers.length}
                    className="py-8 text-center text-xs text-slate-400"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, idx) =>
                  renderRow(item, startIndex + idx),
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination (muncul otomatis jika data > 10) */}
      {showPagination && (
        <div className="mt-3 lg:mt-0 px-5 py-3 bg-surface-card/60 border border-border-main lg:border-t-0 rounded-2xl lg:rounded-t-none flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="text-xs text-slate-500">
            Menampilkan <strong>{startIndex + 1}</strong> -{" "}
            <strong>{Math.min(startIndex + itemsPerPage, data.length)}</strong>{" "}
            dari <strong>{data.length}</strong> data
          </span>

          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={safePage === 1}
              className="px-3 py-1.5 rounded-lg border border-border-main bg-white text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-card transition-all font-medium cursor-pointer"
            >
              Prev
            </button>
            <span className="text-xs font-semibold text-brand-primary px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={safePage === totalPages}
              className="px-3 py-1.5 rounded-lg border border-border-main bg-white text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-card transition-all font-medium cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
