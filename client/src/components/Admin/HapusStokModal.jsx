import { useState, useEffect, useRef } from "react";
import { LuX, LuInfo } from "react-icons/lu";

const formatGram = (val) =>
  `${new Intl.NumberFormat("id-ID").format(Number(val) || 0)} gr`;

export default function HapusStokModal({
  isOpen,
  stockItem = null,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    discardQty: 0,
    reason: "",
  });
  const [error, setError] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) dialog.showModal();
    if (!isOpen && dialog?.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !stockItem) return;
    setForm({
      discardQty: stockItem.remainingQty,
      reason:
        stockItem.condition === "expired" ? "Stok kedaluwarsa dibuang" : "",
    });
    setError("");
  }, [isOpen, stockItem]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!stockItem) return;

    const buangNum = Number(form.discardQty);
    if (!buangNum || buangNum <= 0) {
      setError("Jumlah cincau yang dibuang harus lebih dari 0 gr.");
      return;
    }
    if (buangNum > stockItem.remainingQty) {
      setError(
        `Jumlah dibuang melebihi sisa stok (${formatGram(stockItem.remainingQty)}).`,
      );
      return;
    }
    if (!form.reason.trim()) {
      setError("Alasan pembuangan wajib diisi.");
      return;
    }

    setError(
      onSave({
        stockId: stockItem.id,
        discardQty: buangNum,
        reason: form.reason.trim(),
      }) || "",
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="hapus-stok-title"
      className="fixed inset-0 m-0 h-full w-full max-h-none max-w-none border-0 bg-transparent p-4 text-slate-800 backdrop:bg-slate-900/50 backdrop:backdrop-blur-[2px]"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex min-h-full items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-120 max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:p-7 relative border border-border-main">
          <div className="flex items-start justify-between gap-3 pb-4">
            <div>
              <h3
                id="hapus-stok-title"
                className="text-base font-bold text-slate-900"
              >
                Buang Stok Cincau
              </h3>
              {stockItem && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Masuk: <strong>{stockItem.relativeDay}</strong> • Sisa saat
                  ini: <strong>{formatGram(stockItem.remainingQty)}</strong>
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Tutup Dialog"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-surface-muted transition cursor-pointer"
            >
              <LuX className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            {error && (
              <p
                role="alert"
                className="p-3 rounded-xl bg-badge-warning-bg border border-badge-warning-border text-xs font-semibold text-badge-warning-text"
              >
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="buang-qty-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Jumlah Dibuang (Maks. {formatGram(stockItem?.remainingQty)})
              </label>
              <input
                id="buang-qty-input"
                type="number"
                min="50"
                step="50"
                max={stockItem?.remainingQty ?? 50}
                autoFocus
                required
                value={form.discardQty}
                onChange={(e) =>
                  setForm({ ...form, discardQty: e.target.value })
                }
                className="w-full text-xs font-bold text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>

            <div>
              <label
                htmlFor="alasan-buang-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Alasan Dibuang
              </label>
              <input
                id="alasan-buang-input"
                type="text"
                required
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Contoh: Cincau basi / wadah tumpah"
                className="w-full text-xs text-slate-700 placeholder-slate-400 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-muted border border-border-main text-xs text-slate-600">
              <LuInfo className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                Stok yang dibuang tetap tersimpan sebagai arsip di filter{" "}
                <strong>Dibuang</strong> dan dapat dipulihkan jika terjadi
                kesalahan.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-xs font-semibold text-slate-700 bg-white border border-border-main rounded-lg hover:bg-surface-card-hover transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-danger-primary hover:bg-danger-primary-hover rounded-lg transition shadow-2xs cursor-pointer"
              >
                Buang Stok
              </button>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
