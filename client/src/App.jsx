import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "./components/NavBar";
import LoginPage from "./pages/LoginPage";
import AppRoutes from "./routes/AppRoutes";
import { ToastProvider } from "./contexts/ToastContext";
import { useToast } from "./hooks/useToast";
import { ApiError, authApi } from "./services/api";

function CapcinkuShell() {
  const { showToast } = useToast();
  const [currentUser, setCurrentUser] = useState(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [authError, setAuthError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    authApi
      .refresh()
      .then((user) => {
        if (active) setCurrentUser(user);
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) return;
        if (active) {
          setAuthError(
            error?.message || "Tidak dapat menghubungi server. Coba lagi.",
          );
        }
      })
      .finally(() => {
        if (active) setIsRestoringSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async ({ identifier, password }) => {
    setAuthError("");
    const user = await authApi.login(identifier.trim().toLowerCase(), password);
    setCurrentUser(user);
    navigate(
      user.role === "karyawan" ? "/karyawan/kasir" : "/admin/stok",
      { replace: true },
    );
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    navigate("/", { replace: true });
    try {
      await authApi.logout();
    } catch (error) {
      showToast(
        error?.message || "Sesi lokal berakhir, tetapi logout gagal.",
        "error",
      );
    }
  };

  if (isRestoringSession) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-main text-sm text-slate-600">
        Menghubungkan ke server...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginPage
        onLogin={handleLogin}
        initialError={authError}
      />
    );
  }

  return (
    <div className="min-h-screen bg-bg-main font-sans">
      <NavBar
        role={currentUser.role}
        userName={currentUser.userName}
        onLogout={handleLogout}
      />
      <AppRoutes
        currentUser={currentUser}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <CapcinkuShell />
    </ToastProvider>
  );
}
