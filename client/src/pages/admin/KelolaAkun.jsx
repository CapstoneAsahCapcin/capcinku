import { useState } from "react";
import {
  LuUserPlus,
  LuShieldCheck,
  LuUser,
  LuPencil,
  LuTrash2,
  LuTriangleAlert,
} from "react-icons/lu";
import AkunModal from "../../components/Admin/AkunModal";
import TombolInput from "../../components/Admin/TombolInput";
import HeaderHalaman from "../../components/HeaderHalaman";
import Tabel, { Td } from "../../components/Tabel";
import FilterSearch from "../../components/FilterSearch";
import { useToast } from "../../hooks/useToast";
import { useMockData } from "../../services/datamock";

const hasActiveAdmin = (accounts) =>
  accounts.some((acc) => acc.role === "admin" && acc.status === "Aktif");

const TABLE_HEADERS = ["Username", "Role", "Email", "Status", "Aksi"];

export default function KelolaAkun() {
  const { data, updateData } = useMockData();
  const { showToast } = useToast();
  const accounts = data.accounts;

  const [filterRole, setFilterRole] = useState("all");
  const [search, setSearch] = useState("");
  const [modalState, setModalState] = useState({
    open: false,
    mode: "add",
    data: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const activeAdminCount = accounts.filter(
    (acc) => acc.role === "admin" && acc.status === "Aktif",
  ).length;
  const adminCount = accounts.filter((acc) => acc.role === "admin").length;
  const karyawanCount = accounts.filter(
    (acc) => acc.role === "karyawan",
  ).length;

  const filteredAccounts = accounts.filter((acc) => {
    const matchRole = filterRole === "all" || acc.role === filterRole;
    const keyword = search.trim().toLowerCase();
    const roleLabel = acc.role === "admin" ? "admin" : "karyawan";

    const matchSearch =
      !keyword ||
      [acc.id, acc.username, roleLabel, acc.email, acc.status].some((val) =>
        String(val ?? "")
          .toLowerCase()
          .includes(keyword),
      );

    return matchRole && matchSearch;
  });

  const handleSaveAccount = (formData) => {
    const { password: _ignoredPassword, ...safeAccountData } = formData;
    let updatedAccounts;

    if (modalState.mode === "add") {
      const prefix = safeAccountData.role === "admin" ? "ADM" : "KRY";
      const maxNum = accounts
        .filter((a) => a.id.startsWith(`${prefix}-`))
        .reduce(
          (max, a) => Math.max(max, parseInt(a.id.split("-")[1], 10) || 0),
          0,
        );
      const nextNum = String(maxNum + 1).padStart(2, "0");

      updatedAccounts = [
        ...accounts,
        { id: `${prefix}-${nextNum}`, ...safeAccountData },
      ];
    } else if (modalState.mode === "edit" && modalState.data) {
      updatedAccounts = accounts.map((acc) =>
        acc.id === modalState.data.id ? { ...acc, ...safeAccountData } : acc,
      );
    }

    if (!updatedAccounts || !hasActiveAdmin(updatedAccounts)) {
      return "Minimal harus ada 1 akun Admin aktif.";
    }

    updateData((current) => ({ ...current, accounts: updatedAccounts }));
    setModalState({ open: false, mode: "add", data: null });
    showToast(
      modalState.mode === "add"
        ? "Akun berhasil ditambahkan."
        : "Akun berhasil diperbarui.",
    );
    return "";
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const updatedAccounts = accounts.filter(
      (acc) => acc.id !== deleteTarget.id,
    );
    if (!hasActiveAdmin(updatedAccounts)) {
      setDeleteError("Minimal harus ada 1 akun Admin aktif.");
      showToast("Minimal harus ada 1 akun Admin aktif.", "error");
      return;
    }
    updateData((current) => ({ ...current, accounts: updatedAccounts }));
    setDeleteTarget(null);
    setDeleteError("");
    showToast("Akun berhasil dihapus.");
  };

  const renderRoleBadge = (isAdmin) => (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
        isAdmin
          ? "bg-badge-ai-bg text-badge-ai-text"
          : "bg-brand-mint text-brand-primary"
      }`}
    >
      {isAdmin ? (
        <LuShieldCheck className="w-3 h-3 shrink-0" />
      ) : (
        <LuUser className="w-3 h-3 shrink-0" />
      )}
      {isAdmin ? "Admin" : "Karyawan"}
    </span>
  );

  const renderStatusBadge = (status) => (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
        status === "Aktif"
          ? "bg-badge-tunai-bg text-badge-tunai-text"
          : "bg-slate-100 text-slate-500"
      }`}
    >
      {status}
    </span>
  );

  const renderActionButtons = (acc) => {
    const cannotDeleteAdmin =
      acc.role === "admin" && acc.status === "Aktif" && activeAdminCount <= 1;
    return (
      <div className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={() => setModalState({ open: true, mode: "edit", data: acc })}
          title="Edit akun, username, email, atau reset sandi"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-badge-tunai-bg hover:bg-brand-mint-hover text-brand-primary transition cursor-pointer"
        >
          <LuPencil className="w-3.5 h-3.5 shrink-0" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          disabled={cannotDeleteAdmin}
          onClick={() => {
            setDeleteError("");
            setDeleteTarget(acc);
          }}
          title={
            cannotDeleteAdmin
              ? "Tidak dapat dihapus: minimal harus ada 1 akun admin"
              : "Hapus akun"
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
            cannotDeleteAdmin
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
          }`}
        >
          <LuTrash2 className="w-3.5 h-3.5 shrink-0" />
          <span>Hapus</span>
        </button>
      </div>
    );
  };

  return (
    <section className="space-y-6">
      <HeaderHalaman
        title="Kelola Akun Admin & Karyawan"
        subtitle="Kelola hak akses login, email, dan status akun untuk admin maupun kasir."
      >
        <TombolInput
          label="Tambah Akun Baru"
          icon={<LuUserPlus className="w-4 h-4 shrink-0" />}
          onClick={() => setModalState({ open: true, mode: "add", data: null })}
          className="w-fit"
        />
      </HeaderHalaman>

      <FilterSearch
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari username, role, email, atau status..."
        filters={[
          {
            key: "role",
            value: filterRole,
            onChange: setFilterRole,
            options: [
              { value: "all", label: `Semua Role (${accounts.length})` },
              { value: "admin", label: `Admin (${adminCount})` },
              { value: "karyawan", label: `Karyawan (${karyawanCount})` },
            ],
          },
        ]}
      />

      <Tabel
        align="center"
        headers={TABLE_HEADERS}
        data={filteredAccounts}
        emptyMessage="Tidak ada akun yang cocok dengan filter atau pencarian."
        mobileCard={(acc) => ({
          topLeft: {
            label: "Username",
            value: (
              <span className="font-bold text-slate-900">{acc.username}</span>
            ),
          },
          topRight: {
            label: "Role",
            value: renderRoleBadge(acc.role === "admin"),
          },
          details: [
            { label: "Email", value: acc.email || "-" },
            { label: "Status", value: renderStatusBadge(acc.status) },
            { label: "Aksi", value: renderActionButtons(acc) },
          ],
        })}
        renderRow={(acc) => (
          <tr key={acc.id} className="hover:bg-surface-card transition-colors">
            <Td className="font-bold text-slate-900">{acc.username}</Td>
            <Td>{renderRoleBadge(acc.role === "admin")}</Td>
            <Td className="text-xs text-slate-600">
              {acc.email || <span className="text-slate-400">-</span>}
            </Td>
            <Td>{renderStatusBadge(acc.status)}</Td>
            <Td className="!text-right">{renderActionButtons(acc)}</Td>
          </tr>
        )}
      />

      <AkunModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialData={modalState.data}
        existingAccounts={accounts}
        activeAdminCount={activeAdminCount}
        onClose={() => setModalState({ open: false, mode: "add", data: null })}
        onSave={handleSaveAccount}
      />

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5 sm:p-6 border border-border-main space-y-4"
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
                  Akun <strong>{deleteTarget.username}</strong> (
                  {deleteTarget.email}) akan dihapus permanen dan tidak bisa
                  digunakan untuk login lagi.
                </p>
                {deleteError && (
                  <p
                    role="alert"
                    className="mt-2 text-xs font-semibold text-badge-warning-text"
                  >
                    {deleteError}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError("");
                }}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-border-main rounded-xl hover:bg-surface-card transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition cursor-pointer"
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
