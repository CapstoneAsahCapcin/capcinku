import { useState, useEffect } from "react";
import { LuX, LuEye, LuEyeOff, LuChevronDown } from "react-icons/lu";

export default function AkunModal({
  isOpen,
  mode = "add",
  initialData = null,
  existingAccounts = [],
  activeAdminCount = 0,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    role: "karyawan",
    username: "",
    email: "",
    password: "",
    status: "Aktif",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEdit = mode === "edit";
  const isLastAdmin =
    isEdit &&
    initialData?.role === "admin" &&
    initialData?.status === "Aktif" &&
    activeAdminCount <= 1;

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setShowPassword(false);
    setIsSubmitting(false);

    if (isEdit && initialData) {
      setForm({
        role: initialData.role || "karyawan",
        username: initialData.username || "",
        email: initialData.email || "",
        password: "",
        status: initialData.status || "Aktif",
      });
    } else {
      setForm({
        role: "karyawan",
        username: "",
        email: "",
        password: "",
        status: "Aktif",
      });
    }
  }, [isOpen, isEdit, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanUsername = form.username.trim();
    const cleanEmail = form.email.trim();
    const cleanPassword = form.password.trim();

    if (!cleanUsername || !cleanEmail || (!isEdit && !cleanPassword)) {
      setError(
        isEdit
          ? "Username dan email wajib diisi."
          : "Username, email, dan sandi wajib diisi.",
      );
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

    setError("");
    setIsSubmitting(true);
    try {
      const saveError = await onSave({
        ...form,
        username: cleanUsername,
        email: cleanEmail,
        ...(cleanPassword ? { password: cleanPassword } : {}),
      });
      if (saveError) setError(String(saveError));
    } catch (err) {
      setError(err?.message || "Gagal menyimpan data akun.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:p-7 relative border border-border-main"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-border-main">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {isEdit ? "Edit Data Akun" : "Tambah Akun Baru"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit
                ? "Perbarui peran, identitas, atau atur ulang sandi pengguna."
                : "Buat kredensial login baru untuk admin atau karyawan."}
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            aria-label="Tutup Dialog"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-surface-muted transition cursor-pointer shrink-0 disabled:opacity-50"
          >
            <LuX className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-badge-warning-bg border border-badge-warning-border text-xs font-semibold text-badge-warning-text"
            >
              {error}
            </div>
          )}

          {/* Role & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Peran (Role)
              </label>
              <div className="relative">
                <select
                  value={form.role}
                  disabled={isLastAdmin || isSubmitting}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full text-xs font-semibold text-slate-800 bg-white border border-border-main rounded-xl py-2.5 pl-3.5 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary disabled:bg-surface-muted disabled:text-slate-500 cursor-pointer"
                >
                  <option value="karyawan">Karyawan</option>
                  <option value="admin">Admin</option>
                </select>
                <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Status Akun
              </label>
              <div className="relative">
                <select
                  value={form.status}
                  disabled={isLastAdmin || isSubmitting}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full text-xs font-semibold text-slate-800 bg-white border border-border-main rounded-xl py-2.5 pl-3.5 pr-9 appearance-none focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary disabled:bg-surface-muted disabled:text-slate-500 cursor-pointer"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
                <LuChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {isLastAdmin && (
            <p className="text-[11px] text-badge-warning-text bg-badge-warning-bg border border-badge-warning-border px-3 py-2 rounded-xl">
              Minimal harus ada 1 akun Admin aktif. Role dan status tidak dapat
              diubah.
            </p>
          )}

          {/* Username & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                disabled={isSubmitting}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Contoh: siti.kasir"
                className="w-full text-xs sm:text-sm text-slate-800 bg-white border border-border-main rounded-xl py-2.5 px-3.5 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary disabled:bg-surface-muted"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                disabled={isSubmitting}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@capcinku.id"
                className="w-full text-xs sm:text-sm text-slate-800 bg-white border border-border-main rounded-xl py-2.5 px-3.5 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary disabled:bg-surface-muted"
              />
            </div>
          </div>

          {/* Sandi Baru / Reset Sandi */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {isEdit ? "Reset Sandi Baru" : "Sandi Login"}{" "}
              {isEdit && (
                <span className="text-slate-400 font-normal">(Opsional)</span>
              )}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required={!isEdit}
                disabled={isSubmitting}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={
                  isEdit
                    ? "Kosongkan jika tidak ingin mengubah sandi"
                    : "Masukkan sandi awal pengguna"
                }
                className="w-full text-xs sm:text-sm text-slate-800 bg-white border border-border-main rounded-xl py-2.5 pl-3.5 pr-10 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary disabled:bg-surface-muted"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Tampilkan atau sembunyikan sandi"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? (
                  <LuEyeOff className="w-4 h-4" />
                ) : (
                  <LuEye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 pt-4 border-t border-border-main">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-border-main rounded-xl hover:bg-surface-card transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-white bg-brand-primary hover:bg-brand-primary-hover rounded-xl transition shadow-2xs cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Akun"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
