import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import KaryawanLayout from "../layouts/KaryawanLayout";

import KelolaAkun from "../pages/admin/KelolaAkun";
import Peramalan from "../pages/admin/Peramalan";
import Ringkasan from "../pages/admin/Ringkasan";
import Stok from "../pages/admin/Stok";

import Kasir from "../pages/karyawan/Kasir";
import RiwayatTransaksi from "../pages/karyawan/RiwayatTransaksi";
import FeedbackRamalan from "../pages/karyawan/FeedbackRamalan";

export default function AppRoutes({ isModeMahir = false }) {
  return (
    <Routes>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="ringkasan" replace />} />
        <Route path="ringkasan" element={<Ringkasan />} />
        <Route path="peramalan" element={<Peramalan />} />
        <Route path="stok" element={<Stok />} />
        <Route path="kelola" element={<KelolaAkun />} />
      </Route>

      <Route path="/karyawan" element={<KaryawanLayout />}>
        <Route index element={<Navigate to="kasir" replace />} />
        <Route path="kasir" element={<Kasir />} />
        <Route path="riwayat" element={<RiwayatTransaksi />} />
        <Route
          path="feedback"
          element={
            isModeMahir ? (
              <FeedbackRamalan />
            ) : (
              <Navigate to="/karyawan/kasir" replace />
            )
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/admin/ringkasan" replace />} />
    </Routes>
  );
}
