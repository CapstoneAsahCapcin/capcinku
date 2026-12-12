import { useState, useEffect, useRef } from "react";
import { LuX } from "react-icons/lu";

const formatGram = (val) =>
  `${new Intl.NumberFormat("id-ID").format(Number(val) || 0)} gr`;

export default function EditStokModal({
  isOpen,
  stockItem = null,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    remainingQty: 0,
    expDate: "",
    note: "",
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
      remainingQty: stockItem.remainingQty,
      expDate: stockItem.expDate,
      note: stockItem.note || "",
    });
    setError("");
  }, [isOpen, stockItem]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!stockItem) return;

    const qtyNum = Number(form.remainingQty);
    if (Number.isNaN(qtyNum) || qtyNum < 0) {
      setError("Sisa cincau tidak boleh kurang dari 0 gr.");
      return;
    }
    if (!form.expDate) {
      setError("Tanggal kedaluwarsa wajib diisi.");
      return;
    }

    setError(
      onSave({
        stockId: stockItem.id,
        remainingQty: qtyNum,
        expDate: form.expDate,
        note: form.note.trim(),
      }) || "",
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-stok-title"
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
                id="edit-stok-title"
                className="text-base font-bold text-slate-900"
              >
                Edit Stok Cincau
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="edit-qty-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Sisa Cincau (gr)
                </label>
                <input
                  id="edit-qty-input"
                  type="number"
                  min="0"
                  step="50"
                  autoFocus
                  required
                  value={form.remainingQty}
                  onChange={(e) =>
                    setForm({ ...form, remainingQty: e.target.value })
                  }
                  className="w-full text-xs font-bold text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-exp-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Tgl Kedaluwarsa
                </label>
                <input
                  id="edit-exp-input"
                  type="date"
                  required
                  value={form.expDate}
                  onChange={(e) =>
                    setForm({ ...form, expDate: e.target.value })
                  }
                  className="w-full text-xs font-medium text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-note-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Catatan (Opsional)
              </label>
              <input
                id="edit-note-input"
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Contoh: Kiriman cincau segar pagi"
                className="w-full text-xs text-slate-700 placeholder-slate-400 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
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
                className="px-5 py-2 text-xs font-bold text-white bg-brand-primary hover:bg-brand-primary-hover rounded-lg transition shadow-2xs cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
