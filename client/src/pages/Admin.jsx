// src/pages/AdminDashboard.jsx
import { useState } from "react";
import RingkasanTab from "../components/Admin/RingkasanTab";
import PeramalanTab from "../components/Admin/PeramalanTab";
import StokTab from "../components/Admin/StokTab";
import MutasiModal from "../components/Admin/MutasiModal";
import LogMutasiModal from "../components/Admin/LogMutasiModal";
import KelolaAkunTab from "../components/Admin/KelolaAkunTab";

const INITIAL_PRODUCTS = [
  {
    id: "PRD-01",
    name: "Es Cincau",
    price: 9000,
    stock: 56,
    exp: "2026-11-22",
    lastMutation: "Terjual 161 (Hari Ini)",
    status: "Aktif",
  },
  {
    id: "PRD-02",
    name: "Es Cincau Jumbo",
    price: 12000,
    stock: 24,
    exp: "2026-11-23",
    lastMutation: "Restock +30 (Kemarin)",
    status: "Aktif",
  },
  {
    id: "PRD-03",
    name: "Es Cincau Gula Aren",
    price: 11000,
    stock: 28,
    exp: "2026-11-23",
    lastMutation: "Restock +35 (Kemarin)",
    status: "Aktif",
  },
  {
    id: "PRD-04",
    name: "Es Cincau Milo",
    price: 13000,
    stock: 20,
    exp: "2026-11-23",
    lastMutation: "Restock +25 (Kemarin)",
    status: "Aktif",
  },
];

const INITIAL_LOGS = [
  {
    id: 1,
    time: "Hari Ini, 14:30",
    product: "PRD-01 - Es Cincau",
    type: "Penjualan POS",
    qty: "-161",
    note: "Akumulasi transaksi kasir",
  },
  {
    id: 2,
    time: "Kemarin, 08:15",
    product: "PRD-03 - Es Cincau Gula Aren",
    type: "Restock",
    qty: "+35",
    note: "Kiriman cincau segar pagi dari supplier",
  },
  {
    id: 3,
    time: "Kemarin, 08:15",
    product: "PRD-02 - Es Cincau Jumbo",
    type: "Restock",
    qty: "+30",
    note: "Kiriman cincau segar pagi dari supplier",
  },
];

export default function AdminDashboard({
  activeTab = "ringkasan",
  onTabChange,
}) {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [mutationLogs, setMutationLogs] = useState(INITIAL_LOGS);
  const [mutasiModal, setMutasiModal] = useState({
    open: false,
    productId: "PRD-01",
  });
  const [isLogOpen, setIsLogOpen] = useState(false);

  const totalActiveStock = products.reduce((sum, item) => sum + item.stock, 0);

  const handleSaveMutasi = (form) => {
    const qtyNum = Number(form.qty) || 0;
    const delta = form.type === "restock" ? qtyNum : -qtyNum;
    const signLabel = delta >= 0 ? `+${delta}` : `${delta}`;
    const typeLabel =
      form.type === "restock"
        ? "Restock"
        : form.type === "expired"
          ? "Kedaluwarsa"
          : "Penyesuaian";

    const selected = products.find((p) => p.id === form.productId);

    setProducts((prev) =>
      prev.map((item) =>
        item.id === form.productId
          ? {
              ...item,
              stock: Math.max(0, item.stock + delta),
              exp: form.type === "restock" ? form.exp : item.exp,
              lastMutation: `${typeLabel} ${signLabel} (Baru saja)`,
            }
          : item,
      ),
    );

    if (selected) {
      setMutationLogs((prev) => [
        {
          id: Date.now(),
          time: "Baru saja",
          product: `${selected.id} - ${selected.name}`,
          type: typeLabel,
          qty: signLabel,
          note: form.note || "-",
        },
        ...prev,
      ]);
    }

    setMutasiModal({ open: false, productId: form.productId });
  };

  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-24 lg:pb-10 font-sans text-slate-800">
      {activeTab === "ringkasan" && (
        <RingkasanTab
          totalActiveStock={totalActiveStock}
          onTabChange={onTabChange}
        />
      )}

      {activeTab === "peramalan" && <PeramalanTab />}

      {activeTab === "stok" && (
        <StokTab
          products={products}
          onOpenMutasi={(productId) =>
            setMutasiModal({ open: true, productId })
          }
          onOpenLog={() => setIsLogOpen(true)}
        />
      )}

      {activeTab === "kelola" && <KelolaAkunTab />}

      <MutasiModal
        isOpen={mutasiModal.open}
        products={products}
        initialProductId={mutasiModal.productId}
        onClose={() => setMutasiModal({ ...mutasiModal, open: false })}
        onSave={handleSaveMutasi}
      />

      <LogMutasiModal
        isOpen={isLogOpen}
        logs={mutationLogs}
        onClose={() => setIsLogOpen(false)}
      />
    </main>
  );
}
