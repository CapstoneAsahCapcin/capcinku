// src/components/admin/LogMutasiModal.jsx
import { LuX } from "react-icons/lu";

export default function LogMutasiModal({ isOpen, logs, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6 relative border border-border-main"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-border-main">
          <h3 className="text-base font-bold text-slate-900">
            Riwayat Log Mutasi Stok
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-surface-muted transition cursor-pointer"
          >
            <LuX className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto my-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="py-3 flex items-center justify-between gap-4 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">{log.product}</p>
                <p className="text-slate-500 mt-0.5">
                  {log.type} • {log.note}
                </p>
                <span className="text-[11px] text-slate-400">{log.time}</span>
              </div>
              <span
                className={`font-bold px-2.5 py-1 rounded-md shrink-0 ${
                  log.qty.startsWith("+")
                    ? "bg-badge-tunai-bg text-badge-tunai-text"
                    : "bg-badge-warning-bg text-badge-warning-text"
                }`}
              >
                {log.qty} Porsi
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-3 border-t border-border-main">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-surface-muted hover:bg-slate-200 rounded-lg transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
