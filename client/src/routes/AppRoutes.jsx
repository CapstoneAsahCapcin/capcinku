import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import KelolaAkun from "../pages/admin/KelolaAkun";
import Peramalan from "../pages/admin/Peramalan";
import Ringkasan from "../pages/admin/Ringkasan";
import Stok from "../pages/admin/Stok";

function AdminLayout() {
  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-24 lg:pb-10 font-sans text-slate-800">
      <Outlet />
    </main>
  );
}

function EmployeeLayout() {
  return (
    <main className="max-w-7xl mx-auto p-4 sm:p-6 pb-20 lg:pb-6">
      <Outlet />
    </main>
  );
}

function EmployeePage({ page }) {
  return (
    <div className="bg-white border border-border-main rounded-2xl p-6 text-sm text-slate-600">
      Placeholder Konten Karyawan:{" "}
      <strong className="text-slate-900">{page}</strong>
    </div>
  );
}

function FeedbackRoute({ isModeMahir }) {
  return isModeMahir ? (
    <EmployeePage page="feedback" />
  ) : (
    <Navigate to="/karyawan/kasir" replace />
  );
}

export default function AppRoutes({ isModeMahir }) {
  return (
    <Routes>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="ringkasan" replace />} />
        <Route path="ringkasan" element={<Ringkasan />} />
        <Route path="peramalan" element={<Peramalan />} />
        <Route path="stok" element={<Stok />} />
        <Route path="kelola" element={<KelolaAkun />} />
      </Route>
      <Route path="/karyawan" element={<EmployeeLayout />}>
        <Route index element={<Navigate to="kasir" replace />} />
        <Route path="kasir" element={<EmployeePage page="kasir" />} />
        <Route path="riwayat" element={<EmployeePage page="riwayat" />} />
        <Route
          path="feedback"
          element={<FeedbackRoute isModeMahir={isModeMahir} />}
        />
      </Route>
      <Route path="*" element={<Navigate to="/admin/ringkasan" replace />} />
    </Routes>
  );
}
