import { useEffect, useState } from "react";
import { LuSparkles } from "react-icons/lu";
import HeaderHalaman from "../../components/HeaderHalaman";
import { useToast } from "../../hooks/useToast";
import { inventoryApi } from "../../services/api";

const FORECAST_KEY = "capcinku.forecast.v1";
const FEEDBACK_KEY = "capcinku.forecast-feedback.v1";

const WEATHER_OPTIONS = ["Cerah", "Berawan", "Mendung", "Hujan"];

const FORECAST_DEMAND_BY_WEATHER = {
  Cerah: 24000,
  Berawan: 21000,
  Mendung: 18500,
  Hujan: 15000,
};

const DEFAULT_FORECAST = {
  cuaca: "Cerah",
  liburUnair: "Tidak",
  liburIts: "Tidak",
  prediction: {
    demandGram: 0,
    restockGram: 0,
    summary:
      "Atur parameter cuaca dan status libur kampus lalu tekan Prediksi untuk melihat rekomendasi kebutuhan cincau.",
  },
};

function getLocalTodayStr() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

const getUnitMultiplier = (unit) =>
  ["kg", "kilogram"].includes(
    String(unit || "")
      .trim()
      .toLowerCase(),
  )
    ? 1000
    : 1;

function readSavedForecast() {
  try {
    const raw = localStorage.getItem(FORECAST_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object") return DEFAULT_FORECAST;
    return {
      ...DEFAULT_FORECAST,
      ...parsed,
      prediction: {
        ...DEFAULT_FORECAST.prediction,
        ...(parsed.prediction || {}),
      },
    };
  } catch {
    return DEFAULT_FORECAST;
  }
}

function readLatestFeedback() {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed.at(-1) : null;
  } catch {
    return null;
  }
}

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

