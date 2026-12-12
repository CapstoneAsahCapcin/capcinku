import { useState, useMemo } from "react";
import {
  LuPlus,
  LuPencil,
  LuTrash2,
  LuRotateCcw,
  LuLayers,
  LuPackage,
} from "react-icons/lu";
import SectionHeader from "../../components/HeaderHalaman";
import TombolInput from "../../components/Admin/TombolInput";
import FilterSearch from "../../components/FilterSearch";
import Tabel, { Td } from "../../components/Tabel";
import TambahStokModal from "../../components/Admin/TambahStokModal";
import ProdukModal from "../../components/Admin/ProdukModal";
import EditStokModal from "../../components/Admin/EditStokModal";
import HapusStokModal from "../../components/Admin/HapusStokModal";
import KartuStatistik, {
  GridKartuStatistik,
} from "../../components/KartuStatistik";
import { useToast } from "../../hooks/useToast";
import {
  MOCK_TODAY,
  SHELF_LIFE_DAYS,
  useMockData,
} from "../../services/datamock";

const TODAY_STR = MOCK_TODAY;

const addDays = (dateStr, days) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
};

const diffDays = (fromStr, toStr) => {
  const [y1, m1, d1] = fromStr.split("-").map(Number);
  const [y2, m2, d2] = toStr.split("-").map(Number);
  return Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000,
  );
};

const formatDateID = (dateStr) => {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
};

const getRelativeDayLabel = (entryDate, todayStr) => {
  const daysAgo = diffDays(entryDate, todayStr);
  if (daysAgo <= 0) return "Hari Ini";
  if (daysAgo === 1) return "Kemarin";
  return `${daysAgo} Hari Lalu`;
};

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

const MENU_HEADERS = [
  "ID",
  "Nama Menu",
  "Ukuran",
  "Takaran",
  "Harga Kasir",
  "Status",
  "Aksi",
];

