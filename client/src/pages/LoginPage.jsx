import { useRef, useState } from "react";
import {
  LuUser,
  LuLock,
  LuEye,
  LuEyeOff,
  LuCupSoda,
  LuLoaderCircle,
  LuCircleAlert,
  LuArrowRight,
  LuX,
} from "react-icons/lu";

export default function LoginPage({ onLogin, initialError = "" }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(initialError);

  const identifierRef = useRef(null);
  const passwordRef = useRef(null);

  const handleIdentifierChange = (e) => {
    setIdentifier(e.target.value);
    if (errorMessage) setErrorMessage("");
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (errorMessage) setErrorMessage("");
  };

  const handlePasswordKeyEvent = (e) => {
    if (typeof e.getModifierState === "function") {
      setCapsLockOn(e.getModifierState("CapsLock"));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier && !password) {
      setErrorMessage(
        "Masukkan email dan kata sandi terlebih dahulu.",
      );
      identifierRef.current?.focus();
      return;
    }
    if (!trimmedIdentifier) {
      setErrorMessage("Email tidak boleh kosong.");
      identifierRef.current?.focus();
      return;
    }
    if (!password) {
      setErrorMessage("Kata sandi tidak boleh kosong.");
      passwordRef.current?.focus();
      return;
    }

    try {
      setIsLoading(true);
      if (onLogin) {
        await onLogin({
          identifier: trimmedIdentifier,
          password,
          rememberMe: true,
        });
      }
    } catch (err) {
      setErrorMessage(
        err?.message || "Email atau kata sandi tidak sesuai.",
      );
      passwordRef.current?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-bg-main flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-10 font-sans text-slate-900">
      <main className="flex-1 flex items-center justify-center w-full">
        <div className="w-full max-w-[400px] bg-white rounded-2xl border border-border-main shadow-md shadow-slate-200/60 overflow-hidden">
          {/* Aksen Bar Atas */}
          <div className="h-1.5 w-full bg-gradient-to-r from-brand-primary via-brand-cta to-brand-header" />

          <div className="p-6 sm:p-8">
            {/* Identitas Aplikasi */}
            <div className="flex flex-col items-center text-center mb-6 sm:mb-7">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-brand-mint border border-brand-mint-border flex items-center justify-center text-brand-primary shadow-2xs mb-3.5">
                <LuCupSoda className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.2]" />
              </div>

              <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900">
                Capcinku
              </h1>
            </div>

            {/* Pesan Error */}
            {errorMessage && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-3 text-xs sm:text-sm text-danger-text"
              >
                <LuCircleAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-snug font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Form Login */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Username atau Email */}
              <div>
                <label
                  htmlFor="identifier"
                  className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Email
                </label>
                <div className="relative group">
                  <LuUser
                    aria-hidden="true"
                    className="w-4 h-4 text-slate-400 group-focus-within:text-brand-primary transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    ref={identifierRef}
                    id="identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck="false"
                    enterKeyHint="next"
                    required
                    disabled={isLoading}
                    value={identifier}
                    onChange={handleIdentifierChange}
                    placeholder="nama@contoh.com"
                    className="w-full h-11 sm:h-12 pl-10 pr-10 rounded-xl border border-border-main bg-surface-card focus:bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary/15 disabled:bg-surface-muted disabled:cursor-not-allowed"
                  />
                  {identifier && !isLoading && (
                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier("");
                        setErrorMessage("");
                        identifierRef.current?.focus();
                      }}
                      aria-label="Hapus email"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      <LuX className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Kata Sandi */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs sm:text-sm font-semibold text-slate-700"
                  >
                    Kata Sandi
                  </label>
                  {capsLockOn && (
                    <span className="text-[11px] font-medium text-badge-warning-text bg-badge-warning-bg border border-badge-warning-border px-2 py-0.5 rounded-md">
                      Caps Lock aktif
                    </span>
                  )}
                </div>
                <div className="relative group">
                  <LuLock
                    aria-hidden="true"
                    className="w-4 h-4 text-slate-400 group-focus-within:text-brand-primary transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    ref={passwordRef}
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    required
                    disabled={isLoading}
                    value={password}
                    onChange={handlePasswordChange}
                    onKeyUp={handlePasswordKeyEvent}
                    onKeyDown={handlePasswordKeyEvent}
                    onBlur={() => setCapsLockOn(false)}
                    placeholder="Masukkan kata sandi"
                    className="w-full h-11 sm:h-12 pl-10 pr-11 rounded-xl border border-border-main bg-surface-card focus:bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary/15 disabled:bg-surface-muted disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-surface-muted transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                  >
                    {showPassword ? (
                      <LuEyeOff className="w-4 h-4" />
                    ) : (
                      <LuEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Tombol Masuk */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 sm:h-12 mt-3 rounded-xl bg-brand-primary hover:bg-brand-primary-hover active:bg-brand-dark active:scale-[0.99] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 shadow-sm shadow-brand-primary/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
              >
                {isLoading ? (
                  <>
                    <LuLoaderCircle className="w-4 h-4 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk</span>
                    <LuArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-400 pt-6">
        © {new Date().getFullYear()} Capcinku
      </footer>
    </div>
  );
}
