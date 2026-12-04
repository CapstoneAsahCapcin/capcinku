import Ringkasan from "../components/Admin/pages/Ringkasan";
import Peramalan from "../components/Admin/pages/Peramalan";
import Stok from "../components/Admin/pages/Stok";
import KelolaAkun from "../components/Admin/pages/KelolaAkun";

export default function AdminDashboard({
  activeTab = "ringkasan",
  onTabChange,
}) {
  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-24 lg:pb-10 font-sans text-slate-800">
      {activeTab === "ringkasan" && <Ringkasan onTabChange={onTabChange} />}
      {activeTab === "peramalan" && <Peramalan />}
      {activeTab === "stok" && <Stok />}
      {activeTab === "kelola" && <KelolaAkun />}
    </main>
  );
}