export default function Stok() {
  const { data, updateData } = useMockData();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("stok");
  const products = data.products;
  const cincauStocks = data.stocks;

  const [tambahStokOpen, setTambahStokOpen] = useState(false);
  const [produkModal, setProdukModal] = useState({
    open: false,
    product: null,
  });
  const [editModal, setEditModal] = useState({
    open: false,
    stockItem: null,
  });
  const [hapusModal, setHapusModal] = useState({
    open: false,
    stockItem: null,
  });

  const [filterKondisi, setFilterKondisi] = useState("all");
  const [filterSize, setFilterSize] = useState("all");
  const [filterMenuStatus, setFilterMenuStatus] = useState("all");
  const [search, setSearch] = useState("");

  const isDiscardedView = filterKondisi === "discarded";

  const handleSwitchTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
  };

  const enrichedStocks = useMemo(() => {
    return [...cincauStocks]
      .sort(
        (a, b) =>
          b.entryDate.localeCompare(a.entryDate) || b.id.localeCompare(a.id),
      )
      .map((s) => {
        const daysLeft = diffDays(TODAY_STR, s.expDate);
        const condition =
          daysLeft < 0
            ? "expired"
            : s.entryDate < TODAY_STR
              ? "yesterday"
              : "today";

        return {
          ...s,
          relativeDay: getRelativeDayLabel(s.entryDate, TODAY_STR),
          daysLeft,
          condition,
        };
      });
  }, [cincauStocks]);

  const totalValidGram = useMemo(() => {
    return enrichedStocks
      .filter((s) => s.remainingQty > 0 && s.condition !== "expired")
      .reduce((sum, s) => sum + s.remainingQty, 0);
  }, [enrichedStocks]);

  const totalExpiredGram = useMemo(() => {
    return enrichedStocks
      .filter((s) => s.remainingQty > 0 && s.condition === "expired")
      .reduce((sum, s) => sum + s.remainingQty, 0);
  }, [enrichedStocks]);

  const keyword = search.trim().toLowerCase();

  const filteredStocks = enrichedStocks.filter((item) => {
    if (isDiscardedView) {
      if ((item.discardedQty || 0) <= 0) return false;
    } else {
      if (item.remainingQty <= 0) return false;
      if (filterKondisi !== "all" && item.condition !== filterKondisi) {
        return false;
      }
    }

    const activeQty = isDiscardedView ? item.discardedQty : item.remainingQty;
    const activeNote = isDiscardedView ? item.discardReason : item.note;

    return (
      !keyword ||
      [
        item.relativeDay,
        formatDateID(item.entryDate),
        formatDateID(item.expDate),
        `${activeQty} gr`,
        formatGram(activeQty),
        activeNote,
      ].some((val) =>
        String(val ?? "")
          .toLowerCase()
          .includes(keyword),
      )
    );
  });

  const filteredProducts = products.filter((item) => {
    const matchSize = filterSize === "all" || item.size === filterSize;
    const matchStatus =
      filterMenuStatus === "all" || item.status === filterMenuStatus;

    const matchSearch =
      !keyword ||
      [
        item.id,
        item.name,
        item.size,
        `${item.takaranGram} gr`,
        item.price,
        formatRupiah(item.price),
        item.status,
      ].some((val) => String(val).toLowerCase().includes(keyword));

    return matchSize && matchStatus && matchSearch;
  });

  // 1. Tambah Stok Baru
  const handleSaveTambahStok = (form) => {
    const qtyNum = Number(form.qty) || 0;
    if (qtyNum <= 0) return "Jumlah cincau masuk harus lebih dari 0 gram.";

    updateData((current) => {
      const nextNum =
        current.stocks.reduce((max, stock) => {
          const num = Number(stock.id.replace(/\D/g, "")) || 0;
          return Math.max(max, num);
        }, 0) + 1;
      const newId = `STK-${String(nextNum).padStart(2, "0")}`;
      return {
        ...current,
        stocks: [
          {
            id: newId,
            entryDate: TODAY_STR,
            expDate: form.exp || addDays(TODAY_STR, SHELF_LIFE_DAYS),
            remainingQty: qtyNum,
            discardedQty: 0,
            note: form.note.trim(),
            discardReason: "",
          },
          ...current.stocks,
        ],
      };
    });

    setTambahStokOpen(false);
    showToast("Stok cincau berhasil ditambahkan.");
    return "";
  };

  // 2. Edit Stok
  const handleSaveEditStok = ({ stockId, remainingQty, expDate, note }) => {
    updateData((current) => ({
      ...current,
      stocks: current.stocks.map((stock) =>
        stock.id === stockId
          ? { ...stock, remainingQty, expDate, note }
          : stock,
      ),
    }));
    setEditModal({ open: false, stockItem: null });
    showToast("Stok cincau berhasil diperbarui.");
    return "";
  };

  // 3. Soft Delete / Buang Stok
  const handleSaveHapusStok = ({ stockId, discardQty, reason }) => {
    updateData((current) => ({
      ...current,
      stocks: current.stocks.map((stock) =>
        stock.id === stockId
          ? {
              ...stock,
              remainingQty: Math.max(0, stock.remainingQty - discardQty),
              discardedQty: (stock.discardedQty || 0) + discardQty,
              discardReason: reason,
            }
          : stock,
      ),
    }));
    setHapusModal({ open: false, stockItem: null });
    showToast("Stok cincau berhasil dibuang dan diarsipkan.");
    return "";
  };

  // 4. Pulihkan Stok dari Arsip Dibuang
  const handlePulihkanStok = (item) => {
    updateData((current) => ({
      ...current,
      stocks: current.stocks.map((stock) =>
        stock.id === item.id
          ? {
              ...stock,
              remainingQty: stock.remainingQty + (stock.discardedQty || 0),
              discardedQty: 0,
              discardReason: "",
            }
          : stock,
      ),
    }));
    showToast("Stok cincau berhasil dipulihkan.");
  };

  // 5. Tambah / Edit Menu
  const handleSaveProduk = ({ id, name, size, takaranGram, price, status }) => {
    const duplicate = products.some(
      (p) => p.name.toLowerCase() === name.toLowerCase() && p.id !== id,
    );
    if (duplicate) return "Nama menu sudah terdaftar.";

    if (id) {
      updateData((current) => ({
        ...current,
        products: current.products.map((product) =>
          product.id === id
            ? { ...product, name, size, takaranGram, price, status }
            : product,
        ),
      }));
    } else {
      updateData((current) => {
        const nextNum =
          current.products.reduce((max, product) => {
            const num = Number(product.id.replace(/\D/g, "")) || 0;
            return Math.max(max, num);
          }, 0) + 1;
        const newId = `PRD-${String(nextNum).padStart(2, "0")}`;
        return {
          ...current,
          products: [
            ...current.products,
            { id: newId, name, size, takaranGram, price, status },
          ],
        };
      });
    }

    setProdukModal({ open: false, product: null });
    showToast(
      id ? "Menu berhasil diperbarui." : "Menu baru berhasil ditambahkan.",
    );
    return "";
  };

  const renderStatusBadge = (item) => {
    if (isDiscardedView) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-surface-muted text-slate-700">
          Dibuang
        </span>
      );
    }
    if (item.condition === "expired") {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-danger-bg text-danger-text">
          Kedaluwarsa
        </span>
      );
    }
    if (item.condition === "yesterday") {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-badge-warning-bg text-badge-warning-text">
          Sisa Kemarin
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-badge-tunai-bg text-badge-tunai-text">
        Stok Hari Ini
      </span>
    );
  };

  const renderExpSubLabel = (daysLeft) => {
    if (daysLeft < 0) {
      return (
        <span className="text-xs font-semibold text-danger-primary">
          Lewat {Math.abs(daysLeft)} hari
        </span>
      );
    }
    if (daysLeft === 0) {
      return (
        <span className="text-xs font-semibold text-badge-warning-text">
          Hari ini terakhir
        </span>
      );
    }
    return <span className="text-xs text-slate-500">Sisa {daysLeft} hari</span>;
  };

  const renderSizeBadge = (size) => {
    const styles = {
      Kecil: "bg-surface-muted text-slate-700",
      Sedang: "bg-badge-qris-bg text-badge-qris-text",
      Besar: "bg-badge-warning-bg text-badge-warning-text",
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
          styles[size] || "bg-surface-muted text-slate-700"
        }`}
      >
        {size}
      </span>
    );
  };

  const renderMenuStatusBadge = (status) => (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
        status === "Aktif"
          ? "bg-badge-tunai-bg text-badge-tunai-text"
          : "bg-surface-muted text-slate-500"
      }`}
    >
      {status}
    </span>
  );

  const renderAksiButtons = (item) => {
    if (isDiscardedView) {
      return (
        <button
          type="button"
          onClick={() => handlePulihkanStok(item)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-mint border border-brand-mint-border hover:bg-brand-mint-hover text-brand-primary transition cursor-pointer"
        >
          <LuRotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>Pulihkan</span>
        </button>
      );
    }

    return (
      <div className="inline-flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setEditModal({ open: true, stockItem: item })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-border-main hover:bg-surface-card-hover text-slate-700 transition cursor-pointer"
        >
          <LuPencil className="w-3.5 h-3.5 shrink-0" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => setHapusModal({ open: true, stockItem: item })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-danger-bg border border-danger-border hover:bg-danger-bg-hover text-danger-text transition cursor-pointer"
        >
          <LuTrash2 className="w-3.5 h-3.5 shrink-0" />
          <span>Buang</span>
        </button>
      </div>
    );
  };

  const stokHeaders = [
    "Waktu Masuk",
    isDiscardedView ? "Jumlah Dibuang" : "Sisa Stok",
    "Kedaluwarsa",
    "Status",
    "Aksi",
  ];

  return (
    <section className="space-y-6">
      <SectionHeader
        title="Manajemen Stok Cincau & Menu"
        subtitle="Stok paling lama otomatis terpakai lebih dulu saat ada penjualan."
      >
        {activeTab === "stok" ? (
          <TombolInput
            label="Tambah Stok"
            icon={<LuPlus className="w-4 h-4 shrink-0" />}
            onClick={() => setTambahStokOpen(true)}
            className="w-fit"
          />
        ) : (
          <TombolInput
            label="Tambah Menu"
            icon={<LuPlus className="w-4 h-4 shrink-0" />}
            onClick={() => setProdukModal({ open: true, product: null })}
            className="w-fit"
          />
        )}
      </SectionHeader>

      {/* Kartu Ringkasan Stok Aktif & Kedaluwarsa */}
      <GridKartuStatistik cols={2}>
        <KartuStatistik
          title="Stok Aktif"
          value={formatGram(totalValidGram)}
          valueColor="text-brand-primary"
        />
        <KartuStatistik
          title="Kedaluwarsa"
          value={formatGram(totalExpiredGram)}
          valueColor={
            totalExpiredGram > 0 ? "text-danger-primary" : "text-slate-800"
          }
        />
      </GridKartuStatistik>

      {/* Sub-Tab Navigasi */}
      <div className="inline-flex p-1 rounded-xl bg-surface-muted border border-border-main">
        <button
          type="button"
          onClick={() => handleSwitchTab("stok")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm transition cursor-pointer ${
            activeTab === "stok"
              ? "bg-white text-brand-primary font-bold shadow-2xs"
              : "text-slate-600 font-medium hover:text-slate-900"
          }`}
        >
          <LuLayers className="w-4 h-4" />
          <span>Stok Harian Cincau</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab("menu")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm transition cursor-pointer ${
            activeTab === "menu"
              ? "bg-white text-brand-primary font-bold shadow-2xs"
              : "text-slate-600 font-medium hover:text-slate-900"
          }`}
        >
          <LuPackage className="w-4 h-4" />
          <span>Daftar Menu</span>
          <span className="px-2 py-0.5 rounded-full text-[11px] bg-surface-card text-slate-700 font-bold">
            {products.length}
          </span>
        </button>
      </div>

      {/* TAB 1: STOK HARIAN CINCAU */}
      {activeTab === "stok" && (
        <div className="space-y-4">
          <FilterSearch
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari waktu masuk, jumlah gram, atau catatan..."
            filters={[
              {
                key: "kondisi",
                value: filterKondisi,
                onChange: setFilterKondisi,
                options: [
                  { value: "all", label: "Semua Status" },
                  { value: "yesterday", label: "Sisa Kemarin" },
                  { value: "today", label: "Stok Hari Ini" },
                  { value: "expired", label: "Kedaluwarsa" },
                  { value: "discarded", label: "Dibuang" },
                ],
              },
            ]}
          />

          <Tabel
            headers={stokHeaders}
            data={filteredStocks}
            emptyMessage={
              isDiscardedView
                ? "Belum ada riwayat stok cincau yang dibuang."
                : "Tidak ada stok cincau tersisa untuk filter atau pencarian ini."
            }
            mobileCard={(item) => {
              const displayQty = isDiscardedView
                ? item.discardedQty
                : item.remainingQty;
              const displayNote = isDiscardedView
                ? item.discardReason
                : item.note;

              return {
                topLeft: {
                  label: "Waktu Masuk",
                  value: `${item.relativeDay} (${formatDateID(item.entryDate)})`,
                },
                topRight: {
                  label: "Status",
                  value: renderStatusBadge(item),
                },
                bottomLeft: {
                  label: isDiscardedView ? "Jumlah Dibuang" : "Sisa Stok",
                  value: formatGram(displayQty),
                  valueClass: isDiscardedView
                    ? "text-slate-700"
                    : item.condition === "expired"
                      ? "text-danger-primary"
                      : item.condition === "yesterday"
                        ? "text-badge-warning-text"
                        : "text-brand-primary",
                },
                details: [
                  {
                    label: "Kedaluwarsa",
                    value: `${formatDateID(item.expDate)} (${
                      item.daysLeft < 0
                        ? `Lewat ${Math.abs(item.daysLeft)} hari`
                        : item.daysLeft === 0
                          ? "Hari ini terakhir"
                          : `Sisa ${item.daysLeft} hari`
                    })`,
                  },
                  {
                    label: isDiscardedView ? "Alasan Dibuang" : "Catatan",
                    value: displayNote || "-",
                  },
                  {
                    label: "Aksi",
                    value: renderAksiButtons(item),
                  },
                ],
              };
            }}
            renderRow={(item) => {
              const displayQty = isDiscardedView
                ? item.discardedQty
                : item.remainingQty;
              const displayNote = isDiscardedView
                ? item.discardReason
                : item.note;

              return (
                <tr key={item.id}>
                  <Td>
                    <div className="font-bold text-slate-900">
                      {item.relativeDay}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {formatDateID(item.entryDate)}
                      {displayNote ? ` • ${displayNote}` : ""}
                    </div>
                  </Td>
                  <Td>
                    <span className="text-sm font-bold text-slate-900">
                      {formatGram(displayQty)}
                    </span>
                  </Td>
                  <Td>
                    <div className="text-xs font-semibold text-slate-800">
                      {formatDateID(item.expDate)}
                    </div>
                    <div className="mt-0.5">
                      {renderExpSubLabel(item.daysLeft)}
                    </div>
                  </Td>
                  <Td>{renderStatusBadge(item)}</Td>
                  <Td className="text-right">{renderAksiButtons(item)}</Td>
                </tr>
              );
            }}
          />
        </div>
      )}

      {/* TAB 2: DAFTAR MENU, HARGA & TAKARAN */}
      {activeTab === "menu" && (
        <div className="space-y-4">
          <FilterSearch
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari ID menu, nama varian, atau harga..."
            filters={[
              {
                key: "ukuran-menu",
                value: filterSize,
                onChange: setFilterSize,
                options: [
                  { value: "all", label: "Semua Ukuran" },
                  { value: "Kecil", label: "Kecil" },
                  { value: "Sedang", label: "Sedang" },
                  { value: "Besar", label: "Besar" },
                ],
              },
              {
                key: "status-menu",
                value: filterMenuStatus,
                onChange: setFilterMenuStatus,
                options: [
                  { value: "all", label: "Semua Status" },
                  { value: "Aktif", label: "Aktif" },
                  { value: "Nonaktif", label: "Nonaktif" },
                ],
              },
            ]}
          />

          <Tabel
            headers={MENU_HEADERS}
            data={filteredProducts}
            emptyMessage="Tidak ada menu yang sesuai filter atau pencarian."
            mobileCard={(item) => ({
              topLeft: { label: "Nama Menu", value: item.name },
              topRight: {
                label: "Status",
                value: renderMenuStatusBadge(item.status),
              },
              bottomLeft: {
                label: "Harga Kasir",
                value: formatRupiah(item.price),
                valueClass: "text-brand-primary",
              },
              details: [
                {
                  label: "ID Menu",
                  value: <span className="font-mono">{item.id}</span>,
                },
                {
                  label: "Ukuran",
                  value: renderSizeBadge(item.size),
                },
                {
                  label: "Takaran",
                  value: formatGram(item.takaranGram),
                },
                {
                  label: "Aksi",
                  value: (
                    <button
                      type="button"
                      onClick={() =>
                        setProdukModal({ open: true, product: item })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-border-main hover:bg-surface-card-hover text-slate-700 cursor-pointer"
                    >
                      <LuPencil className="w-3.5 h-3.5" />
                      <span>Edit Menu</span>
                    </button>
                  ),
                },
              ],
            })}
            renderRow={(item) => (
              <tr key={item.id}>
                <Td className="font-mono text-xs font-medium text-slate-500">
                  {item.id}
                </Td>
                <Td className="font-bold text-slate-900">{item.name}</Td>
                <Td>{renderSizeBadge(item.size)}</Td>
                <Td className="text-xs font-semibold text-slate-700">
                  {formatGram(item.takaranGram)}
                </Td>
                <Td className="font-semibold text-slate-800">
                  {formatRupiah(item.price)}
                </Td>
                <Td>{renderMenuStatusBadge(item.status)}</Td>
                <Td className="text-right">
                  <button
                    type="button"
                    onClick={() =>
                      setProdukModal({ open: true, product: item })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-border-main hover:bg-surface-card-hover text-slate-700 transition cursor-pointer"
                  >
                    <LuPencil className="w-3.5 h-3.5 shrink-0" />
                    <span>Edit Menu</span>
                  </button>
                </Td>
              </tr>
            )}
          />
        </div>
      )}

      {/* MODALS */}
      <TambahStokModal
        isOpen={tambahStokOpen}
        totalValidGram={totalValidGram}
        defaultExpDate={addDays(TODAY_STR, SHELF_LIFE_DAYS)}
        onClose={() => setTambahStokOpen(false)}
        onSave={handleSaveTambahStok}
      />

      <ProdukModal
        isOpen={produkModal.open}
        initialProduct={produkModal.product}
        onClose={() => setProdukModal({ open: false, product: null })}
        onSave={handleSaveProduk}
      />

      <EditStokModal
        isOpen={editModal.open}
        stockItem={editModal.stockItem}
        onClose={() => setEditModal({ open: false, stockItem: null })}
        onSave={handleSaveEditStok}
      />

      <HapusStokModal
        isOpen={hapusModal.open}
        stockItem={hapusModal.stockItem}
        onClose={() => setHapusModal({ open: false, stockItem: null })}
        onSave={handleSaveHapusStok}
      />
    </section>
  );
}
