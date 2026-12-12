import { useEffect, useState, useMemo } from "react";
import {
  LuTriangleAlert,
  LuWallet,
  LuShoppingBag,
  LuPackage,
  LuBanknote,
  LuQrCode,
} from "react-icons/lu";

import HeaderHalaman from "../../components/HeaderHalaman";
import KartuStatistik, {
  GridKartuStatistik,
} from "../../components/KartuStatistik";
import Tabel, { Td } from "../../components/Tabel";
import FilterSearch from "../../components/FilterSearch";
import { inventoryApi } from "../../services/api";

const SHIFT_TRX_KEY = "capcinku.shift-transactions.v1";
const SHIFT_RECAP_KEY = "capcinku.shift-recap.v1";
const FORECAST_KEY = "capcinku.forecast.v1";

function getLocalDateStr(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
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

function readPaymentSummary() {
  try {
    const todayStr = getLocalDateStr();
    const raw = localStorage.getItem(SHIFT_TRX_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const todayTrx = Array.isArray(parsed)
      ? parsed.filter((trx) => trx.date === todayStr)
      : [];

    let cash = 0;
    let qris = 0;
    for (const trx of todayTrx) {
      const total = Number(trx.total) || 0;
      if (trx.method === "QRIS") qris += total;
      else cash += total;
    }

    return { cash, qris, transactionCount: todayTrx.length };
  } catch {
    return { cash: 0, qris: 0, transactionCount: 0 };
  }
}

function readTargetSoldGram() {
  try {
    const raw = localStorage.getItem(FORECAST_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Number(parsed?.prediction?.demandGram) || 0;
  } catch {
    return 0;
  }
}

function readRekapList(paymentSummary) {
  try {
    const raw = localStorage.getItem(SHIFT_RECAP_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed) return [];

    const items = Array.isArray(parsed) ? parsed : [parsed];
    return items.map((recap, idx) => {
      const tanggal = recap.date
        ? new Intl.DateTimeFormat("id-ID", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(new Date(`${recap.date}T00:00:00`))
        : "-";

      return {
        id: recap.transactionId || idx + 1,
        tanggal,
        kasSistem:
          Number(recap.recordedCashPayment ?? paymentSummary.cash) || 0,
        kasFisik: Number(recap.actualCash) || 0,
        qris: Number(recap.recordedCashlessPayment ?? paymentSummary.qris) || 0,
        catatan: recap.note || "",
      };
    });
  } catch {
    return [];
  }
}

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

const REKAP_UANG_HEADERS = [
  "Tanggal",
  "Kas Sistem",
  "Kas Fisik Laci",
  "Selisih",
  "QRIS",
  "Total Omzet",
  "Catatan Shift",
];

function KartuPembayaran({
  title,
  amount,
  count,
  percentage = 0,
  description,
  icon,
  amountColor = "text-slate-900",
  badgeClass = "bg-badge-tunai-bg text-badge-tunai-text",
  barColor = "bg-brand-primary",
}) {
  return (
    <div className="p-4 sm:p-5 rounded-xl border border-border-main bg-surface-card flex flex-col justify-between gap-3 min-w-0 h-full">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {icon && (
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${badgeClass}`}
              >
                {icon}
              </span>
            )}
            <span className="text-xs font-bold text-slate-700 truncate">
              {title}
            </span>
          </div>

          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${badgeClass}`}
          >
            {percentage}%
          </span>
        </div>

        <strong
          className={`text-lg sm:text-xl font-extrabold block tracking-tight tabular-nums wrap-break-word ${amountColor}`}
        >
          {amount}
        </strong>

        <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          />
        </div>
      </div>

      <div className="pt-2 border-t border-border-main/60 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
        <span className="text-slate-500 leading-snug">{description}</span>
        {typeof count === "number" && (
          <span className="font-bold text-slate-700 shrink-0">{count} trk</span>
        )}
      </div>
    </div>
  );
}

export default function Ringkasan() {
  const [totalActiveGram, setTotalActiveGram] = useState(0);
  const [yesterdayStockGram, setYesterdayStockGram] = useState(0);
  const [totalSoldGram, setTotalSoldGram] = useState(0);
  const [growthPercent, setGrowthPercent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [paymentSummary, setPaymentSummary] = useState(readPaymentSummary);
  const [targetSoldGram, setTargetSoldGram] = useState(readTargetSoldGram);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === SHIFT_TRX_KEY || e.key === null) {
        setPaymentSummary(readPaymentSummary());
      }
      if (e.key === FORECAST_KEY || e.key === null) {
        setTargetSoldGram(readTargetSoldGram());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSummary() {
      setIsLoading(true);
      setLoadError("");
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
            setLoadError("Bahan inventaris Cincau belum tersedia di server.");
          }
          return;
        }

        const multiplier = getUnitMultiplier(cincau.unit);
        const movementRes = await inventoryApi.getMovements({
          inventoryItemId: cincau.id,
          limit: 200,
        });

        const todayStr = getLocalDateStr();
        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterdayStr = getLocalDateStr(yesterdayDate);

        const stockReport = expiryRes.items.find(
          (item) => item.inventoryItemId === cincau.id,
        );

        let activeGr = 0;
        let yesterdayGr = 0;
        for (const batch of stockReport?.batches || []) {
          const qty = Math.round(Number(batch.quantityRemaining) * multiplier);
          const entryDate = getLocalDateStr(new Date(batch.receivedAt));
          const expDate = batch.expiresAt ? batch.expiresAt.slice(0, 10) : "";
          const isValid =
            qty > 0 &&
            batch.status !== "EXPIRED" &&
            (!expDate || expDate >= todayStr);

          if (isValid) {
            activeGr += qty;
            if (entryDate < todayStr) yesterdayGr += qty;
          }
        }

        let soldToday = 0;
        let soldYesterday = 0;
        for (const mov of movementRes.movements) {
          if (mov.type !== "SALE") continue;
          const movDate = getLocalDateStr(new Date(mov.createdAt));
          const qty = Math.round(Math.abs(Number(mov.quantity)) * multiplier);
          if (movDate === todayStr) soldToday += qty;
          else if (movDate === yesterdayStr) soldYesterday += qty;
        }

        const growth =
          soldYesterday > 0
            ? Math.round(((soldToday - soldYesterday) / soldYesterday) * 100)
            : null;

        if (active) {
          setTotalActiveGram(activeGr);
          setYesterdayStockGram(yesterdayGr);
          setTotalSoldGram(soldToday);
          setGrowthPercent(growth);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error?.message || "Gagal memuat ringkasan stok dari server.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  const rekapUangList = useMemo(
    () => readRekapList(paymentSummary),
    [paymentSummary],
  );

  const totalOmzet = paymentSummary.cash + paymentSummary.qris;
  const cashPercent = totalOmzet
    ? Math.round((paymentSummary.cash / totalOmzet) * 100)
    : 0;
  const qrisPercent = totalOmzet ? 100 - cashPercent : 0;

  const isLowStock = totalActiveGram <= 5000;
  const isTargetReached = targetSoldGram > 0 && totalSoldGram >= targetSoldGram;

  const filteredRekap = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rekapUangList.filter((item) => {
      const diff = item.kasFisik - item.kasSistem;
      const matchStatus =
        filterStatus === "all" ||
        (filterStatus === "sesuai" && diff === 0) ||
        (filterStatus === "selisih" && diff !== 0);

      const matchSearch =
        !q ||
        item.tanggal.toLowerCase().includes(q) ||
        (item.catatan || "").toLowerCase().includes(q);

      return matchStatus && matchSearch;
    });
  }, [rekapUangList, search, filterStatus]);

  const renderSelisihBadge = (diff) => {
    if (diff === 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-badge-tunai-bg text-badge-tunai-text">
          Rp 0 (Sesuai)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-danger-primary/10 text-danger-primary">
        {diff > 0 ? `+${formatRupiah(diff)}` : formatRupiah(diff)}
      </span>
    );
  };

  return (
    <section className="space-y-6">
      <HeaderHalaman
        title="Ringkasan Keuangan & Stok Hari Ini"
        subtitle="Pantau performa omzet harian, realisasi pemakaian gram cincau, dan status kas laci"
      />

      {loadError && (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text"
        >
          {loadError}
        </p>
      )}

      {isLoading && (
        <p className="text-sm text-slate-500">
          Memuat ringkasan dari server...
        </p>
      )}

      {/* Kartu Ringkasan */}
      <GridKartuStatistik cols={3}>
        <KartuStatistik
          title="Total Omzet"
          value={formatRupiah(totalOmzet)}
          valueColor="text-brand-primary"
          icon={<LuWallet className="w-4 h-4" />}
        >
          {growthPercent !== null ? (
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${
                  growthPercent >= 0
                    ? "bg-badge-tunai-bg text-badge-tunai-text"
                    : "bg-danger-primary/10 text-danger-primary"
                }`}
              >
                {growthPercent >= 0
                  ? `+${growthPercent}%`
                  : `${growthPercent}%`}
              </span>
              <span className="text-xs text-slate-500">vs kemarin</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500">
              {paymentSummary.transactionCount} transaksi hari ini
            </span>
          )}
        </KartuStatistik>

        <KartuStatistik
          title="Cincau Terjual"
          value={formatGram(totalSoldGram)}
          valueColor="text-brand-primary"
          icon={<LuShoppingBag className="w-4 h-4" />}
          subtitle={
            targetSoldGram <= 0
              ? "Tercatat dari mutasi penjualan server"
              : isTargetReached
                ? `Target ${formatGram(targetSoldGram)} tercapai`
                : `Target harian ${formatGram(targetSoldGram)}`
          }
          subColor="text-slate-500"
        />

        <KartuStatistik
          title="Sisa Stok Aktif"
          value={formatGram(totalActiveGram)}
          valueColor={
            isLowStock ? "text-badge-warning-text" : "text-brand-primary"
          }
          icon={<LuPackage className="w-4 h-4" />}
        >
          {yesterdayStockGram > 0 ? (
            <div className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold bg-badge-warning-bg text-badge-warning-text border border-badge-warning-border gap-1.5">
              <LuTriangleAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{formatGram(yesterdayStockGram)} sisa kemarin</span>
            </div>
          ) : (
            <p className="text-xs text-slate-500 font-medium">
              Semua stok masuk hari ini
            </p>
          )}
        </KartuStatistik>
      </GridKartuStatistik>

      {/* Komposisi Pembayaran */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-border-main shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h4 className="font-bold text-slate-900 text-sm sm:text-base">
              Komposisi Pembayaran Hari Ini
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Perbandingan uang fisik di laci kasir dan saldo masuk rekening
              QRIS
            </p>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-surface-card border border-border-main text-xs text-slate-700 font-bold w-fit">
            Total {paymentSummary.transactionCount} Transaksi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          <KartuPembayaran
            title="Pembayaran Tunai"
            amount={formatRupiah(paymentSummary.cash)}
            count={Math.round(
              paymentSummary.transactionCount * (cashPercent / 100),
            )}
            percentage={cashPercent}
            description="Tersimpan di laci kasir"
            icon={<LuBanknote className="w-4 h-4" />}
            badgeClass="bg-badge-tunai-bg text-badge-tunai-text"
            barColor="bg-brand-primary"
          />
          <KartuPembayaran
            title="Pembayaran QRIS"
            amount={formatRupiah(paymentSummary.qris)}
            count={
              paymentSummary.transactionCount -
              Math.round(paymentSummary.transactionCount * (cashPercent / 100))
            }
            percentage={qrisPercent}
            amountColor="text-badge-qris-text"
            description="Masuk rekening usaha"
            icon={<LuQrCode className="w-4 h-4" />}
            badgeClass="bg-badge-qris-bg text-badge-qris-text"
            barColor="bg-badge-qris-text"
          />
        </div>
      </div>

      {/* Tabel Rekap Setoran & Keuangan Harian */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-border-main shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border-main">
          <div>
            <h4 className="font-bold text-slate-900 text-sm sm:text-base">
              Rekap Keuangan &amp; Tutup Kasir Harian
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Riwayat perbandingan kas tunai sistem, kas fisik laci, dan
              pemasukan QRIS
            </p>
          </div>

          <div className="w-full lg:w-auto">
            <FilterSearch
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Cari tanggal atau catatan..."
              filters={[
                {
                  key: "status",
                  value: filterStatus,
                  onChange: setFilterStatus,
                  options: [
                    { value: "all", label: "Semua Status" },
                    { value: "sesuai", label: "Sesuai Sistem" },
                    { value: "selisih", label: "Ada Selisih" },
                  ],
                },
              ]}
            />
          </div>
        </div>

        <Tabel
          headers={REKAP_UANG_HEADERS}
          data={filteredRekap}
          emptyMessage="Belum ada data rekap tutup kasir."
          mobileCard={(item) => {
            const diff = item.kasFisik - item.kasSistem;
            const totalOmzet = item.kasSistem + item.qris;
            return {
              topLeft: {
                label: "Tanggal",
                value: item.tanggal,
              },
              topRight: {
                label: "Status Kas",
                value: renderSelisihBadge(diff),
              },
              bottomLeft: {
                label: "Total Omzet",
                value: formatRupiah(totalOmzet),
                valueClass: "text-brand-primary",
              },
              details: [
                {
                  label: "Kas Sistem / Fisik",
                  value: `${formatRupiah(item.kasSistem)} / ${formatRupiah(item.kasFisik)}`,
                },
                { label: "QRIS", value: formatRupiah(item.qris) },
                { label: "Catatan", value: item.catatan || "-" },
              ],
            };
          }}
          renderRow={(item) => {
            const diff = item.kasFisik - item.kasSistem;
            const totalOmzet = item.kasSistem + item.qris;
            return (
              <tr key={item.id}>
                <Td className="font-semibold text-slate-900 text-xs whitespace-nowrap">
                  {item.tanggal}
                </Td>
                <Td className="text-slate-700 text-xs whitespace-nowrap">
                  {formatRupiah(item.kasSistem)}
                </Td>
                <Td className="font-semibold text-slate-900 text-xs whitespace-nowrap">
                  {formatRupiah(item.kasFisik)}
                </Td>
                <Td className="whitespace-nowrap">
                  {renderSelisihBadge(diff)}
                </Td>
                <Td className="text-badge-qris-text font-semibold text-xs whitespace-nowrap">
                  {formatRupiah(item.qris)}
                </Td>
                <Td className="font-extrabold text-brand-primary text-xs whitespace-nowrap">
                  {formatRupiah(totalOmzet)}
                </Td>
                <Td className="text-slate-500 text-xs max-w-xs truncate">
                  {item.catatan || "-"}
                </Td>
              </tr>
            );
          }}
        />
      </div>
    </section>
  );
}
