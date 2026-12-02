import { useState } from "react";
import NavBar from "./components/NavBar";

export default function App() {
  const [role, setRole] = useState("karyawan"); // Ubah ke 'admin' untuk cek tampilan Admin
  const [isModeMahir, setIsModeMahir] = useState(true);
  const [activeTab, setActiveTab] = useState("kasir");

  const handleSwitchRole = (nextRole) => {
    setRole(nextRole);
    setActiveTab(nextRole === "admin" ? "ringkasan" : "kasir");
  };

  const handleToggleMahir = () => {
    const nextState = !isModeMahir;
    setIsModeMahir(nextState);
    if (!nextState && activeTab === "feedback") {
      setActiveTab("kasir");
    }
  };

  return (
    <div className="min-h-screen bg-bg-main font-sans">
      <NavBar
        role={role}
        isModeMahir={isModeMahir}
        onToggleModeMahir={handleToggleMahir}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={() =>
          handleSwitchRole(role === "admin" ? "karyawan" : "admin")
        }
      />

      <main className="max-w-7xl mx-auto p-4 sm:p-6 pb-20 lg:pb-6">
        <div className="bg-white border border-border-main rounded-2xl p-6 text-sm text-slate-600 flex items-center justify-between">
          <div>
            <strong className="text-slate-900">{activeTab}</strong>
          </div>
          <button
            type="button"
            onClick={() =>
              handleSwitchRole(role === "admin" ? "karyawan" : "admin")
            }
            className="px-3 py-1.5 rounded-lg bg-brand-mint text-brand-primary text-xs font-semibold cursor-pointer"
          >
            Tes Ganti Role ({role === "admin" ? "Ke Karyawan" : "Ke Admin"})
          </button>
        </div>
      </main>
    </div>
  );
}
