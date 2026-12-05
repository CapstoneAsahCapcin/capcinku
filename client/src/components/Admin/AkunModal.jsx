// src/components/admin/AkunModal.jsx
import { useState, useEffect } from "react";
import { LuX, LuEye, LuEyeOff, LuChevronDown } from "react-icons/lu";

export default function AkunModal({
  isOpen,
  mode = "add", // 'add' | 'edit'
  initialData = null,
  existingAccounts = [],
  activeAdminCount = 0,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    name: "",
    role: "karyawan",
    username: "",
    email: "",
    password: "",
    outlet: "Outlet UNAIR",
    status: "Aktif",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const isLastAdmin =
    mode === "edit" &&
    initialData?.role === "admin" &&
    initialData?.status === "Aktif" &&
    activeAdminCount <= 1;

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setShowPassword(false);

    if (mode === "edit" && initialData) {
      setForm({
        name: initialData.name || "",
        role: initialData.role || "karyawan",
        username: initialData.username || "",
        email: initialData.email || "",
        password: initialData.password || "",
        outlet: initialData.outlet || "Outlet UNAIR",
        status: initialData.status || "Aktif",
      });
    } else {
      setForm({
        name: "",
        role: "karyawan",
        username: "",
        email: "",
        password: "",
        outlet: "Outlet UNAIR",
        status: "Aktif",
      });
    }
  }, [isOpen, mode, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanUsername = form.username.trim();
    const cleanEmail = form.email.trim();

    if (
      !form.name.trim() ||
      !cleanUsername ||
      !cleanEmail ||
      !form.password.trim()
    ) {
      setError("Nama, username, email, dan sandi wajib diisi.");
      return;
    }

    const isDuplicateUsername = existingAccounts.some(
      (acc) =>
        acc.id !== initialData?.id &&
        acc.username.toLowerCase() === cleanUsername.toLowerCase(),
    );
    if (isDuplicateUsername) {
      setError("Username sudah digunakan akun lain.");
      return;
    }

    const isDuplicateEmail = existingAccounts.some(
      (acc) =>
        acc.id !== initialData?.id &&
        acc.email?.toLowerCase() === cleanEmail.toLowerCase(),
    );
    if (isDuplicateEmail) {
      setError("Email sudah digunakan akun lain.");
      return;
    }

    const saveError = onSave({
      ...form,
      name: form.name.trim(),
      username: cleanUsername,
      email: cleanEmail,
    });
    if (saveError) setError(saveError);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[500px] max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:p-7 relative border border-border-main"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">
            {mode === "add" ? "Tambah Akun Baru" : "Edit Data Akun"}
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

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div className="p-3 rounded-xl bg-badge-warning-bg border border-amber-200 text-xs font-semibold text-badge-warning-text">
              {error}
            </div>
          )}

          {/* Role & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Peran (Role)
              </label>
              <div className="relative">
                <select
                  value={form.role}
                  disabled={isLastAdmin}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full text-xs font-semibold text-slate-800 bg-white border border-border-main rounded-lg py-2.5 pl-3 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary disabled:bg-surface-muted disabled:text-slate-500 cursor-pointer"
                >
                  <option value="karyawan">Karyawan</option>
                  <option value="admin">Admin</option>
                </select>
                <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status Akun
              </label>
              <div className="relative">
                <select
                  value={form.status}
                  disabled={isLastAdmin}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full text-xs font-semibold text-slate-800 bg-white border border-border-main rounded-lg py-2.5 pl-3 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary disabled:bg-surface-muted disabled:text-slate-500 cursor-pointer"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
                <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {isLastAdmin && (
            <p className="text-[11px] text-amber-700 bg-badge-warning-bg px-3 py-1.5 rounded-lg">
              Minimal harus ada 1 akun Admin aktif. Role dan status tidak dapat
              diubah.
            </p>
          )}

          {/* Nama Lengkap */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={
                form.role === "admin"
                  ? "Contoh: Budi Hartono"
                  : "Contoh: Siti Aminah"
              }
              className="w-full text-xs text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
            />
          </div>

          {/* Username & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Contoh: siti.kasir"
                className="w-full text-xs text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@capcinku.id"
                className="w-full text-xs text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Sandi & Outlet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Sandi (Password)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Masukkan sandi"
                  className="w-full text-xs text-slate-800 bg-white border border-border-main rounded-lg py-2.5 pl-3 pr-9 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Tampilkan atau sembunyikan sandi"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? (
                    <LuEyeOff className="w-4 h-4" />
                  ) : (
                    <LuEye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Outlet Penugasan
              </label>
              <input
                type="text"
                value={form.outlet}
                onChange={(e) => setForm({ ...form, outlet: e.target.value })}
                placeholder="Outlet UNAIR"
                className="w-full text-xs text-slate-800 bg-white border border-border-main rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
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
              {mode === "add" ? "Simpan Akun" : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
