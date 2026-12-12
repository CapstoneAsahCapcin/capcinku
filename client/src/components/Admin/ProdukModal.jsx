import { useState, useEffect, useRef } from "react";
import { LuX, LuChevronDown, LuLightbulb } from "react-icons/lu";

const DEFAULT_TAKARAN_BY_SIZE = {
  Kecil: 100,
  Sedang: 150,
  Besar: 200,
};

export default function ProdukModal({
  isOpen,
  initialProduct = null,
  onClose,
  onSave,
}) {
  const isEdit = Boolean(initialProduct);
  const [form, setForm] = useState({
    name: "",
    size: "Sedang",
    takaranGram: "150",
    price: "",
    status: "Aktif",
  });
  const [error, setError] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) dialog.showModal();
    if (!isOpen && dialog?.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (initialProduct) {
      setForm({
        name: initialProduct.name,
        size: initialProduct.size || "Sedang",
        takaranGram: String(initialProduct.takaranGram ?? 150),
        price: String(initialProduct.price),
        status: initialProduct.status,
      });
    } else {
      setForm({
        name: "",
        size: "Sedang",
        takaranGram: "150",
        price: "",
        status: "Aktif",
      });
    }
    setError("");
  }, [isOpen, initialProduct]);

  const handleSizeChange = (newSize) => {
    setForm((prev) => ({
      ...prev,
      size: newSize,
      takaranGram: String(DEFAULT_TAKARAN_BY_SIZE[newSize] ?? prev.takaranGram),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const numericPrice = Number(form.price);
    const numericTakaran = Number(form.takaranGram);

    if (!cleanName) {
      setError("Nama menu wajib diisi.");
      return;
    }
    if (!numericTakaran || numericTakaran <= 0) {
      setError("Takaran cincau harus lebih dari 0 gram.");
      return;
    }
    if (!numericPrice || numericPrice <= 0) {
      setError("Harga jual harus lebih dari Rp 0.");
      return;
    }

    setError(
      (await onSave({
        id: initialProduct?.id ?? null,
        name: cleanName,
        size: form.size,
        takaranGram: numericTakaran,
        price: numericPrice,
        status: form.status,
      })) || "",
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="produk-modal-title"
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
                id="produk-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {isEdit
                  ? "Ubah Menu, Harga & Takaran"
                  : "Tambah Menu Minuman Baru"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isEdit
                  ? `Atur harga kasir dan takaran cincau untuk ${initialProduct.id}.`
                  : "Menu baru dan takaran cincaunya otomatis terhubung ke Kasir."}
              </p>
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
                className="p-3 rounded-xl bg-badge-warning-bg border border-amber-200 text-xs font-semibold text-badge-warning-text"
              >
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="nama-produk-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nama Menu
              </label>
              <input
                id="nama-produk-input"
                type="text"
                autoFocus
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Es Cincau Matcha"
                className="w-full text-xs font-medium text-slate-800 placeholder-slate-400 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="ukuran-menu-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Ukuran Cup / Botol
                </label>
                <div className="relative">
                  <select
                    id="ukuran-menu-select"
                    value={form.size}
                    onChange={(e) => handleSizeChange(e.target.value)}
                    className="w-full text-xs font-medium text-slate-800 bg-white border border-border-main rounded-lg py-2.5 pl-3 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary cursor-pointer"
                  >
                    <option value="Kecil">Kecil</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Besar">Besar</option>
                  </select>
                  <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="takaran-gram-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Takaran Cincau (gr)
                </label>
                <input
                  id="takaran-gram-input"
                  type="number"
                  min="10"
                  step="10"
                  required
                  value={form.takaranGram}
                  onChange={(e) =>
                    setForm({ ...form, takaranGram: e.target.value })
                  }
                  className="w-full text-xs font-bold text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="harga-jual-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Harga Jual (Rp)
                </label>
                <input
                  id="harga-jual-input"
                  type="number"
                  min="500"
                  step="500"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="Contoh: 13000"
                  className="w-full text-xs font-bold text-slate-800 placeholder-slate-400 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="status-menu-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Status Menu
                </label>
                <div className="relative">
                  <select
                    id="status-menu-select"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full text-xs font-medium text-slate-800 bg-white border border-border-main rounded-lg py-2.5 pl-3 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary cursor-pointer"
                  >
                    <option value="Aktif">Aktif (Tampil di Kasir)</option>
                    <option value="Nonaktif">Nonaktif (Sembunyikan)</option>
                  </select>
                  <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {!isEdit && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-badge-tunai-bg/60 border border-emerald-200 text-xs text-slate-700">
                <LuLightbulb className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                <span>
                  Setiap 1 porsi menu ini terjual di Kasir, stok cincau utama
                  otomatis berkurang <strong>{form.takaranGram || 0} gr</strong>{" "}
                  dari sisa stok terlama.
                </span>
              </div>
            )}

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
                {isEdit ? "Simpan Perubahan" : "Simpan Menu"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
