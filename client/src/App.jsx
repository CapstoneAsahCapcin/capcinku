import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import NavBar from "./components/NavBar";
import AppRoutes from "./routes/AppRoutes";
import { ToastProvider } from "./contexts/ToastContext";
import { MockDataProvider } from "./services/datamock";

export default function App() {
  const [isModeMahir, setIsModeMahir] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const role = location.pathname.startsWith("/karyawan") ? "karyawan" : "admin";

  const activeTab = location.pathname.split("/").at(-1);

  const handleToggleMahir = () => {
    const nextState = !isModeMahir;
    setIsModeMahir(nextState);
    if (!nextState && activeTab === "feedback") {
      navigate("/karyawan/kasir");
    }
  };

  const handleSwitchRole = () => {
    navigate(role === "admin" ? "/karyawan/kasir" : "/admin/ringkasan");
  };

  return (
    <MockDataProvider>
      <ToastProvider>
        <div className="min-h-screen bg-bg-main font-sans">
          <NavBar
            role={role}
            isModeMahir={isModeMahir}
            onToggleModeMahir={handleToggleMahir}
            activeTab={activeTab}
            onLogout={handleSwitchRole}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
            <div className="bg-white border border-border-main rounded-xl px-4 py-2.5 text-xs text-slate-600 flex items-center justify-between">
              <span>
                Role aktif:{" "}
                <strong className="text-slate-900 uppercase">{role}</strong> •
                Halaman: <strong className="text-slate-900">{activeTab}</strong>
              </span>
              <button
                type="button"
                onClick={handleSwitchRole}
                className="px-3 py-1.5 rounded-lg bg-brand-mint hover:bg-brand-mint-hover text-brand-primary font-semibold cursor-pointer transition"
              >
                Tes Ganti Role ({role === "admin" ? "Ke Karyawan" : "Ke Admin"})
              </button>
            </div>
          </div>

          <AppRoutes isModeMahir={isModeMahir} />
        </div>
      </ToastProvider>
    </MockDataProvider>
  );
}
