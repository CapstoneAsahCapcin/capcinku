// src/components/admin/MutasiModal.jsx
import { useState, useEffect } from "react";
import { LuX, LuChevronDown } from "react-icons/lu";

export default function MutasiModal({
  isOpen,
  products,
  initialProductId = "PRD-01",
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    productId: initialProductId,
    type: "restock",
    qty: 30,
    exp: "2026-11-23",
    note: "",
  });

  useEffect(() => {
    if (!isOpen) return;
    const target =
      products.find((p) => p.id === initialProductId) || products[0];
    setForm({
      productId: target.id,
      type: "restock",
      qty: 30,
      exp: target.exp,
      note: "",
    });
  }, [isOpen, initialProductId, products]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((Number(form.qty) || 0) <= 0) return;
    onSave(form);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[500px] p-6 sm:p-7 relative border border-border-main"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-base font-bold text-slate-900">
            Input Mutasi Stok Produk
          </h3>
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
          <div>
            <label
              htmlFor="produk-select"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Pilih Produk
            </label>
            <div className="relative">
              <select
                id="produk-select"
                value={form.productId}
                onChange={(e) =>
                  setForm({ ...form, productId: e.target.value })
                }
                className="w-full text-xs font-medium text-slate-800 bg-white border border-border-main rounded-lg py-2.5 pl-3 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary cursor-pointer"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} - {p.name} (Stok: {p.stock})
                  </option>
                ))}
              </select>
              <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label
              htmlFor="jenis-mutasi-select"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Jenis Mutasi
            </label>
            <div className="relative">
              <select
                id="jenis-mutasi-select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full text-xs font-medium text-slate-800 bg-white border border-border-main rounded-lg py-2.5 pl-3 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary cursor-pointer"
              >
                <option value="restock">Restock (+ Tambah Stok Baru)</option>
                <option value="expired">Kedaluwarsa (- Buang / Rusak)</option>
                <option value="adjustment">
                  Penyesuaian Manual (- Koreksi Opname)
                </option>
              </select>
              <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="jumlah-porsi"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Jumlah Porsi
              </label>
              <input
                id="jumlah-porsi"
                type="number"
                min="1"
                required
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: e.target.value })}
                className="w-full text-xs font-bold text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>
            <div>
              <label
                htmlFor="tgl-kedaluwarsa"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tgl Kedaluwarsa
              </label>
              <input
                id="tgl-kedaluwarsa"
                type="date"
                value={form.exp}
                onChange={(e) => setForm({ ...form, exp: e.target.value })}
                className="w-full text-xs font-medium text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="catatan-mutasi"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Catatan Mutasi
            </label>
            <input
              id="catatan-mutasi"
              type="text"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Contoh: Kiriman cincau segar pagi dari supplier"
              className="w-full text-xs text-slate-700 placeholder-slate-400 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-semibold text-slate-700 bg-white border border-border-main rounded-lg hover:bg-surface-card transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-brand-primary hover:bg-brand-primary-hover rounded-lg transition shadow-2xs cursor-pointer"
            >
              Simpan Mutasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
