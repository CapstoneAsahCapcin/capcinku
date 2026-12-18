import { useEffect, useMemo, useState } from "react";
import { LuCheck } from "react-icons/lu";
import HeaderHalaman from "../../components/HeaderHalaman";
import KartuStatistik, {
  GridKartuStatistik,
} from "../../components/KartuStatistik";
import { useToast } from "../../hooks/useToast";

const SHIFT_TRX_KEY = "capcinku.shift-transactions.v1";
const FORECAST_KEY = "capcinku.forecast.v1";
const FEEDBACK_KEY = "capcinku.forecast-feedback.v1";

function getLocalTodayStr() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function readActualSoldGram() {
  try {
    const todayStr = getLocalTodayStr();
    const raw = localStorage.getItem(SHIFT_TRX_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return 0;
    return parsed
      .filter((trx) => trx.date === todayStr)
      .reduce((sum, trx) => sum + (Number(trx.totalGram) || 0), 0);
  } catch {
    return 0;
  }
}

function readTargetAiGram() {
  try {
    const raw = localStorage.getItem(FORECAST_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Number(parsed?.prediction?.demandGram) || 0;
  } catch {
    return 0;
  }
}

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

const STATUS_OPTIONS = [
  { value: "Sesuai", desc: "Pas dengan penjualan" },
  { value: "Kurang", desc: "Stok cepat habis" },
  { value: "Sisa Banyak", desc: "Banyak stok tersisa" },
];

export default function FeedbackRamalan({ currentUser }) {
  const { showToast } = useToast();
  const [targetAiGram, setTargetAiGram] = useState(readTargetAiGram);
  const [actualSoldGram, setActualSoldGram] = useState(readActualSoldGram);
  const [status, setStatus] = useState("Sesuai");
  const [note, setNote] = useState("");

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === SHIFT_TRX_KEY || e.key === null) {
        setActualSoldGram(readActualSoldGram());
      }
      if (e.key === FORECAST_KEY || e.key === null) {
        setTargetAiGram(readTargetAiGram());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const diffGram = useMemo(
    () => actualSoldGram - targetAiGram,
    [actualSoldGram, targetAiGram],
  );
  const isNoteValid = note.trim().length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isNoteValid) return;

    try {
      const raw = localStorage.getItem(FEEDBACK_KEY);
      const existing = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(existing) ? existing : [];
      const newEntry = {
        status,
        note: note.trim(),
        author: currentUser?.userName || "Karyawan",
        date: getLocalTodayStr(),
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify([...list, newEntry]));
      setNote("");
      showToast("Feedback berhasil disimpan.");
    } catch {
      showToast("Gagal menyimpan feedback.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <HeaderHalaman
        title="Feedback Ramalan Penjualan"
        subtitle="Bantu evaluasi kesesuaian prediksi stok dengan kondisi lapangan hari ini."
      />

      {/* Perbandingan Target AI vs Realisasi Gram */}
      <GridKartuStatistik cols={2}>
        <KartuStatistik
          title="Target Prediksi AI"
          value={targetAiGram > 0 ? formatGram(targetAiGram) : "Belum diatur"}
          subtitle="Bahan Baku Utama: Cincau"
        />
        <KartuStatistik
          title="Realisasi Terjual Saat Ini"
          value={formatGram(actualSoldGram)}
          valueColor="text-brand-primary"
          subtitle={
            targetAiGram <= 0
              ? "Tercatat dari transaksi kasir hari ini"
              : diffGram >= 0
                ? `+${formatGram(diffGram)} di atas target`
                : `${formatGram(Math.abs(diffGram))} di bawah target`
          }
          subColor={
            targetAiGram <= 0
              ? "text-slate-500"
              : diffGram >= 0
                ? "text-badge-tunai-text"
                : "text-badge-warning-text"
          }
        />
      </GridKartuStatistik>

      {/* Card Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-4 sm:p-6 border border-border-main shadow-2xs space-y-5 sm:space-y-6"
      >
        <div className="pb-4 border-b border-border-main">
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            Evaluasi &amp; Catatan Lapangan
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih kesesuaian prediksi stok dan tulis kondisi cuaca atau
            keramaian hari ini.
          </p>
        </div>

        {/* Pilihan Evaluasi */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold text-slate-800">
            Status Evaluasi Prediksi
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
            {STATUS_OPTIONS.map((opt) => {
              const isActive = status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={`p-3.5 rounded-xl text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                    isActive
                      ? "bg-badge-tunai-bg/50 text-brand-primary border-2 border-brand-primary"
                      : "bg-surface-card/60 text-slate-700 border border-border-main hover:bg-surface-card-hover"
                  }`}
                >
                  <div>
                    <span className="text-xs sm:text-sm font-extrabold block">
                      {opt.value}
                    </span>
                    <span
                      className={`text-[11px] block mt-0.5 ${
                        isActive
                          ? "text-brand-primary/80 font-medium"
                          : "text-slate-400"
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </div>

                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isActive
                        ? "border-brand-primary bg-brand-primary text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {isActive && <LuCheck className="w-2.5 h-2.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Catatan Kendala */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="feedback-note-input"
              className="text-xs font-bold text-slate-800"
            >
              Catatan Kendala / Situasi Lapangan
            </label>
            {note.length > 0 && (
              <button
                type="button"
                onClick={() => setNote("")}
                className="text-[11px] font-semibold text-slate-400 hover:text-danger-primary cursor-pointer"
              >
                Hapus
              </button>
            )}
          </div>

          <textarea
            id="feedback-note-input"
            rows={4}
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tulis kondisi cuaca, keramaian, dan kendala stok hari ini..."
            className="w-full p-3.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 bg-white border border-border-main rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary leading-relaxed"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button
            type="submit"
            disabled={!isNoteValid}
            className="w-full sm:w-auto sm:min-w-48 py-3 px-6 rounded-xl text-xs sm:text-sm font-bold text-white bg-brand-primary hover:bg-brand-primary-hover transition shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Kirim Feedback
          </button>
        </div>
      </form>
    </div>
  );
}
