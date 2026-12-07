import { useState } from "react";
import {
  LuUserPlus,
  LuShieldCheck,
  LuUser,
  LuPencil,
  LuTrash2,
  LuEye,
  LuEyeOff,
  LuTriangleAlert,
} from "react-icons/lu";
import AkunModal from "../../components/Admin/AkunModal";
import TombolInput from "../../components/Admin/TombolInput";
import HeaderHalaman from "../../components/HeaderHalaman";
import Tabel, { Td } from "../../components/Tabel";
import FilterSearch from "../../components/FilterSearch";

const hasActiveAdmin = (accounts) =>
  accounts.some((acc) => acc.role === "admin" && acc.status === "Aktif");

const TABLE_HEADERS = [
  "Nama & Role",
  "Username",
  "Email",
  "Sandi",
  "Outlet",
  "Status",
  "Aksi",
];

const INITIAL_ACCOUNTS = Array.from({ length: 13 }, (_, i) => {
  const isAdmin = i % 2 === 0 && i !== 12;
  const num = String(Math.floor(i / 2) + 1).padStart(2, "0");

  return isAdmin
    ? {
        id: `ADM-${num}`,
        name: `Budi Hartono ${num}`,
        role: "admin",
        username: `admin.budi${num}`,
        email: `budi${num}@capcinku.id`,
        password: "admin123",
        outlet: "Outlet UNAIR",
        status: "Aktif",
      }
    : {
        id: `KRY-${num}`,
        name: `Siti Aminah ${num}`,
        role: "karyawan",
        username: `siti.aminah${num}`,
        email: `siti.aminah${num}@capcinku.id`,
        password: "kasir123",
        outlet: "Outlet UNAIR",
        status: "Aktif",
      };
});

export default function KelolaAkun() {
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [filterRole, setFilterRole] = useState("all");
  const [search, setSearch] = useState("");
  const [visiblePasswords, setVisiblePasswords] = useState({});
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
      [
        acc.id,
        acc.name,
        roleLabel,
        acc.username,
        acc.email,
        acc.outlet,
        acc.status,
      ].some((val) =>
        String(val ?? "")
          .toLowerCase()
          .includes(keyword),
      );

    return matchRole && matchSearch;
  });

  const toggleShowPassword = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveAccount = (formData) => {
    let updatedAccounts;
    if (modalState.mode === "add") {
      const prefix = formData.role === "admin" ? "ADM" : "KRY";
      const maxNum = accounts
        .filter((a) => a.id.startsWith(`${prefix}-`))
        .reduce(
          (max, a) => Math.max(max, parseInt(a.id.split("-")[1], 10) || 0),
          0,
        );
      const nextNum = String(maxNum + 1).padStart(2, "0");

      updatedAccounts = [
        ...accounts,
        { id: `${prefix}-${nextNum}`, ...formData },
      ];
    } else if (modalState.mode === "edit" && modalState.data) {
      updatedAccounts = accounts.map((acc) =>
        acc.id === modalState.data.id ? { ...acc, ...formData } : acc,
      );
    }

    if (!updatedAccounts || !hasActiveAdmin(updatedAccounts)) {
      return "Minimal harus ada 1 akun Admin aktif.";
    }

    setAccounts(updatedAccounts);
    setModalState({ open: false, mode: "add", data: null });
    return "";
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const updatedAccounts = accounts.filter(
      (acc) => acc.id !== deleteTarget.id,
    );
    if (!hasActiveAdmin(updatedAccounts)) {
      setDeleteError("Minimal harus ada 1 akun Admin aktif.");
      return;
    }
    setAccounts(updatedAccounts);
    setDeleteTarget(null);
    setDeleteError("");
  };

  const renderRoleBadge = (isAdmin) => (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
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

  const renderPasswordBox = (acc) => {
    const isPwdVisible = !!visiblePasswords[acc.id];
    return (
      <div className="inline-flex items-center gap-2 bg-surface-muted px-2.5 py-1 rounded-lg">
        <span className="font-mono text-xs text-slate-800">
          {isPwdVisible ? acc.password : "••••••••"}
        </span>
        <button
          type="button"
          onClick={() => toggleShowPassword(acc.id)}
          title={isPwdVisible ? "Sembunyikan sandi" : "Lihat sandi"}
          className="text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          {isPwdVisible ? (
            <LuEyeOff className="w-3.5 h-3.5" />
          ) : (
            <LuEye className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    );
  };

  const renderActionButtons = (acc) => {
    const cannotDeleteAdmin =
      acc.role === "admin" &&
      acc.status === "Aktif" &&
      activeAdminCount <= 1;
    return (
      <div className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={() => setModalState({ open: true, mode: "edit", data: acc })}
          title="Edit akun, username, email, atau sandi"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-badge-tunai-bg hover:bg-brand-mint-hover text-brand-primary transition cursor-pointer"
        >
          <LuPencil className="w-3.5 h-3.5" />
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
    );
  };

  return (
    <section className="space-y-6">
      <HeaderHalaman
        title="Kelola Akun Admin & Karyawan"
        subtitle="Demo lokal: perubahan akun hanya dipertahankan selama sesi aplikasi dan belum disimpan ke backend."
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
        searchPlaceholder="Cari nama, role, username, email, outlet, atau status..."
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
            label: "Nama & Role",
            value: (
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <span>{acc.name}</span>
                {renderRoleBadge(acc.role === "admin")}
              </div>
            ),
          },
          topRight: {
            label: "Status",
            value: renderStatusBadge(acc.status),
          },
          bottomLeft: {
            label: "Username",
            value: <span className="font-mono text-xs">{acc.username}</span>,
          },
          details: [
            { label: "Email", value: acc.email || "-" },
            { label: "Sandi", value: renderPasswordBox(acc) },
            { label: "Outlet", value: acc.outlet },
            { label: "Aksi", value: renderActionButtons(acc) },
          ],
        })}
        renderRow={(acc) => (
          <tr key={acc.id} className="hover:bg-surface-card transition-colors">
            <Td>
              <div className="font-bold text-slate-900">{acc.name}</div>
              <div className="mt-1">
                {renderRoleBadge(acc.role === "admin")}
              </div>
            </Td>
            <Td className="font-mono text-xs font-semibold text-slate-700">
              {acc.username}
            </Td>
            <Td className="text-xs text-slate-600">
              {acc.email || <span className="text-slate-400">-</span>}
            </Td>
            <Td>{renderPasswordBox(acc)}</Td>
            <Td className="text-xs text-slate-600">{acc.outlet}</Td>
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

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError("");
                }}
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
