import { useEffect, useState } from "react";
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
import { ApiError, apiRequest } from "../../services/api";

const ACCOUNTS_KEY = "capcinku.accounts.v1";

const hasActiveAdmin = (accounts) =>
  accounts.some((acc) => acc.role === "admin" && acc.status === "Aktif");

function normalizeAccount(raw) {
  const role = raw?.role === "admin" ? "admin" : "karyawan";
  const status =
    typeof raw?.isActive === "boolean"
      ? raw.isActive
        ? "Aktif"
        : "Nonaktif"
      : raw?.status || "Aktif";

  return {
    id: raw?.id,
    username: raw?.name || raw?.userName || raw?.username || "",
    email: raw?.email || "",
    role,
    status,
  };
}

function readCachedAccounts(currentUser) {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed.map(normalizeAccount) : [];
    if (list.length > 0) return list;
  } catch {
    // Abaikan error parsing storage
  }
  return currentUser ? [normalizeAccount(currentUser)] : [];
}

function writeCachedAccounts(list) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {
    // Abaikan error quota storage
  }
}

const TABLE_HEADERS = ["Username", "Role", "Email", "Status", "Aksi"];

export default function KelolaAkun({ currentUser }) {
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState(() =>
    readCachedAccounts(currentUser),
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [filterRole, setFilterRole] = useState("all");
  const [search, setSearch] = useState("");
  const [modalState, setModalState] = useState({
    open: false,
    mode: "add",
    data: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAccounts() {
      setIsLoading(true);
      setLoadError("");
      try {
        const res = await apiRequest("/api/users");
        const rawList = Array.isArray(res)
          ? res
          : res?.users || res?.data || [];
        const normalized = rawList.map(normalizeAccount);

        if (active) {
          setAccounts(normalized);
          writeCachedAccounts(normalized);
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 404) {
          const fallback = readCachedAccounts(currentUser);
          setAccounts(fallback);
          writeCachedAccounts(fallback);
        } else {
          setLoadError(error?.message || "Gagal memuat daftar akun.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadAccounts();
    return () => {
      active = false;
    };
  }, [currentUser]);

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

  const handleSaveAccount = async (formData) => {
    const cleanName = formData.username.trim();
    const cleanEmail = formData.email.trim();

    if (modalState.mode === "add") {
      try {
        let res;
        try {
          res = await apiRequest("/api/users", {
            method: "POST",
            body: {
              name: cleanName,
              email: cleanEmail,
              role: formData.role === "admin" ? "admin" : "employee",
              isActive: formData.status === "Aktif",
              password: formData.password,
            },
          });
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) {
            res = await apiRequest("/api/auth/register", {
              method: "POST",
              body: {
                name: cleanName,
                email: cleanEmail,
                password: formData.password,
              },
            });
          } else {
            throw err;
          }
        }

        const created = normalizeAccount({
          ...(res?.user || res?.data || {}),
          id: (res?.user || res?.data)?.id ?? Date.now(),
          name: (res?.user || res?.data)?.name || cleanName,
          email: (res?.user || res?.data)?.email || cleanEmail,
          role:
            (res?.user || res?.data)?.role ||
            (formData.role === "admin" ? "admin" : "employee"),
          status: formData.status,
        });

        const updated = [...accounts, created];
        setAccounts(updated);
        writeCachedAccounts(updated);
        setModalState({ open: false, mode: "add", data: null });
        showToast("Akun berhasil ditambahkan.");
        return "";
      } catch (error) {
        return error?.message || "Gagal menambahkan akun.";
      }
    }

    if (modalState.mode === "edit" && modalState.data) {
      const targetId = modalState.data.id;
      const optimistic = accounts.map((acc) =>
        acc.id === targetId
          ? {
              ...acc,
              username: cleanName,
              email: cleanEmail,
              role: formData.role,
              status: formData.status,
            }
          : acc,
      );

      if (!hasActiveAdmin(optimistic)) {
        return "Minimal harus ada 1 akun Admin aktif.";
      }

      try {
        if (formData.password && formData.role === "karyawan") {
          await apiRequest("/api/auth/change-password", {
            method: "PUT",
            body: {
              userId: targetId,
              newPassword: formData.password,
            },
          });
        }

        let updatedList = optimistic;
        try {
          const res = await apiRequest(`/api/users/${targetId}`, {
            method: "PATCH",
            body: {
              name: cleanName,
              email: cleanEmail,
              role: formData.role === "admin" ? "admin" : "employee",
              isActive: formData.status === "Aktif",
              ...(formData.password ? { password: formData.password } : {}),
            },
          });
          if (res?.user || res?.data) {
            const saved = normalizeAccount(res.user || res.data);
            updatedList = accounts.map((acc) =>
              acc.id === targetId
                ? { ...saved, username: saved.username || cleanName }
                : acc,
            );
          }
        } catch (err) {
          if (!(err instanceof ApiError && err.status === 404)) {
            throw err;
          }
        }

        setAccounts(updatedList);
        writeCachedAccounts(updatedList);
        setModalState({ open: false, mode: "add", data: null });
        showToast("Akun berhasil diperbarui.");
        return "";
      } catch (error) {
        return error?.message || "Gagal memperbarui akun.";
      }
    }

    return "";
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    if (currentUser?.id && deleteTarget.id === currentUser.id) {
      setDeleteError("Tidak dapat menghapus akun yang sedang digunakan login.");
      return;
    }

    const updatedAccounts = accounts.filter(
      (acc) => acc.id !== deleteTarget.id,
    );
    if (!hasActiveAdmin(updatedAccounts)) {
      setDeleteError("Minimal harus ada 1 akun Admin aktif.");
      showToast("Minimal harus ada 1 akun Admin aktif.", "error");
      return;
    }

    setIsDeleting(true);
    try {
      await apiRequest(`/api/users/${deleteTarget.id}`, {
        method: "DELETE",
      });

      setAccounts(updatedAccounts);
      writeCachedAccounts(updatedAccounts);
      setDeleteTarget(null);
      setDeleteError("");
      showToast("Akun berhasil dihapus.");
    } catch (error) {
      setDeleteError(
        error instanceof ApiError && error.status === 404
          ? "Endpoint hapus akun belum tersedia di server."
          : error?.message || "Gagal menghapus akun.",
      );
    } finally {
      setIsDeleting(false);
    }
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
    const isSelf = currentUser?.id && acc.id === currentUser.id;
    const cannotDeleteAdmin =
      acc.role === "admin" && acc.status === "Aktif" && activeAdminCount <= 1;
    const disableDelete = isSelf || cannotDeleteAdmin;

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
          disabled={disableDelete}
          onClick={() => {
            setDeleteError("");
            setDeleteTarget(acc);
          }}
          title={
            isSelf
              ? "Akun yang sedang login tidak dapat dihapus"
              : cannotDeleteAdmin
                ? "Tidak dapat dihapus: minimal harus ada 1 akun admin"
                : "Hapus akun"
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
            disableDelete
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

      {loadError && (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text"
        >
          {loadError}
        </p>
      )}

      {isLoading && (
        <p className="text-sm text-slate-500">Memuat daftar akun...</p>
      )}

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
              <span className="font-bold text-slate-900">
                {acc.username || "-"}
              </span>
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
            <Td className="font-bold text-slate-900">
              {acc.username || <span className="text-slate-400">-</span>}
            </Td>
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
          onClick={() => !isDeleting && setDeleteTarget(null)}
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
                  Akun{" "}
                  <strong>{deleteTarget.username || deleteTarget.email}</strong>{" "}
                  ({deleteTarget.email}) akan dihapus permanen dan tidak bisa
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
                disabled={isDeleting}
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError("");
                }}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-border-main rounded-xl hover:bg-surface-card transition cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus Akun"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
