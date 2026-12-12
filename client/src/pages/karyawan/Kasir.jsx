import { useEffect, useState, useMemo } from "react";
import HeaderHalaman from "../../components/HeaderHalaman";
import FilterSearch from "../../components/FilterSearch";
import MenuCard from "../../components/karyawan/MenuCard";
import PesananPembayaran from "../../components/karyawan/PesananPembayaran";
import { useToast } from "../../hooks/useToast";
import { transactionApi } from "../../services/api";

const SYNCED_PRODUCTS_KEY = "capcinku.synced-products.v1";
const LAST_TRX_ID_KEY = "capcinku.last-transaction-id.v1";
const SHIFT_TRX_KEY = "capcinku.shift-transactions.v1";

function getLocalTodayStr() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
function readSyncedProducts() {
  try {
    const raw = localStorage.getItem(SYNCED_PRODUCTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.map((p) => ({
          ...p,
          price: Number(p.price) || 0,
          takaranGram: Number(p.takaranGram) || 0,
        }))
      : [];
  } catch {
    return [];
  }
}

export default function Kasir() {
  const { showToast } = useToast();
  const [products, setProducts] = useState(readSyncedProducts);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === SYNCED_PRODUCTS_KEY || e.key === null) {
        setProducts(readSyncedProducts());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return products.filter(
      (p) => !keyword || p.name.toLowerCase().includes(keyword),
    );
  }, [products, search]);

  const cartUsedGram = useMemo(() => {
    return cart.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      return sum + (prod ? prod.takaranGram * item.qty : 0);
    }, 0);
  }, [cart, products]);

  const handleSelectProduct = (product) => {
    if (cart.some((c) => c.productId === product.id)) return;
    setCart((prev) => [...prev, { productId: product.id, qty: 1 }]);
  };

  const handleUpdateQty = (productId, delta) => {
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
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          ...prod,
          qty: item.qty,
          subtotal: prod.price * item.qty,
          subtotalGram: prod.takaranGram * item.qty,
        };
      })
      .filter(Boolean);
  }, [cart, products]);

  const handleCheckout = async (payload) => {
    setIsSubmitting(true);
    try {
      const response = await transactionApi.create({
        items: payload.items.map((item) => ({
          productId: item.id,
          quantity: item.qty,
        })),
        amountPaid: payload.cashReceived,
        paymentMethod: payload.paymentMethod === "QRIS" ? "CASHLESS" : "CASH",
      });

      if (response?.transaction?.id) {
        const now = new Date();
        const todayStr = [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, "0"),
          String(now.getDate()).padStart(2, "0"),
        ].join("-");

        const prev = JSON.parse(
          localStorage.getItem(SHIFT_TRX_KEY) || "[]",
        ).filter((trx) => trx.date === todayStr);

        const newRecord = {
          id: response.transaction.id,
          date: todayStr,
          time: new Intl.DateTimeFormat("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }).format(now),
          itemsSummary: payload.items
            .map((item) => `${item.qty}x ${item.name}`)
            .join(", "),
          totalGram: payload.items.reduce(
            (sum, item) => sum + item.takaranGram * item.qty,
            0,
          ),
          method: payload.paymentMethod === "QRIS" ? "QRIS" : "TUNAI",
          total: Number(response.transaction.totalPrice) || payload.totalBill,
          recapped: false,
        };

        localStorage.setItem(
          SHIFT_TRX_KEY,
          JSON.stringify([newRecord, ...prev]),
        );
      }

      setCart([]);
      showToast("Transaksi berhasil disimpan dan stok diperbarui server.");
      return true;
    } catch (error) {
      showToast(error?.message || "Transaksi gagal disimpan.", "error");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-4 lg:space-y-4">
      <HeaderHalaman
        title="Kasir Penjualan"
        subtitle="Pilih menu di panel kiri lalu selesaikan pembayaran di panel kanan"
      />

      {/* Aside Kiri (Daftar Menu) & Aside Kanan (Pesanan & Pembayaran) */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-5 items-start">
        <aside className="w-full lg:flex-1 min-w-0 bg-white rounded-2xl p-3.5 sm:p-4 lg:p-4 border border-border-main shadow-2xs space-y-3 lg:space-y-3">
          <FilterSearch
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari nama minuman..."
          />

          {filteredProducts.length === 0 ? (
            <div className="py-8 px-4 rounded-xl bg-surface-card border border-dashed border-border-main text-center text-xs text-slate-400">
              {products.length === 0
                ? "Katalog menu belum tersinkron. Login sebagai Admin dan buka halaman Stok terlebih dahulu."
                : "Menu minuman tidak ditemukan."}
            </div>
          ) : (
            <div className="flex items-stretch gap-2.5 lg:gap-3 overflow-x-auto pb-1.5 snap-x snap-mandatory">
              {filteredProducts.map((product) => (
                <MenuCard
                  key={product.id}
                  product={product}
                  isSelected={cart.some(
                    (item) => item.productId === product.id,
                  )}
                  onSelect={handleSelectProduct}
                />
              ))}
            </div>
          )}
        </aside>

        <aside className="w-full lg:w-96 xl:w-[410px] shrink-0 lg:sticky lg:top-4 min-w-0">
          <PesananPembayaran
            cartDetails={cartDetails}
            cartUsedGram={cartUsedGram}
            isSubmitting={isSubmitting}
            onUpdateQty={handleUpdateQty}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
          />
        </aside>
      </div>
    </section>
  );
}
