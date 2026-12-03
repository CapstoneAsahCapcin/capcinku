// src/components/admin/KelolaAkunTab.jsx
import { useState } from "react";
import {
  LuUserPlus,
  LuShieldCheck,
  LuUser,
  LuPencil,
  LuTrash2,
  LuEye,
  LuEyeOff,
  LuSearch,
  LuTriangleAlert,
} from "react-icons/lu";
import AkunModal from "./AkunModal";
import TombolInput from "./TombolInput";

const INITIAL_ACCOUNTS = [
  {
    id: "ADM-01",
    name: "Budi Hartono",
    role: "admin",
    username: "admin.budi",
    email: "budi@capcinku.id",
    password: "admin123",
    outlet: "Outlet UNAIR",
    status: "Aktif",
  },
  {
    id: "KRY-01",
    name: "Siti Aminah",
    role: "karyawan",
    username: "siti.aminah",
    email: "siti.aminah@capcinku.id",
    password: "kasir123",
    outlet: "Outlet UNAIR",
    status: "Aktif",
  },
];

export default function KelolaAkunTab() {
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [filterRole, setFilterRole] = useState("all"); // 'all' | 'admin' | 'karyawan'
  const [search, setSearch] = useState("");
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [modalState, setModalState] = useState({
    open: false,
    mode: "add",
    data: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const adminCount = accounts.filter((acc) => acc.role === "admin").length;
  const karyawanCount = accounts.filter(
    (acc) => acc.role === "karyawan",
  ).length;

  const filteredAccounts = accounts.filter((acc) => {
    const matchRole = filterRole === "all" || acc.role === filterRole;
    const q = search.toLowerCase();
    const matchQuery =
      acc.name.toLowerCase().includes(q) ||
      acc.username.toLowerCase().includes(q) ||
      (acc.email && acc.email.toLowerCase().includes(q));
    return matchRole && matchQuery;
  });

  const toggleShowPassword = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveAccount = (formData) => {
    if (modalState.mode === "add") {
      const prefix = formData.role === "admin" ? "ADM" : "KRY";
      const nextNum = String(accounts.length + 1).padStart(2, "0");
      const newAccount = {
        id: `${prefix}-${nextNum}`,
        ...formData,
      };
      setAccounts((prev) => [...prev, newAccount]);
    } else if (modalState.mode === "edit" && modalState.data) {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === modalState.data.id ? { ...acc, ...formData } : acc,
        ),
      );
    }
    setModalState({ open: false, mode: "add", data: null });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.role === "admin" && adminCount <= 1) {
      setDeleteTarget(null);
      return;
    }
    setAccounts((prev) => prev.filter((acc) => acc.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <section className="space-y-6">
      {/* Header & Tombol Tambah */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Kelola Akun Admin &amp; Karyawan
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Atur akses login kasir karyawan dan administrator (minimal 1 akun
            admin wajib tersedia)
          </p>
        </div>

        <TombolInput
          label="Tambah Akun Baru"
          icon={<LuUserPlus className="w-4 h-4 shrink-0" />}
          onClick={() => setModalState({ open: true, mode: "add", data: null })}
          className="w-fit"
        />
      </div>

      {/* Filter Role & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-border-main w-fit">
          {[
            { id: "all", label: `Semua (${accounts.length})` },
            { id: "admin", label: `Admin (${adminCount})` },
            { id: "karyawan", label: `Karyawan (${karyawanCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterRole(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                filterRole === tab.id
                  ? "bg-brand-mint text-brand-primary font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <LuSearch className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, username, atau email..."
            className="w-full text-xs bg-white border border-border-main rounded-xl py-2.5 pl-9 pr-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
          />
        </div>
      </div>

      {/* Tabel Daftar Akun */}
      <div className="bg-white rounded-2xl border border-border-main shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse [&_th]:text-center [&_td]:text-center">
            <thead>
              <tr className="border-b border-border-main bg-surface-card text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-5">Nama &amp; Role</th>
                <th className="py-3.5 px-5">Username</th>
                <th className="py-3.5 px-5">Email</th>
                <th className="py-3.5 px-5">Sandi</th>
                <th className="py-3.5 px-5">Outlet</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-8 text-center text-xs text-slate-400"
                  >
                    Tidak ada akun yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => {
                  const isAdmin = acc.role === "admin";
                  const cannotDeleteAdmin = isAdmin && adminCount <= 1;
                  const isPwdVisible = !!visiblePasswords[acc.id];

                  return (
                    <tr
                      key={acc.id}
                      className="hover:bg-surface-card transition-colors"
                    >
                      {/* Nama & Role */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="font-bold text-slate-900">
                          {acc.name}
                        </div>
                        <span
                          className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                            isAdmin
                              ? "bg-badge-ai-bg text-badge-ai-text"
                              : "bg-brand-mint text-brand-primary"
                          }`}
                        >
                          {isAdmin ? (
                            <LuShieldCheck className="w-3 h-3" />
                          ) : (
                            <LuUser className="w-3 h-3" />
                          )}
                          {isAdmin ? "Admin" : "Karyawan"}
                        </span>
                      </td>

                      {/* Username */}
                      <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                        {acc.username}
                      </td>

                      {/* Email */}
                      <td className="py-4 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {acc.email || <span className="text-slate-400">-</span>}
                      </td>

                      {/* Sandi */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 bg-surface-muted px-2.5 py-1 rounded-lg">
                          <span className="font-mono text-xs text-slate-800">
                            {isPwdVisible ? acc.password : "••••••••"}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleShowPassword(acc.id)}
                            title={
                              isPwdVisible ? "Sembunyikan sandi" : "Lihat sandi"
                            }
                            className="text-slate-500 hover:text-slate-900 cursor-pointer"
                          >
                            {isPwdVisible ? (
                              <LuEyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <LuEye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Outlet */}
                      <td className="py-4 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {acc.outlet}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
                            acc.status === "Aktif"
                              ? "bg-badge-tunai-bg text-badge-tunai-text"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {acc.status}
                        </span>
                      </td>

                      {/* Aksi Edit & Hapus */}
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setModalState({
                                open: true,
                                mode: "edit",
                                data: acc,
                              })
                            }
                            title="Edit akun, username, email, atau sandi"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-badge-tunai-bg hover:bg-brand-mint-hover text-brand-primary transition cursor-pointer"
                          >
                            <LuPencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={cannotDeleteAdmin}
                            onClick={() => setDeleteTarget(acc)}
                            title={
                              cannotDeleteAdmin
                                ? "Tidak dapat dihapus: minimal harus ada 1 akun admin"
                                : "Hapus akun"
                            }
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              cannotDeleteAdmin
                                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                : "bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                            }`}
                          >
                            <LuTrash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit */}
      <AkunModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialData={modalState.data}
        existingAccounts={accounts}
        adminCount={adminCount}
        onClose={() => setModalState({ open: false, mode: "add", data: null })}
        onSave={handleSaveAccount}
      />

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-border-main space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <LuTriangleAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Hapus Akun?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Akun <strong>{deleteTarget.name}</strong> (
                  {deleteTarget.username}) akan dihapus permanen dan tidak bisa
                  digunakan untuk login lagi.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-border-main rounded-lg hover:bg-surface-card transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition cursor-pointer"
              >
                Ya, Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
