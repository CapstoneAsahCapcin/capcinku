import { useState, useMemo } from "react";
import { LuScale } from "react-icons/lu";
import HeaderHalaman from "../../components/HeaderHalaman";
import FilterSearch from "../../components/FilterSearch";
import MenuCard from "../../components/karyawan/MenuCard";
import PesananPembayaran from "../../components/karyawan/PesananPembayaran";
import { useToast } from "../../hooks/useToast";
import {
  MOCK_TODAY,
  potongStokCincauFIFO,
  useMockData,
} from "../../services/datamock";

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

const SIZE_GROUPS = ["Kecil", "Sedang", "Besar"];

export default function Kasir() {
  const { data, updateData } = useMockData();
  const { showToast } = useToast();
  const products = data.products;
  const totalValidGram = data.stocks
    .filter((stock) => stock.remainingQty > 0 && stock.expDate >= MOCK_TODAY)
    .reduce((total, stock) => total + stock.remainingQty, 0);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [filterSize, setFilterSize] = useState("all");

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "Aktif"),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return activeProducts.filter((p) => {
      const matchSize = filterSize === "all" || p.size === filterSize;
      const matchSearch =
        !keyword ||
        p.name.toLowerCase().includes(keyword) ||
        p.size.toLowerCase().includes(keyword);
      return matchSize && matchSearch;
    });
  }, [activeProducts, search, filterSize]);

  const groupedProducts = useMemo(() => {
    return SIZE_GROUPS.map((size) => ({
      size,
      items: filteredProducts.filter((p) => p.size === size),
    })).filter((group) => group.items.length > 0);
  }, [filteredProducts]);

  const cartUsedGram = useMemo(() => {
    return cart.reduce((sum, item) => {
      const prod = activeProducts.find((p) => p.id === item.productId);
      return sum + (prod ? prod.takaranGram * item.qty : 0);
    }, 0);
  }, [cart, activeProducts]);

  const isStockOutOfSync = cartUsedGram > totalValidGram;
  const remainingGramAfterCart = Math.max(0, totalValidGram - cartUsedGram);

  const handleSelectProduct = (product) => {
    const alreadyInCart = cart.some((c) => c.productId === product.id);
    if (alreadyInCart || remainingGramAfterCart < product.takaranGram) return;

    setCart((prev) => [...prev, { productId: product.id, qty: 1 }]);
  };

  const handleUpdateQty = (productId, delta) => {
    const prod = activeProducts.find((p) => p.id === productId);
    if (!prod) return;
    if (delta > 0 && remainingGramAfterCart < prod.takaranGram) return;

    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === productId ? { ...c, qty: c.qty + delta } : c,
        )
        .filter((c) => c.qty > 0),
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const cartDetails = useMemo(() => {
    return cart
      .map((item) => {
        const prod = activeProducts.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          ...prod,
          qty: item.qty,
          subtotal: prod.price * item.qty,
          subtotalGram: prod.takaranGram * item.qty,
        };
      })
      .filter(Boolean);
  }, [cart, activeProducts]);

  const handleCheckout = (payload) => {
    if (isStockOutOfSync) {
      showToast(
        "Stok berubah di tab lain. Sesuaikan keranjang sebelum menyimpan transaksi.",
        "error",
      );
      return;
    }

    const totalGram = payload.items.reduce(
      (total, item) => total + item.takaranGram * item.qty,
      0,
    );
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`;
    const method = payload.paymentMethod === "QRIS" ? "QRIS" : "TUNAI";

    updateData((current) => {
      const nextInvoice =
        current.transactions.reduce((max, transaction) => {
          const number = Number(transaction.id.split("-").at(-1)) || 0;
          return Math.max(max, number);
        }, 0) + 1;
      const transaction = {
        id: `INV-${MOCK_TODAY.replaceAll("-", "")}-${String(nextInvoice).padStart(3, "0")}`,
        time,
        itemsSummary: payload.items
          .map((item) => `${item.qty}x ${item.name}`)
          .join(", "),
        totalGram,
        method,
        total: payload.totalBill,
      };
      const cash = current.dashboard.paymentSummary.cash;
      const qris = current.dashboard.paymentSummary.qris;
      const summary = current.shift.summary;

      return {
        ...current,
        stocks: potongStokCincauFIFO(current.stocks, totalGram),
        transactions: [transaction, ...current.transactions],
        dashboard: {
          ...current.dashboard,
          totalSoldGram: current.dashboard.totalSoldGram + totalGram,
          paymentSummary: {
            cash: cash + (method === "TUNAI" ? payload.totalBill : 0),
            qris: qris + (method === "QRIS" ? payload.totalBill : 0),
            transactionCount:
              current.dashboard.paymentSummary.transactionCount + 1,
          },
        },
        shift: {
          ...current.shift,
          summary: {
            omzet: summary.omzet + payload.totalBill,
            tunai: summary.tunai + (method === "TUNAI" ? payload.totalBill : 0),
            qris: summary.qris + (method === "QRIS" ? payload.totalBill : 0),
            totalGram: summary.totalGram + totalGram,
            count: summary.count + 1,
          },
        },
      };
    });
    setCart([]);
    showToast(
      "Transaksi berhasil disimpan dan stok cincau otomatis terpotong.",
    );
  };

  return (
    <section className="space-y-4 lg:space-y-4">
      <HeaderHalaman
        title="Kasir Penjualan"
        subtitle="Pilih menu di panel kiri lalu selesaikan pembayaran di panel kanan"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-border-main shadow-2xs text-xs w-fit">
          <LuScale className="w-3.5 h-3.5 text-brand-primary shrink-0" />
          <span className="text-slate-500 font-medium">Sisa Cincau:</span>
          <strong className="font-extrabold text-brand-primary tabular-nums">
            {formatGram(remainingGramAfterCart)}
          </strong>
        </div>
      </HeaderHalaman>

      {/* Aside Kiri (Daftar Menu) & Aside Kanan (Pesanan & Pembayaran) */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-5 items-start">
        <aside className="w-full lg:flex-1 min-w-0 bg-white rounded-2xl p-3.5 sm:p-4 lg:p-4 border border-border-main shadow-2xs space-y-3 lg:space-y-3">
          <FilterSearch
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari nama minuman..."
            filters={[
              {
                key: "ukuran-kasir",
                value: filterSize,
                onChange: setFilterSize,
                options: [
                  { value: "all", label: "Semua Ukuran" },
                  { value: "Kecil", label: "Kecil" },
                  { value: "Sedang", label: "Sedang" },
                  { value: "Besar", label: "Besar" },
                ],
              },
            ]}
          />

          {groupedProducts.length === 0 ? (
            <div className="py-8 px-4 rounded-xl bg-surface-card border border-dashed border-border-main text-center text-xs text-slate-400">
              Menu minuman tidak ditemukan.
            </div>
          ) : (
            <div className="space-y-3 lg:space-y-2.5">
              {groupedProducts.map(({ size, items }) => (
                <div key={size} className="space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-800">
                      Ukuran {size}
                    </h3>
                    <span className="text-[10px] font-medium text-slate-400 shrink-0">
                      {items.length} varian • Geser →
                    </span>
                  </div>

                  <div className="flex items-stretch gap-2.5 lg:gap-3 overflow-x-auto pb-1.5 snap-x snap-mandatory">
                    {items.map((prod) => {
                      const isSelected = cart.some(
                        (c) => c.productId === prod.id,
                      );
                      const isOutOfStock =
                        remainingGramAfterCart < prod.takaranGram;

                      return (
                        <MenuCard
                          key={prod.id}
                          product={prod}
                          isSelected={isSelected}
                          isOutOfStock={isOutOfStock}
                          onSelect={handleSelectProduct}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        <aside className="w-full lg:w-96 xl:w-[410px] shrink-0 lg:sticky lg:top-4 min-w-0">
          <PesananPembayaran
            cartDetails={cartDetails}
            cartUsedGram={cartUsedGram}
            remainingGramAfterCart={remainingGramAfterCart}
            isStockOutOfSync={isStockOutOfSync}
            onUpdateQty={handleUpdateQty}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
          />
        </aside>
      </div>
    </section>
  );
}
