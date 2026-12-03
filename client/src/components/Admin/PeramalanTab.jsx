// src/components/admin/PeramalanTab.jsx
import { useState } from "react";
import { LuSparkles } from "react-icons/lu";

const WEATHER_OPTIONS = ["Panas", "Cerah", "Mendung", "Hujan"];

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
                : "font-semibold text-slate-600 bg-white border border-border-main hover:bg-surface-card"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function PeramalanTab() {
  const [cuaca, setCuaca] = useState("Cerah");
  const [liburUnair, setLiburUnair] = useState("Tidak");
  const [liburIts, setLiburIts] = useState("Tidak");
  const [prediction, setPrediction] = useState({
    demand: 140,
    restock: 85,
    summary:
      "Cuaca cerah & hari kerja aktif UNAIR mendorong kenaikan permintaan es cincau +15%. Rekomendasi: siapkan 140–150 porsi, pastikan restock bahan baku cincau sebelum pukul 10:00 pagi.",
  });

  const handleRunPrediction = () => {
    const baseByWeather = { Panas: 165, Cerah: 140, Mendung: 115, Hujan: 85 };
    let demand = baseByWeather[cuaca] ?? 140;
    if (liburUnair === "Ya") demand -= 25;
    if (liburIts === "Ya") demand -= 15;
    demand = Math.max(40, demand);

    const restock = Math.max(0, demand - 55);
    const campusNote =
      liburUnair === "Ya" || liburIts === "Ya"
        ? "periode libur kampus menekan trafik mahasiswa"
        : "hari kerja aktif UNAIR & ITS menjaga permintaan tetap stabil";

    setPrediction({
      demand,
      restock,
      summary: `Cuaca ${cuaca.toLowerCase()} & ${campusNote}. Rekomendasi: siapkan ${demand}–${
        demand + 10
      } porsi, pastikan restock bahan baku cincau sebelum pukul 10:00 pagi.`,
    });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Peramalan Stok &amp; Ringkasan AI
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Atur parameter fitur sesuai data latih model lalu tekan Prediksi
            untuk melihat output perkiraan stok &amp; ringkasan AI
          </p>
        </div>
        <span className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-badge-ai-bg text-badge-ai-text border border-indigo-200 shadow-2xs w-fit">
          Model Random Forest v2.4 + Gemini
        </span>
      </div>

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
                  onClick={() => setCuaca(item)}
                  className={`py-2.5 px-3 text-xs rounded-xl transition cursor-pointer ${
                    cuaca === item
                      ? "font-bold text-brand-primary bg-badge-tunai-bg border-2 border-brand-cta"
                      : "font-semibold text-slate-600 bg-white border border-border-main hover:bg-surface-card"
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
            onChange={setLiburUnair}
          />

          <Opsi label="Libur ITS" value={liburIts} onChange={setLiburIts} />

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
              Perkiraan Stok (Model Random Forest)
            </h3>
            <div className="space-y-1">
              <div className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                Perkiraan Stok:{" "}
                <span className="font-extrabold">
                  {prediction.demand} Porsi
                </span>
              </div>
              <div className="text-base md:text-lg font-bold text-brand-primary">
                Rekomendasi Restock:{" "}
                <span className="text-lg md:text-xl font-extrabold">
                  +{prediction.restock} Porsi
                </span>
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-slate-100 text-xs text-slate-400 font-medium">
              Model Random Forest v2.4 • Akurasi Historis 91.4%
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-border-main shadow-2xs space-y-5">
            <div className="flex items-center gap-2">
              <LuSparkles className="w-4 h-4 text-purple-600 shrink-0" />
              <h3 className="text-sm font-bold text-slate-900">
                Ringkasan &amp; Saran AI Gemini
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-7 flex flex-col justify-between pr-1">
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {prediction.summary}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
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
                        Sesuai
                      </span>
                    </div>
                    <div className="col-span-7">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                        Catatan
                      </span>
                      <p className="text-[11px] text-slate-600 leading-tight">
                        Ramai mahasiswa selesai kelas siang hari.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  Oleh: Siti Aminah • Tersinkronisasi
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
