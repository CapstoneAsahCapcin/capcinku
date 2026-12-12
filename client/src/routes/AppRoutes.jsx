import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import KaryawanLayout from "../layouts/KaryawanLayout";

import Stok from "../pages/admin/Stok";

import Kasir from "../pages/karyawan/Kasir";

export default function AppRoutes({ currentUser }) {
  const role = currentUser?.role;
  const homePath = role === "karyawan" ? "/karyawan/kasir" : "/admin/stok";

  return (
    <Routes>
      <Route
        path="/admin"
        element={
          role === "admin" ? (
            <AdminLayout />
          ) : (
            <Navigate to={homePath} replace />
          )
        }
      >
        <Route index element={<Navigate to="stok" replace />} />
        <Route path="stok" element={<Stok />} />
      </Route>

      <Route
        path="/karyawan"
        element={
          role === "karyawan" ? (
            <KaryawanLayout />
          ) : (
            <Navigate to={homePath} replace />
          )
        }
      >
        <Route index element={<Navigate to="kasir" replace />} />
        <Route path="kasir" element={<Kasir />} />
      </Route>

      <Route path="*" element={<Navigate to={homePath} replace />} />
    </Routes>
  );
}
