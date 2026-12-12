import { useEffect, useState, useMemo } from "react";
import HeaderHalaman from "../../components/HeaderHalaman";
import FilterSearch from "../../components/FilterSearch";
import MenuCard from "../../components/karyawan/MenuCard";
import PesananPembayaran from "../../components/karyawan/PesananPembayaran";
import { useToast } from "../../hooks/useToast";
import { ApiError, inventoryApi, transactionApi } from "../../services/api";

export default function Kasir() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    inventoryApi
      .getProducts()
      .then(({ products: catalog }) => {
        if (active) {
          setProducts(
            catalog
              .filter((product) => product.isActive)
              .map((product) => {
                const takaranGram = product.recipes.reduce(
                  (total, recipe) => {
                    const itemName =
                      recipe.inventoryItem?.name.toLowerCase() || "";
                    const unit = recipe.inventoryItem?.unit
                      .trim()
                      .toLowerCase();
                    return itemName.includes("cincau") &&
                      ["g", "gr", "gram", "grams"].includes(unit)
                      ? total + Number(recipe.quantity)
                      : total;
                  },
                  0,
                );
                return {
                  ...product,
                  takaranGram,
                  status: "Aktif",
                };
              })
              .filter((product) => product.takaranGram > 0),
          );
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(
            error instanceof ApiError && error.status === 403
              ? "Backend saat ini membatasi katalog menu untuk admin. Katalog kasir belum dapat dimuat tanpa mengubah izin endpoint server."
              : error?.message || "Gagal memuat menu dari server.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeProducts = products;

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return activeProducts.filter((p) => {
      return !keyword || p.name.toLowerCase().includes(keyword);
    });
  }, [activeProducts, search]);

  const cartUsedGram = useMemo(() => {
    return cart.reduce((sum, item) => {
      const prod = activeProducts.find((p) => p.id === item.productId);
      return sum + (prod ? prod.takaranGram * item.qty : 0);
    }, 0);
  }, [cart, activeProducts]);

  const handleSelectProduct = (product) => {
    const alreadyInCart = cart.some((c) => c.productId === product.id);
    if (alreadyInCart) return;

    setCart((prev) => [...prev, { productId: product.id, qty: 1 }]);
  };

  const handleUpdateQty = (productId, delta) => {
    const prod = activeProducts.find((p) => p.id === productId);
    if (!prod) return;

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

  const handleCheckout = async (payload) => {
    setIsSubmitting(true);
    try {
      await transactionApi.create({
        items: payload.items.map((item) => ({
          productId: item.id,
          quantity: item.qty,
        })),
        amountPaid: payload.cashReceived,
        paymentMethod: payload.paymentMethod === "QRIS" ? "CASHLESS" : "CASH",
      });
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

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text"
        >
          {errorMessage}
        </p>
      )}

      {/* Aside Kiri (Daftar Menu) & Aside Kanan (Pesanan & Pembayaran) */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-5 items-start">
        <aside className="w-full lg:flex-1 min-w-0 bg-white rounded-2xl p-3.5 sm:p-4 lg:p-4 border border-border-main shadow-2xs space-y-3 lg:space-y-3">
          <FilterSearch
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari nama minuman..."
          />

          {isLoading ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Memuat menu dari server...
            </p>
          ) : filteredProducts.length === 0 ? (
            <div className="py-8 px-4 rounded-xl bg-surface-card border border-dashed border-border-main text-center text-xs text-slate-400">
              {products.length === 0
                ? "Belum ada menu aktif dengan resep cincau di server."
                : "Menu minuman tidak ditemukan."}
            </div>
          ) : (
            <div className="flex items-stretch gap-2.5 lg:gap-3 overflow-x-auto pb-1.5 snap-x snap-mandatory">
              {filteredProducts.map((product) => (
                <MenuCard
                  key={product.id}
                  product={product}
                  isSelected={cart.some((item) => item.productId === product.id)}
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