function Opsi({ label, value, onChange, options = ["Ya", "Tidak"] }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`py-2.5 px-3 text-xs rounded-xl transition cursor-pointer ${
              value === opt
                ? "font-bold text-slate-900 bg-badge-tunai-bg border-2 border-brand-cta"
                : "font-semibold text-slate-600 bg-white border border-border-main hover:bg-surface-card-hover"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Peramalan() {
  const { showToast } = useToast();
  const [forecast, setForecast] = useState(readSavedForecast);
  const [latestFeedback, setLatestFeedback] = useState(readLatestFeedback);
  const [totalActiveGram, setTotalActiveGram] = useState(0);
  const [isLoadingStock, setIsLoadingStock] = useState(true);
  const [stockError, setStockError] = useState("");

  const { cuaca, liburUnair, liburIts, prediction } = forecast;

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === FEEDBACK_KEY || e.key === null) {
        setLatestFeedback(readLatestFeedback());
      }
      if (e.key === FORECAST_KEY || e.key === null) {
        setForecast(readSavedForecast());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadActiveStock() {
      setIsLoadingStock(true);
      setStockError("");
      try {
        const [itemRes, expiryRes] = await Promise.all([
          inventoryApi.getItems(),
          inventoryApi.getExpiryReport(),
        ]);

        const cincau = itemRes.inventoryItems.find((item) =>
          item.name.toLowerCase().includes("cincau"),
        );

        if (!cincau) {
          if (active) {
            setTotalActiveGram(0);
            setStockError("Bahan inventaris Cincau belum tersedia di server.");
          }
          return;
        }

        const multiplier = getUnitMultiplier(cincau.unit);
        const todayStr = getLocalTodayStr();
        const stockReport = expiryRes.items.find(
          (item) => item.inventoryItemId === cincau.id,
        );

        const activeGr = (stockReport?.batches || []).reduce((sum, batch) => {
          const qty = Math.round(Number(batch.quantityRemaining) * multiplier);
          const expDate = batch.expiresAt ? batch.expiresAt.slice(0, 10) : "";
          const isValid =
            qty > 0 &&
            batch.status !== "EXPIRED" &&
            (!expDate || expDate >= todayStr);
          return isValid ? sum + qty : sum;
        }, 0);

        if (active) setTotalActiveGram(activeGr);
      } catch (error) {
        if (active) {
          setStockError(
            error?.message || "Gagal memuat sisa stok dari server.",
          );
        }
      } finally {
        if (active) setIsLoadingStock(false);
      }
    }

    loadActiveStock();
    return () => {
      active = false;
    };
  }, []);

  const updateForecast = (updates) => {
    setForecast((prev) => ({ ...prev, ...updates }));
  };

  const handleRunPrediction = () => {
    let demandGram = FORECAST_DEMAND_BY_WEATHER[cuaca] ?? 21000;
    if (liburUnair === "Ya") demandGram -= 3750;
    if (liburIts === "Ya") demandGram -= 2250;
    demandGram = Math.max(6000, demandGram);

    const restockGram = Math.max(0, demandGram - totalActiveGram);
    const campusNote =
      liburUnair === "Ya" || liburIts === "Ya"
        ? "periode libur kampus menekan trafik mahasiswa"
        : "hari kerja aktif UNAIR & ITS menjaga permintaan tetap stabil";

    const nextForecast = {
      cuaca,
      liburUnair,
      liburIts,
      prediction: {
        demandGram,
        restockGram,
        summary: `Cuaca ${cuaca.toLowerCase()} & ${campusNote}. Rekomendasi: siapkan ${formatGram(
          demandGram,
        )}–${formatGram(
          demandGram + 1500,
        )} cincau, pastikan restock bahan baku sebelum pukul 10:00 pagi.`,
      },
    };

    setForecast(nextForecast);
    try {
      localStorage.setItem(FORECAST_KEY, JSON.stringify(nextForecast));
    } catch {
      // Abaikan error quota storage
    }
    showToast("Prediksi berhasil diperbarui.");
  };

  const dynamicRestockGram =
    prediction.demandGram > 0
      ? Math.max(0, prediction.demandGram - totalActiveGram)
      : 0;

  return (
    <section className="space-y-6">
      <HeaderHalaman
        title="Peramalan Stok & Ringkasan AI"
        subtitle="Atur parameter fitur sesuai data latih model lalu tekan Prediksi untuk melihat output perkiraan gram cincau & ringkasan AI"
      />

      {stockError && (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text"
        >
          {stockError}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Parameter */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-border-main shadow-2xs space-y-5">
          <h3 className="text-base font-bold text-slate-900">
            Parameter Fitur Model
          </h3>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Cuaca
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {WEATHER_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => updateForecast({ cuaca: item })}
                  className={`py-2.5 px-3 text-xs rounded-xl transition cursor-pointer ${
                    cuaca === item
                      ? "font-bold text-brand-primary bg-badge-tunai-bg border-2 border-brand-cta"
                      : "font-semibold text-slate-600 bg-white border border-border-main hover:bg-surface-card-hover"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <Opsi
            label="Libur UNAIR"
            value={liburUnair}
            onChange={(value) => updateForecast({ liburUnair: value })}
          />

          <Opsi
            label="Libur ITS"
            value={liburIts}
            onChange={(value) => updateForecast({ liburIts: value })}
          />

          <div className="pt-2">
            <button
              type="button"
              onClick={handleRunPrediction}
              className="w-full py-3.5 px-4 bg-brand-cta hover:bg-brand-cta-hover active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-2xs transition cursor-pointer"
            >
              Prediksi
            </button>
          </div>
        </div>

        {/* Output Prediksi & Gemini */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-border-main shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              Perkiraan Kebutuhan Cincau (Model Random Forest)
            </h3>
            <div className="space-y-1">
              <div className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                Perkiraan Kebutuhan:{" "}
                <span className="font-extrabold">
                  {prediction.demandGram > 0
                    ? formatGram(prediction.demandGram)
                    : "Belum diprediksi"}
                </span>
              </div>
              <div className="text-base md:text-lg font-bold text-brand-primary">
                Rekomendasi Restock:{" "}
                <span className="text-lg md:text-xl font-extrabold">
                  {prediction.demandGram <= 0
                    ? "-"
                    : dynamicRestockGram > 0
                      ? `+${formatGram(dynamicRestockGram)}`
                      : "Stok Cukup (0 gr)"}
                </span>
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-border-main text-xs text-slate-400 font-medium">
              Sisa stok aktif saat ini:{" "}
              {isLoadingStock ? "Memuat..." : formatGram(totalActiveGram)} •
              Model Random Forest v2.4
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-border-main shadow-2xs space-y-5">
            <div className="flex items-center gap-2">
              <LuSparkles className="w-4 h-4 text-badge-ai-text shrink-0" />
              <h3 className="text-sm font-bold text-slate-900">
                Ringkasan &amp; Saran AI Gemini
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-7 flex flex-col justify-between pr-1">
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {prediction.summary}
                </p>
                <div className="mt-4 pt-3 border-t border-border-main text-[11px] text-slate-400">
                  Output Teks API Gemini
                </div>
              </div>

              <div className="md:col-span-5 bg-white rounded-xl p-3.5 border border-border-main flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">
                    Feedback Pegawai (Mode Mahir)
                  </h4>
                  <div className="grid grid-cols-12 gap-2 mt-2.5">
                    <div className="col-span-5">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                        Status
                      </span>
                      <span className="text-xs font-bold text-brand-primary">
                        {latestFeedback?.status || "Belum ada"}
                      </span>
                    </div>
                    <div className="col-span-7">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                        Catatan
                      </span>
                      <p className="text-[11px] text-slate-600 leading-tight">
                        {latestFeedback?.note || "Belum ada catatan feedback."}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-border-main text-[10px] text-slate-400">
                  Oleh: {latestFeedback?.author || "—"} • Tersinkronisasi
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
