// src/App.jsx
import { useState } from "react";
import NavBar from "./components/NavBar";
import AdminDashboard from "./pages/admin/Admin";

export default function App() {
  const [role, setRole] = useState("admin"); // 'admin' | 'karyawan'
  const [isModeMahir, setIsModeMahir] = useState(true);
  const [activeTab, setActiveTab] = useState("ringkasan");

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

      {/* Bar Tes Ganti Role */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
        <div className="bg-white border border-border-main rounded-xl px-4 py-2.5 text-xs text-slate-600 flex items-center justify-between">
          <span>
            Role aktif:{" "}
            <strong className="text-slate-900 uppercase">{role}</strong> • Tab:{" "}
            <strong className="text-slate-900">{activeTab}</strong>
          </span>
          <button
            type="button"
            onClick={() =>
              handleSwitchRole(role === "admin" ? "karyawan" : "admin")
            }
            className="px-3 py-1.5 rounded-lg bg-brand-mint hover:bg-brand-mint-hover text-brand-primary font-semibold cursor-pointer transition"
          >
            Tes Ganti Role ({role === "admin" ? "Ke Karyawan" : "Ke Admin"})
          </button>
        </div>
      </div>

      {/* Konten Berdasarkan Role */}
      {role === "admin" ? (
        <AdminDashboard activeTab={activeTab} onTabChange={setActiveTab} />
      ) : (
        <main className="max-w-7xl mx-auto p-4 sm:p-6 pb-20 lg:pb-6">
          <div className="bg-white border border-border-main rounded-2xl p-6 text-sm text-slate-600">
            Placeholder Konten Karyawan:{" "}
            <strong className="text-slate-900">{activeTab}</strong>
          </div>
        </main>
      )}
    </div>
  );
}
