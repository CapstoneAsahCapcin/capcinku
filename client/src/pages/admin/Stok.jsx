import { useEffect, useState, useMemo } from "react";
import {
  LuPlus,
  LuPencil,
  LuTrash2,
  LuLayers,
  LuPackage,
} from "react-icons/lu";
import SectionHeader from "../../components/HeaderHalaman";
import TombolInput from "../../components/Admin/TombolInput";
import FilterSearch from "../../components/FilterSearch";
import Tabel, { Td } from "../../components/Tabel";
import TambahStokModal from "../../components/Admin/TambahStokModal";
import ProdukModal from "../../components/Admin/ProdukModal";
import HapusStokModal from "../../components/Admin/HapusStokModal";
import KartuStatistik, {
  GridKartuStatistik,
} from "../../components/KartuStatistik";
import { useToast } from "../../hooks/useToast";
import { apiRequest, inventoryApi } from "../../services/api";

const SYNCED_PRODUCTS_KEY = "capcinku.synced-products.v1";

const today = new Date();
const TODAY_STR = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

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

const getUnitMultiplier = (unit) =>
  ["kg", "kilogram"].includes(
    String(unit || "")
      .trim()
      .toLowerCase(),
  )
    ? 1000
    : 1;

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
  const { showToast } = useToast();
  const [inventoryItem, setInventoryItem] = useState(null);
  const [products, setProducts] = useState([]);
  const [cincauStocks, setCincauStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState("stok");

  const [tambahStokOpen, setTambahStokOpen] = useState(false);
  const [produkModal, setProdukModal] = useState({
    open: false,
    product: null,
  });
  const [hapusModal, setHapusModal] = useState({
    open: false,
    stockItem: null,
  });

  const [filterKondisi, setFilterKondisi] = useState("all");
  const [filterSize, setFilterSize] = useState("all");
  const [filterMenuStatus, setFilterMenuStatus] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function loadInventory() {
      setIsLoading(true);
      setLoadError("");
      try {
        const [itemResponse, expiryResponse, productResponse] =
          await Promise.all([
            inventoryApi.getItems(),
            inventoryApi.getExpiryReport(),
            inventoryApi.getProducts(),
          ]);

        const cincau = itemResponse.inventoryItems.find((item) =>
          item.name.toLowerCase().includes("cincau"),
        );

        if (!cincau) {
          if (active) {
            setInventoryItem(null);
            setCincauStocks([]);
            setProducts([]);
            setLoadError(
              "Bahan inventaris bernama Cincau belum ada di database.",
            );
          }
          return;
        }

        const multiplier = getUnitMultiplier(cincau.unit);
        const movementResponse = await inventoryApi.getMovements({
          inventoryItemId: cincau.id,
          limit: 200,
        });

        const stockReport = expiryResponse.items.find(
          (item) => item.inventoryItemId === cincau.id,
        );
        const restockNotes = new Map(
          movementResponse.movements
            .filter(
              (movement) =>
                movement.type === "RESTOCK" &&
                movement.inventoryBatchId !== null,
            )
            .map((movement) => [movement.inventoryBatchId, movement.notes]),
        );

        const stocks = (stockReport?.batches || []).map((batch) => ({
          id: batch.id,
          entryDate: batch.receivedAt.slice(0, 10),
          expDate: batch.expiresAt?.slice(0, 10) || "",
          remainingQty: Math.round(
            Number(batch.quantityRemaining) * multiplier,
          ),
          note: restockNotes.get(batch.id) || "",
          backendStatus: batch.status,
        }));

        const mappedProducts = productResponse.products.map((product) => {
          const cincauRecipe = product.recipes.find(
            (recipe) => recipe.inventoryItemId === cincau.id,
          );
          const takaranGram = Math.round(
            (Number(cincauRecipe?.quantity) || 0) * multiplier,
          );
          return {
            ...product,
            id: product.id,
            price: Number(product.price) || 0,
            size: !takaranGram
              ? "-"
              : takaranGram <= 100
                ? "Kecil"
                : takaranGram <= 150
                  ? "Sedang"
                  : "Besar",
            takaranGram,
            status: product.isActive ? "Aktif" : "Nonaktif",
          };
        });

        localStorage.setItem(
          SYNCED_PRODUCTS_KEY,
          JSON.stringify(
            mappedProducts.filter((p) => p.isActive && p.takaranGram > 0),
          ),
        );

        if (active) {
          setInventoryItem(cincau);
          setCincauStocks(stocks);
          setProducts(mappedProducts);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error?.message || "Gagal memuat inventaris dari server.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadInventory();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleCreateCincauItem = async () => {
    setIsCreatingItem(true);
    try {
      const body = { name: "Cincau", unit: "gr", shelfLifeDays: 3 };
      if (inventoryApi.createItem) {
        await inventoryApi.createItem(body);
      } else {
        await apiRequest("/api/inventory/items", { method: "POST", body });
      }
      showToast("Bahan inventaris Cincau berhasil dibuat.");
      setRefreshKey((key) => key + 1);
    } catch (error) {
      showToast(error?.message || "Gagal membuat bahan Cincau.", "error");
    } finally {
      setIsCreatingItem(false);
    }
  };

  const handleSwitchTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
  };

  const enrichedStocks = useMemo(() => {
    return [...cincauStocks]
      .sort((a, b) => b.entryDate.localeCompare(a.entryDate) || b.id - a.id)
      .map((s) => {
        const daysLeft = s.expDate ? diffDays(TODAY_STR, s.expDate) : null;
        const isExpired =
          s.backendStatus === "EXPIRED" || (daysLeft !== null && daysLeft < 0);
        const condition = isExpired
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
    if (item.remainingQty <= 0) return false;
    if (filterKondisi !== "all" && item.condition !== filterKondisi) {
      return false;
    }

    return (
      !keyword ||
      [
        item.relativeDay,
        formatDateID(item.entryDate),
        formatDateID(item.expDate),
        `${item.remainingQty} gr`,
        formatGram(item.remainingQty),
        item.note,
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

  const handleSaveTambahStok = async (form) => {
    const qtyGram = Number(form.qty) || 0;
    if (qtyGram <= 0) return "Jumlah cincau masuk harus lebih dari 0 gram.";
    if (!inventoryItem) return "Bahan cincau belum tersedia di server.";

    const multiplier = getUnitMultiplier(inventoryItem.unit);

    try {
      await inventoryApi.restock(inventoryItem.id, {
        quantity: qtyGram / multiplier,
        expiresAt: form.exp
          ? new Date(`${form.exp}T23:59:59.999Z`).toISOString()
          : null,
        notes: form.note?.trim() || null,
      });
      setTambahStokOpen(false);
      setRefreshKey((key) => key + 1);
      showToast("Stok cincau berhasil ditambahkan.");
      return "";
    } catch (error) {
      return error?.message || "Gagal menambahkan stok.";
    }
  };

  const handleSaveHapusStok = async ({ stockId, discardQty, reason }) => {
    if (!inventoryItem) return "Bahan cincau belum tersedia di server.";
    const multiplier = getUnitMultiplier(inventoryItem.unit);

    try {
      await inventoryApi.discardBatch(stockId, {
        quantity: Number(discardQty) / multiplier,
        notes: reason?.trim() || null,
      });
      setHapusModal({ open: false, stockItem: null });
      setRefreshKey((key) => key + 1);
      showToast("Stok cincau berhasil dibuang dan tercatat di server.");
      return "";
    } catch (error) {
      return error?.message || "Gagal membuang stok.";
    }
  };

  const handleSaveProduk = async ({ id, name, takaranGram, price, status }) => {
    if (!inventoryItem) return "Bahan cincau belum tersedia di server.";
    const duplicate = products.some(
      (p) => p.name.toLowerCase() === name.trim().toLowerCase() && p.id !== id,
    );
    if (duplicate) return "Nama menu sudah terdaftar.";

    const currentProduct = products.find((product) => product.id === id);
    if (id && !currentProduct) return "Menu tidak ditemukan di server.";

    const multiplier = getUnitMultiplier(inventoryItem.unit);
    const recipes = [
      ...(currentProduct?.recipes || [])
        .filter((recipe) => recipe.inventoryItemId !== inventoryItem.id)
        .map((recipe) => ({
          inventoryItemId: recipe.inventoryItemId,
          quantity: Number(recipe.quantity),
        })),
      {
        inventoryItemId: inventoryItem.id,
        quantity: Number(takaranGram) / multiplier,
      },
    ];

    try {
      const body = {
        name: name.trim(),
        price: Number(price),
        isActive: status === "Aktif",
        recipes,
      };
      if (id) await inventoryApi.updateProduct(id, body);
      else await inventoryApi.createProduct(body);

      setProdukModal({ open: false, product: null });
      setRefreshKey((key) => key + 1);
      showToast(id ? "Menu berhasil diperbarui." : "Menu baru ditambahkan.");
      return "";
    } catch (error) {
      return error?.message || "Gagal menyimpan menu.";
    }
  };

  const renderStatusBadge = (item) => {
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
    if (daysLeft === null) {
      return <span className="text-xs text-slate-500">Tanpa tanggal</span>;
    }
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
    return (
      <button
        type="button"
        onClick={() => setHapusModal({ open: true, stockItem: item })}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-danger-bg border border-danger-border hover:bg-danger-bg-hover text-danger-text transition cursor-pointer"
      >
        <LuTrash2 className="w-3.5 h-3.5 shrink-0" />
        <span>Buang</span>
      </button>
    );
  };

  const stokHeaders = [
    "Waktu Masuk",
    "Sisa Stok",
    "Kedaluwarsa",
    "Status",
    "Aksi",
  ];

  return (
    <section className="space-y-6">
      <SectionHeader
        title="Manajemen Stok Cincau & Menu"
        subtitle="Data stok dan menu diambil dari server."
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

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text flex flex-wrap items-center justify-between gap-3"
        >
          <span>{loadError}</span>
          {!inventoryItem && !isLoading && (
            <button
              type="button"
              disabled={isCreatingItem}
              onClick={handleCreateCincauItem}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-primary text-white hover:bg-brand-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {isCreatingItem ? "Membuat..." : "Buat Bahan Cincau"}
            </button>
          )}
        </div>
      )}

      {isLoading && (
        <p className="text-sm text-slate-500">
          Memuat inventaris dari server...
        </p>
      )}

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
                ],
              },
            ]}
          />

          <Tabel
            headers={stokHeaders}
            data={filteredStocks}
            emptyMessage="Tidak ada stok cincau tersisa untuk filter atau pencarian ini."
            mobileCard={(item) => {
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
                  label: "Sisa Stok",
                  value: formatGram(item.remainingQty),
                  valueClass:
                    item.condition === "expired"
                      ? "text-danger-primary"
                      : item.condition === "yesterday"
                        ? "text-badge-warning-text"
                        : "text-brand-primary",
                },
                details: [
                  {
                    label: "Kedaluwarsa",
                    value: (
                      <>
                        {formatDateID(item.expDate)} (
                        {renderExpSubLabel(item.daysLeft)})
                      </>
                    ),
                  },
                  {
                    label: "Catatan",
                    value: item.note || "-",
                  },
                  {
                    label: "Aksi",
                    value: renderAksiButtons(item),
                  },
                ],
              };
            }}
            renderRow={(item) => (
              <tr key={item.id}>
                <Td>
                  <div className="font-bold text-slate-900">
                    {item.relativeDay}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {formatDateID(item.entryDate)}
                    {item.note ? ` • ${item.note}` : ""}
                  </div>
                </Td>
                <Td>
                  <span className="text-sm font-bold text-slate-900">
                    {formatGram(item.remainingQty)}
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
            )}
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
        defaultExpDate={
          inventoryItem?.shelfLifeDays
            ? addDays(TODAY_STR, inventoryItem.shelfLifeDays)
            : ""
        }
        onClose={() => setTambahStokOpen(false)}
        onSave={handleSaveTambahStok}
      />

      <ProdukModal
        isOpen={produkModal.open}
        initialProduct={produkModal.product}
        onClose={() => setProdukModal({ open: false, product: null })}
        onSave={handleSaveProduk}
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
