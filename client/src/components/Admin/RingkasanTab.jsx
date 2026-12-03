// src/components/admin/RingkasanTab.jsx
import { LuTriangleAlert, LuArrowRight } from "react-icons/lu";

function KartuRingkasan({
  title,
  value,
  valueColor = "text-brand-primary",
  children,
}) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-border-main shadow-2xs flex flex-col justify-between hover:shadow-sm transition">
      <div>
        <p className="text-xs font-semibold text-slate-500">{title}</p>
        <h3 className={`text-2xl font-extrabold mt-2 ${valueColor}`}>
          {value}
        </h3>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

function KartuPembayaran({
  title,
  amount,
  description,
  amountColor = "text-slate-900",
}) {
  return (
    <div className="p-4 rounded-xl border border-border-main bg-surface-card">
      <span className="text-xs font-medium text-slate-500 block mb-1">
        {title}
      </span>
      <span className={`text-xl font-extrabold block ${amountColor}`}>
        {amount}
      </span>
      <span className="text-xs text-slate-400 mt-1 block">{description}</span>
    </div>
  );
}

function TombolAksi({ label, onClick, variant = "primary" }) {
  const variants = {
    primary: "bg-brand-mint hover:bg-brand-mint-hover text-brand-primary",
    secondary: "bg-surface-muted hover:bg-slate-200 text-slate-800",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${variants[variant]}`}
    >
      <span>{label}</span>
      <LuArrowRight className="w-4 h-4" />
    </button>
  );
}

export default function RingkasanTab({ totalActiveStock, onTabChange }) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Ringkasan Keuangan &amp; Stok Hari Ini
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau performa omzet harian, realisasi target penjualan, dan status
            kas laci
          </p>
        </div>
        <span className="inline-flex items-center px-4 py-2 rounded-xl border border-border-main bg-white text-xs font-semibold text-slate-700 shadow-2xs w-fit">
          Update Real-Time dari Kasir
        </span>
      </div>

      {/* Kartu Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KartuRingkasan title="Total Omzet" value="Rp 1.450.000">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-badge-tunai-bg text-badge-tunai-text">
              +12%
            </span>
            <span className="text-xs text-slate-500">vs kemarin</span>
          </div>
        </KartuRingkasan>

        <KartuRingkasan title="Porsi Terjual" value="161 Porsi">
          <p className="text-xs text-slate-500 font-medium">
            Target 140 porsi tercapai
          </p>
        </KartuRingkasan>

        <KartuRingkasan
          title="Sisa Stok Aktif"
          value={`${totalActiveStock} Porsi`}
          valueColor="text-amber-600"
        >
          <div className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold bg-badge-warning-bg text-badge-warning-text border border-amber-200 gap-1.5">
            <LuTriangleAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Kedaluwarsa 2 Hari (Perlu Restock)</span>
          </div>
        </KartuRingkasan>

        <KartuRingkasan
          title="Selisih Kas"
          value="Rp 0"
          valueColor="text-slate-900"
        >
          <div className="flex items-center flex-wrap gap-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-badge-tunai-bg text-badge-tunai-text">
              Sesuai
            </span>
            <span className="text-xs text-slate-500">
              (Kas Aktual Rp 650.000)
            </span>
          </div>
        </KartuRingkasan>
      </div>

      {/* Lower Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-border-main shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-slate-900 text-sm sm:text-base">
              Komposisi Pembayaran Hari Ini
            </h4>
            <span className="text-xs text-slate-400 font-medium">
              Total 42 Transaksi
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KartuPembayaran
              title="Pembayaran Tunai"
              amount="Rp 650.000"
              description="Tersimpan di laci kasir outlet"
            />
            <KartuPembayaran
              title="Pembayaran QRIS"
              amount="Rp 800.000"
              amountColor="text-badge-qris-text"
              description="Masuk langsung ke rekening usaha"
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-border-main shadow-2xs flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-900 text-sm sm:text-base">
              Tindakan Cepat Admin
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Lanjutkan ke simulasi peramalan besok atau kelola mutasi stok
              bahan baku.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <TombolAksi
              label="Buka Peramalan AI"
              onClick={() => onTabChange?.("peramalan")}
            />
            <TombolAksi
              label="Kelola Stok Produk"
              variant="secondary"
              onClick={() => onTabChange?.("stok")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
